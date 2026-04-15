"use client";

import { useRef, useEffect, useCallback, useState, useMemo } from "react";

// ── Canvas — square, centered sphere ─────────────────────────────────────────
const W = 2000;
const H = 2000;

// ── Sphere ────────────────────────────────────────────────────────────────────
const SUBDIVISION = 0;
const EDGE_SAMPLES = 155;
const PANEL_GAP = 13;
const SPHERE_R = 700; // large — fills most of the square
const SPHERE_CX = W / 2;
const SPHERE_CY = H / 2;
const PERSPECTIVE = 3.5;

// ── Vignette — black fades to transparent toward edges ────────────────────────
// inner: fraction of half-width where black starts going transparent
// outer: fraction of half-width where it reaches fully transparent
const VIGNETTE_INNER = 0.62;
const VIGNETTE_OUTER = 0.98;

// ── Spotlights ────────────────────────────────────────────────────────────────
const SPOTLIGHT_DEFAULT_OX = SPHERE_R * 0.62;
const SPOTLIGHT_DEFAULT_OY = SPHERE_R * 0.62;
const SPOTLIGHT2_DEFAULT_OX = SPHERE_R * -0.55;
const SPOTLIGHT2_DEFAULT_OY = SPHERE_R * -0.5;
const SPOTLIGHT_RADIUS_DEFAULT = 600;
const SPOTLIGHT_RADIUS_MIN = 40;
const SPOTLIGHT_RADIUS_MAX = 1200;
const SPOTLIGHT_STRENGTH = 0.75;
const SPOTLIGHT_GRAB_RADIUS = 36;

// ── Glow ──────────────────────────────────────────────────────────────────────
const GLOW_COLOR_DEFAULT = "#d2e1eb";
const GLOW_STRENGTH_DEFAULT = 0.18;
const GLOW_SPREAD_DEFAULT = 1.5;

// ── Geodesic ──────────────────────────────────────────────────────────────────
type V3 = [number, number, number];
type Mat3 = number[];

function norm(v: V3): V3 {
  const l = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
  return [v[0] / l, v[1] / l, v[2] / l];
}

function buildGeodesic(sub: number): {
  verts: V3[];
  tris: [number, number, number][];
} {
  const t = (1 + Math.sqrt(5)) / 2;
  let verts: V3[] = (
    [
      [-1, t, 0],
      [1, t, 0],
      [-1, -t, 0],
      [1, -t, 0],
      [0, -1, t],
      [0, 1, t],
      [0, -1, -t],
      [0, 1, -t],
      [t, 0, -1],
      [t, 0, 1],
      [-t, 0, -1],
      [-t, 0, 1],
    ] as V3[]
  ).map(norm);
  let tris: [number, number, number][] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  for (let s = 0; s < sub; s++) {
    const cache = new Map<string, number>();
    const next: [number, number, number][] = [];
    const mid = (a: number, b: number) => {
      const k = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (cache.has(k)) return cache.get(k)!;
      const m: V3 = [
        (verts[a][0] + verts[b][0]) / 2,
        (verts[a][1] + verts[b][1]) / 2,
        (verts[a][2] + verts[b][2]) / 2,
      ];
      const i = verts.length;
      verts.push(norm(m));
      cache.set(k, i);
      return i;
    };
    for (const [a, b, c] of tris) {
      const ab = mid(a, b),
        bc = mid(b, c),
        ca = mid(c, a);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    tris = next;
  }
  return { verts, tris };
}

function buildPanelPoints(sub: number, samples: number, gap: number): V3[] {
  const { verts, tris } = buildGeodesic(sub);
  const seen = new Set<string>();
  const pts: V3[] = [];
  const N = samples + 1;
  const add = (p: V3) => {
    const k = `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`;
    if (seen.has(k)) return;
    seen.add(k);
    pts.push(p);
  };
  for (const [ai, bi, ci] of tris) {
    const a = verts[ai],
      b = verts[bi],
      c = verts[ci];
    for (let i = gap; i < N - gap + 1; i++)
      for (let j = gap; j < N - i - gap + 1; j++) {
        const u = i / N,
          v = j / N,
          w = 1 - u - v;
        add(
          norm([
            a[0] * u + b[0] * v + c[0] * w,
            a[1] * u + b[1] * v + c[1] * w,
            a[2] * u + b[2] * v + c[2] * w,
          ])
        );
      }
  }
  return pts;
}

const POINTS = buildPanelPoints(SUBDIVISION, EDGE_SAMPLES, PANEL_GAP);
const GEO = buildGeodesic(SUBDIVISION);
const GEO_VERTS = GEO.verts;
const GEO_TRIS = GEO.tris;

function insetTriangle(a: V3, b: V3, c: V3, fraction: number): [V3, V3, V3] {
  const cent: V3 = [
    (a[0] + b[0] + c[0]) / 3,
    (a[1] + b[1] + c[1]) / 3,
    (a[2] + b[2] + c[2]) / 3,
  ];
  const cn = norm(cent);
  const lerp = (v: V3): V3 =>
    norm([
      v[0] + fraction * (cn[0] - v[0]),
      v[1] + fraction * (cn[1] - v[1]),
      v[2] + fraction * (cn[2] - v[2]),
    ]);
  return [lerp(a), lerp(b), lerp(c)];
}

function matMul(A: Mat3, B: Mat3): Mat3 {
  return [
    A[0] * B[0] + A[1] * B[3] + A[2] * B[6],
    A[0] * B[1] + A[1] * B[4] + A[2] * B[7],
    A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
    A[3] * B[0] + A[4] * B[3] + A[5] * B[6],
    A[3] * B[1] + A[4] * B[4] + A[5] * B[7],
    A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
    A[6] * B[0] + A[7] * B[3] + A[8] * B[6],
    A[6] * B[1] + A[7] * B[4] + A[8] * B[7],
    A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
  ];
}
function rotX(a: number): Mat3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}
function rotY(a: number): Mat3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}
function applyMat(R: Mat3, v: V3): V3 {
  return [
    R[0] * v[0] + R[1] * v[1] + R[2] * v[2],
    R[3] * v[0] + R[4] * v[1] + R[5] * v[2],
    R[6] * v[0] + R[7] * v[1] + R[8] * v[2],
  ];
}
function initialMatrix(): Mat3 {
  return matMul(rotX(0.2), rotY(0.6));
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

interface GlowCfg {
  color: string;
  strength: number;
  spread: number;
}

interface FilledCfg {
  gap: number;
  color: string;
  ambient: number;
  diffuse: number;
  lightX: number;
  lightY: number;
  stroke: boolean;
  strokeW: number;
  strokeOpacity: number;
}

const FILLED_DEFAULTS: FilledCfg = {
  gap: 0.12,
  color: "#ffffff",
  ambient: 0.06,
  diffuse: 0.94,
  lightX: 0.35,
  lightY: 0.45,
  stroke: false,
  strokeW: 0.5,
  strokeOpacity: 0.15,
};

// ── Render ────────────────────────────────────────────────────────────────────
function render(
  ctx: CanvasRenderingContext2D,
  scale: number,
  rotMat: Mat3,
  spotOX: number,
  spotOY: number,
  spotR: number,
  spot2OX: number,
  spot2OY: number,
  spot2R: number,
  glow: GlowCfg,
  dotScale: number,
  showHandle: boolean,
  filled: boolean = false,
  fCfg: FilledCfg = FILLED_DEFAULTS,
  fVerts: V3[] = GEO_VERTS,
  fTris: [number, number, number][] = GEO_TRIS,
  pts: V3[] = POINTS
) {
  const s = scale;
  const w = W * s,
    h = H * s;
  const cx = SPHERE_CX * s,
    cy = SPHERE_CY * s;
  const r = SPHERE_R * s;
  const sphereScreenR = r * (PERSPECTIVE / (PERSPECTIVE - 1));

  // ── Clear to transparent ───────────────────────────────────────────────────
  ctx.clearRect(0, 0, w, h);

  // ── Black background with alpha vignette (solid center → transparent edge) ─
  const halfW = w / 2;
  const innerR = halfW * VIGNETTE_INNER;
  const outerR = halfW * VIGNETTE_OUTER;
  const vignette = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  vignette.addColorStop(0, "rgba(0,0,0,1)");
  vignette.addColorStop(1, "rgba(0,0,0,0)");
  // Solid black fill first, then punch out the vignette
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  // Now use destination-out to carve out the transparent edge
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const mask = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  mask.addColorStop(0, "rgba(0,0,0,0)"); // keep black in center
  mask.addColorStop(1, "rgba(0,0,0,1)"); // erase to transparent at edge
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // ── Glow ──────────────────────────────────────────────────────────────────
  if (glow.strength > 0) {
    const { r: gr, g: gg, b: gb } = hexToRgb(glow.color);
    const glowR = sphereScreenR * glow.spread;
    const glowGrad = ctx.createRadialGradient(
      cx,
      cy,
      sphereScreenR * 0.1,
      cx,
      cy,
      glowR
    );
    glowGrad.addColorStop(0, `rgba(${gr},${gg},${gb},${glow.strength})`);
    glowGrad.addColorStop(
      0.45,
      `rgba(${gr},${gg},${gb},${glow.strength * 0.38})`
    );
    glowGrad.addColorStop(1, `rgba(${gr},${gg},${gb},0)`);
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();
  }

  // ── Spotlights ────────────────────────────────────────────────────────────
  const spotX = cx + spotOX * s,
    spotY = cy + spotOY * s,
    spotRadius = spotR * s;
  const spot2X = cx + spot2OX * s,
    spot2Y = cy + spot2OY * s,
    spot2Radius = spot2R * s;

  // ── Sphere rendering ───────────────────────────────────────────────────────
  if (filled) {
    // Light direction from config angles
    const cosLX = Math.cos(fCfg.lightX),
      sinLX = Math.sin(fCfg.lightX);
    const cosLY = Math.cos(fCfg.lightY),
      sinLY = Math.sin(fCfg.lightY);
    const ldx = sinLY * cosLX,
      ldy = -sinLX,
      ldz = cosLY * cosLX;
    const { r: fr, g: fg, b: fb } = hexToRgb(fCfg.color);

    // Filled triangle faces with normal-based shading
    for (const [ai, bi, ci] of fTris) {
      const [ia, ib, ic] = insetTriangle(
        fVerts[ai],
        fVerts[bi],
        fVerts[ci],
        fCfg.gap
      );
      const [x1a, y1a, z1a] = applyMat(rotMat, ia);
      const [x1b, y1b, z1b] = applyMat(rotMat, ib);
      const [x1c, y1c, z1c] = applyMat(rotMat, ic);

      // Project to screen
      const sa2 = PERSPECTIVE / (PERSPECTIVE + z1a);
      const sb2 = PERSPECTIVE / (PERSPECTIVE + z1b);
      const sc2 = PERSPECTIVE / (PERSPECTIVE + z1c);
      const sxa = cx + x1a * r * sa2,
        sya = cy + y1a * r * sa2;
      const sxb = cx + x1b * r * sb2,
        syb = cy + y1b * r * sb2;
      const sxc = cx + x1c * r * sc2,
        syc = cy + y1c * r * sc2;

      // Back-face cull via signed area
      const area = (sxb - sxa) * (syc - sya) - (sxc - sxa) * (syb - sya);
      if (area <= 0) continue;

      // Face normal (cross product of edges)
      const e1x = x1b - x1a,
        e1y = y1b - y1a,
        e1z = z1b - z1a;
      const e2x = x1c - x1a,
        e2y = y1c - y1a,
        e2z = z1c - z1a;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;

      // Lambertian diffuse
      const diffuse = Math.max(0, (nx * ldx + ny * ldy + nz * ldz) / nLen);
      let op = fCfg.ambient + diffuse * fCfg.diffuse;

      // Spotlights on face centroid
      const fcx = (sxa + sxb + sxc) / 3,
        fcy2 = (sya + syb + syc) / 3;
      const avgDepth = Math.max(0, ((z1a + z1b + z1c) / 3 + 1) / 2);
      const sdx2 = spotX - fcx,
        sdy2 = spotY - fcy2;
      const sdist = Math.sqrt(sdx2 * sdx2 + sdy2 * sdy2);
      if (sdist < spotRadius && avgDepth > 0.1) {
        const prox = 1 - sdist / spotRadius;
        const smooth = prox * prox * (3 - 2 * prox);
        op += smooth * Math.min((avgDepth - 0.1) / 0.4, 1) * SPOTLIGHT_STRENGTH;
      }
      const s2dx2 = spot2X - fcx,
        s2dy2 = spot2Y - fcy2;
      const s2dist = Math.sqrt(s2dx2 * s2dx2 + s2dy2 * s2dy2);
      if (s2dist < spot2Radius && avgDepth > 0.1) {
        const prox = 1 - s2dist / spot2Radius;
        const smooth = prox * prox * (3 - 2 * prox);
        op += smooth * Math.min((avgDepth - 0.1) / 0.4, 1) * SPOTLIGHT_STRENGTH;
      }

      ctx.beginPath();
      ctx.moveTo(sxa, sya);
      ctx.lineTo(sxb, syb);
      ctx.lineTo(sxc, syc);
      ctx.closePath();
      ctx.fillStyle = `rgba(${fr},${fg},${fb},${Math.min(1, op)})`;
      ctx.fill();

      // Optional stroke outline
      if (fCfg.stroke) {
        ctx.strokeStyle = `rgba(${fr},${fg},${fb},${fCfg.strokeOpacity})`;
        ctx.lineWidth = fCfg.strokeW * s;
        ctx.stroke();
      }
    }
  } else {
    // Dot mode (original)
    for (const pt of pts) {
      const [x1, y1, z1] = applyMat(rotMat, pt);
      const sc = PERSPECTIVE / (PERSPECTIVE + z1);
      const sx = cx + x1 * r * sc;
      const sy = cy + y1 * r * sc;
      const depth = Math.max(0, (z1 + 1) / 2);
      let op = 0.03 + depth * 0.97;
      let dotSize = s * (0.8 + depth * 1.6) * dotScale;

      // light 1
      const sdx = spotX - sx,
        sdy = spotY - sy;
      const sdist = Math.sqrt(sdx * sdx + sdy * sdy);
      if (sdist < spotRadius && depth > 0.1) {
        const prox = 1 - sdist / spotRadius;
        const smooth = prox * prox * (3 - 2 * prox);
        const dm = Math.min((depth - 0.1) / 0.4, 1);
        op += smooth * dm * SPOTLIGHT_STRENGTH;
        dotSize += smooth * s * 1.2;
      }
      // light 2
      const s2dx = spot2X - sx,
        s2dy = spot2Y - sy;
      const s2dist = Math.sqrt(s2dx * s2dx + s2dy * s2dy);
      if (s2dist < spot2Radius && depth > 0.1) {
        const prox = 1 - s2dist / spot2Radius;
        const smooth = prox * prox * (3 - 2 * prox);
        const dm = Math.min((depth - 0.1) / 0.4, 1);
        op += smooth * dm * SPOTLIGHT_STRENGTH;
        dotSize += smooth * s * 1.2;
      }

      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.1, dotSize), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,200,200,${Math.min(1, op)})`;
      ctx.fill();
    }
  }

  // ── Spotlight handles (interactive only) ──────────────────────────────────
  if (showHandle) {
    for (const [hx, hy] of [
      [spotX, spotY],
      [spot2X, spot2Y],
    ]) {
      const grabR = SPOTLIGHT_GRAB_RADIUS * s;
      ctx.beginPath();
      ctx.arc(hx, hy, grabR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1 * s;
      ctx.setLineDash([3 * s, 4 * s]);
      ctx.stroke();
      ctx.setLineDash([]);
      const arm = grabR * 0.55;
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 1 * s;
      ctx.beginPath();
      ctx.moveTo(hx - arm, hy);
      ctx.lineTo(hx + arm, hy);
      ctx.moveTo(hx, hy - arm);
      ctx.lineTo(hx, hy + arm);
      ctx.stroke();
    }
  }
}

// ── Component ─────────────────────────────────────────────────────────────────
type Format = "png" | "jpeg";
const GLOW_DEFAULTS: GlowCfg = {
  color: GLOW_COLOR_DEFAULT,
  strength: GLOW_STRENGTH_DEFAULT,
  spread: GLOW_SPREAD_DEFAULT,
};

export default function SphereBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotMat = useRef<Mat3>(initialMatrix());
  const dragMode = useRef<"sphere" | "spotlight" | "spotlight2" | null>(null);
  const lastDrag = useRef({ x: 0, y: 0 });
  const spotOffset = useRef({
    ox: SPOTLIGHT_DEFAULT_OX,
    oy: SPOTLIGHT_DEFAULT_OY,
  });
  const spotRadius = useRef(SPOTLIGHT_RADIUS_DEFAULT);
  const spot2Offset = useRef({
    ox: SPOTLIGHT2_DEFAULT_OX,
    oy: SPOTLIGHT2_DEFAULT_OY,
  });
  const spot2Radius = useRef(SPOTLIGHT_RADIUS_DEFAULT);
  const animRef = useRef<number>(0);
  const [format, setFormat] = useState<Format>("png");
  const [glowState, setGlowState] = useState<GlowCfg>(GLOW_DEFAULTS);
  const glowRef = useRef<GlowCfg>(GLOW_DEFAULTS);
  const [dotScale, setDotScale] = useState(1.0);
  const dotScaleRef = useRef(1.0);
  const [edgeSamples, setEdgeSamples] = useState(EDGE_SAMPLES);
  const [panelGap, setPanelGap] = useState(PANEL_GAP);

  // Recompute dot points when density/gap changes
  const dotPoints = useMemo(
    () => buildPanelPoints(SUBDIVISION, edgeSamples, panelGap),
    [edgeSamples, panelGap]
  );
  const dotPointsRef = useRef(dotPoints);
  dotPointsRef.current = dotPoints;
  const [filled, setFilled] = useState(false);
  const filledRef = useRef(false);
  const [fCfg, setFCfg] = useState<FilledCfg>({ ...FILLED_DEFAULTS });
  const fCfgRef = useRef<FilledCfg>({ ...FILLED_DEFAULTS });
  const [filledSub, setFilledSub] = useState(SUBDIVISION);
  const patchF = (p: Partial<FilledCfg>) => {
    const next = { ...fCfgRef.current, ...p };
    fCfgRef.current = next;
    setFCfg(next);
  };

  // Recompute geometry when subdivision changes
  const filledGeo = useMemo(() => {
    const g = buildGeodesic(filledSub);
    return { verts: g.verts, tris: g.tris };
  }, [filledSub]);
  const filledGeoRef = useRef(filledGeo);
  filledGeoRef.current = filledGeo;

  const setGlow = (patch: Partial<GlowCfg>) => {
    const next = { ...glowRef.current, ...patch };
    glowRef.current = next;
    setGlowState(next);
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    render(
      ctx,
      1,
      rotMat.current,
      spotOffset.current.ox,
      spotOffset.current.oy,
      spotRadius.current,
      spot2Offset.current.ox,
      spot2Offset.current.oy,
      spot2Radius.current,
      glowRef.current,
      dotScaleRef.current,
      true,
      filledRef.current,
      fCfgRef.current,
      filledGeoRef.current.verts,
      filledGeoRef.current.tris,
      dotPointsRef.current
    );
    animRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  const toPosterCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { px: 0, py: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      px: (clientX - rect.left) * (W / rect.width),
      py: (clientY - rect.top) * (H / rect.height),
    };
  };

  const onMouseDown = (e: React.MouseEvent) => {
    const { px, py } = toPosterCoords(e.clientX, e.clientY);
    const s1x = SPHERE_CX + spotOffset.current.ox,
      s1y = SPHERE_CY + spotOffset.current.oy;
    const s2x = SPHERE_CX + spot2Offset.current.ox,
      s2y = SPHERE_CY + spot2Offset.current.oy;
    const d1 = Math.sqrt((px - s1x) ** 2 + (py - s1y) ** 2);
    const d2 = Math.sqrt((px - s2x) ** 2 + (py - s2y) ** 2);
    if (d1 <= SPOTLIGHT_GRAB_RADIUS && d1 <= d2) dragMode.current = "spotlight";
    else if (d2 <= SPOTLIGHT_GRAB_RADIUS) dragMode.current = "spotlight2";
    else dragMode.current = "sphere";
    lastDrag.current = { x: e.clientX, y: e.clientY };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragMode.current) return;
    const dx = e.clientX - lastDrag.current.x;
    const dy = e.clientY - lastDrag.current.y;
    const canvas = canvasRef.current;
    if (dragMode.current === "spotlight" || dragMode.current === "spotlight2") {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const ref = dragMode.current === "spotlight" ? spotOffset : spot2Offset;
      ref.current = {
        ox: ref.current.ox + dx * (W / rect.width),
        oy: ref.current.oy + dy * (H / rect.height),
      };
    } else {
      rotMat.current = matMul(
        rotX(-dy * 0.008),
        matMul(rotY(dx * 0.008), rotMat.current)
      );
    }
    lastDrag.current = { x: e.clientX, y: e.clientY };
  };

  const onMouseUp = () => {
    dragMode.current = null;
  };
  const onMouseLeave = () => {
    dragMode.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    // scroll resizes whichever light the cursor is nearest
    const { px, py } = toPosterCoords(e.clientX, e.clientY);
    const s1x = SPHERE_CX + spotOffset.current.ox,
      s1y = SPHERE_CY + spotOffset.current.oy;
    const s2x = SPHERE_CX + spot2Offset.current.ox,
      s2y = SPHERE_CY + spot2Offset.current.oy;
    const d1 = Math.sqrt((px - s1x) ** 2 + (py - s1y) ** 2);
    const d2 = Math.sqrt((px - s2x) ** 2 + (py - s2y) ** 2);
    const delta = e.deltaY > 0 ? 30 : -30;
    const clamp = (v: number) =>
      Math.max(SPOTLIGHT_RADIUS_MIN, Math.min(SPOTLIGHT_RADIUS_MAX, v));
    if (d1 <= d2) spotRadius.current = clamp(spotRadius.current + delta);
    else spot2Radius.current = clamp(spot2Radius.current + delta);
  };

  // Export at 2× = 4000×4000px
  const download = useCallback(() => {
    const exportScale = 2;
    const offscreen = document.createElement("canvas");
    offscreen.width = W * exportScale;
    offscreen.height = H * exportScale;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;
    render(
      ctx,
      exportScale,
      rotMat.current,
      spotOffset.current.ox,
      spotOffset.current.oy,
      spotRadius.current,
      spot2Offset.current.ox,
      spot2Offset.current.oy,
      spot2Radius.current,
      glowRef.current,
      dotScaleRef.current,
      false,
      filledRef.current,
      fCfgRef.current,
      filledGeoRef.current.verts,
      filledGeoRef.current.tris,
      dotPointsRef.current
    );
    const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
    const quality = format === "jpeg" ? 0.95 : undefined;
    // JPEG doesn't support alpha — warn user
    const link = document.createElement("a");
    link.download = `silversphere-sphere.${format}`;
    link.href = offscreen.toDataURL(mimeType, quality);
    link.click();
  }, [format]);

  return (
    <div className="min-h-screen bg-[#181818] flex flex-col items-center justify-center gap-5 py-10">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{ width: W / 2, height: H / 2, cursor: "crosshair" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onWheel={onWheel}
      />

      {/* Mode toggle + filled config */}
      <div className="border border-[#1a1a1a] px-6 py-4 flex flex-wrap items-center gap-6">
        <p className="font-mono text-[9px] tracking-widest text-[#333] uppercase">
          Mode
        </p>
        <div className="flex border border-[#222]">
          {(["dots", "filled"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                filledRef.current = m === "filled";
                setFilled(m === "filled");
              }}
              className={`font-mono text-[10px] tracking-widest uppercase px-4 py-2 transition-colors ${
                (m === "filled") === filled
                  ? "bg-[#222] text-white"
                  : "text-[#444] hover:text-[#888]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {filled && (
        <div className="border border-[#1a1a1a] px-6 py-4 flex flex-wrap items-center gap-6">
          <p className="font-mono text-[9px] tracking-widest text-[#333] uppercase">
            Filled
          </p>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest">
              Color
            </span>
            <input
              type="color"
              value={fCfg.color}
              onChange={(e) => patchF({ color: e.target.value })}
              className="w-7 h-5 cursor-pointer border-0 bg-transparent p-0"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-8">
              Sub
            </span>
            <input
              type="range"
              min={0}
              max={2}
              step={1}
              value={filledSub}
              onChange={(e) => setFilledSub(parseInt(e.target.value))}
              className="w-20 accent-[#555]"
            />
            <span className="font-mono text-[9px] text-[#444] w-4">
              {filledSub}
            </span>
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-8">
              Gap
            </span>
            <input
              type="range"
              min={0.02}
              max={0.3}
              step={0.01}
              value={fCfg.gap}
              onChange={(e) => patchF({ gap: parseFloat(e.target.value) })}
              className="w-20 accent-[#555]"
            />
            <span className="font-mono text-[9px] text-[#444] w-8">
              {fCfg.gap.toFixed(2)}
            </span>
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
              Ambient
            </span>
            <input
              type="range"
              min={0}
              max={0.5}
              step={0.01}
              value={fCfg.ambient}
              onChange={(e) => patchF({ ambient: parseFloat(e.target.value) })}
              className="w-20 accent-[#555]"
            />
            <span className="font-mono text-[9px] text-[#444] w-8">
              {fCfg.ambient.toFixed(2)}
            </span>
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
              Diffuse
            </span>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.01}
              value={fCfg.diffuse}
              onChange={(e) => patchF({ diffuse: parseFloat(e.target.value) })}
              className="w-20 accent-[#555]"
            />
            <span className="font-mono text-[9px] text-[#444] w-8">
              {fCfg.diffuse.toFixed(2)}
            </span>
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
              Light X
            </span>
            <input
              type="range"
              min={-1.57}
              max={1.57}
              step={0.01}
              value={fCfg.lightX}
              onChange={(e) => patchF({ lightX: parseFloat(e.target.value) })}
              className="w-20 accent-[#555]"
            />
            <span className="font-mono text-[9px] text-[#444] w-8">
              {fCfg.lightX.toFixed(2)}
            </span>
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
              Light Y
            </span>
            <input
              type="range"
              min={-3.14}
              max={3.14}
              step={0.01}
              value={fCfg.lightY}
              onChange={(e) => patchF({ lightY: parseFloat(e.target.value) })}
              className="w-20 accent-[#555]"
            />
            <span className="font-mono text-[9px] text-[#444] w-8">
              {fCfg.lightY.toFixed(2)}
            </span>
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
              Stroke
            </span>
            <input
              type="checkbox"
              checked={fCfg.stroke}
              onChange={(e) => patchF({ stroke: e.target.checked })}
              className="accent-[#555]"
            />
          </label>
          {fCfg.stroke && (
            <>
              <label className="flex items-center gap-2">
                <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
                  Str W
                </span>
                <input
                  type="range"
                  min={0.1}
                  max={3}
                  step={0.1}
                  value={fCfg.strokeW}
                  onChange={(e) =>
                    patchF({ strokeW: parseFloat(e.target.value) })
                  }
                  className="w-20 accent-[#555]"
                />
                <span className="font-mono text-[9px] text-[#444] w-8">
                  {fCfg.strokeW.toFixed(1)}
                </span>
              </label>
              <label className="flex items-center gap-2">
                <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-12">
                  Str Op
                </span>
                <input
                  type="range"
                  min={0.01}
                  max={0.5}
                  step={0.01}
                  value={fCfg.strokeOpacity}
                  onChange={(e) =>
                    patchF({ strokeOpacity: parseFloat(e.target.value) })
                  }
                  className="w-20 accent-[#555]"
                />
                <span className="font-mono text-[9px] text-[#444] w-8">
                  {fCfg.strokeOpacity.toFixed(2)}
                </span>
              </label>
            </>
          )}
        </div>
      )}

      {/* Glow controls */}
      <div className="border border-[#1a1a1a] px-6 py-4 flex flex-wrap items-center gap-6">
        <p className="font-mono text-[9px] tracking-widest text-[#333] uppercase">
          Glow
        </p>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest">
            Color
          </span>
          <input
            type="color"
            value={glowState.color}
            onChange={(e) => setGlow({ color: e.target.value })}
            className="w-7 h-5 cursor-pointer rounded-none border-0 bg-transparent p-0"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-16">
            Strength
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={glowState.strength}
            onChange={(e) => setGlow({ strength: parseFloat(e.target.value) })}
            className="w-28 accent-[#555]"
          />
          <span className="font-mono text-[9px] text-[#444] w-8">
            {glowState.strength.toFixed(2)}
          </span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-10">
            Spread
          </span>
          <input
            type="range"
            min={0.5}
            max={4}
            step={0.05}
            value={glowState.spread}
            onChange={(e) => setGlow({ spread: parseFloat(e.target.value) })}
            className="w-28 accent-[#555]"
          />
          <span className="font-mono text-[9px] text-[#444] w-8">
            {glowState.spread.toFixed(2)}×
          </span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-10">
            Dots
          </span>
          <input
            type="range"
            min={0.2}
            max={4}
            step={0.05}
            value={dotScale}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              dotScaleRef.current = v;
              setDotScale(v);
            }}
            className="w-28 accent-[#555]"
          />
          <span className="font-mono text-[9px] text-[#444] w-8">
            {dotScale.toFixed(2)}×
          </span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-14">
            Density
          </span>
          <input
            type="range"
            min={8}
            max={180}
            step={1}
            value={edgeSamples}
            onChange={(e) => setEdgeSamples(parseInt(e.target.value))}
            className="w-28 accent-[#555]"
          />
          <span className="font-mono text-[9px] text-[#444] w-8">
            {edgeSamples}
          </span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-[#333] uppercase tracking-widest w-14">
            Panel Gap
          </span>
          <input
            type="range"
            min={0}
            max={30}
            step={1}
            value={panelGap}
            onChange={(e) => setPanelGap(parseInt(e.target.value))}
            className="w-28 accent-[#555]"
          />
          <span className="font-mono text-[9px] text-[#444] w-8">
            {panelGap}
          </span>
        </label>
      </div>

      <div className="flex items-center gap-4">
        <p className="font-mono text-[10px] tracking-widest text-[#333] uppercase">
          Drag sphere · Drag light · Scroll to resize light · {W * 2}×{H * 2}px
          export
        </p>
        <span className="text-[#222]">·</span>

        {/* Format toggle */}
        <div className="flex border border-[#222]">
          {(["png", "jpeg"] as Format[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`font-mono text-[10px] tracking-widest uppercase px-4 py-2 transition-colors ${
                format === f
                  ? "bg-[#222] text-white"
                  : "text-[#444] hover:text-[#888]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {format === "jpeg" && (
          <span className="font-mono text-[9px] text-[#553333] uppercase tracking-widest">
            jpeg loses alpha
          </span>
        )}

        <button
          onClick={download}
          className="font-mono text-[10px] tracking-widest uppercase text-[#555] hover:text-white border border-[#222] hover:border-[#555] px-4 py-2 transition-colors"
        >
          Export
        </button>
      </div>
    </div>
  );
}

"use client";

import { useRef, useEffect, useCallback, useState, useMemo } from "react";

// ── Halftone config ───────────────────────────────────────────────────────────
interface Cfg {
  gridSpacing: number;
  dotMaxSize: number;
  dotMinSize: number;
  falloffExponent: number;
  centerDeadzone: number;
  falloffAngle: number;
  falloffShape: number;
  falloffW: number;
  falloffH: number;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  colorAngle: number;
  opacity: number;
  jitter: number;
}

const D: Cfg = {
  gridSpacing: 26,
  dotMaxSize: 0.3,
  dotMinSize: 0,
  falloffExponent: 0.3,
  centerDeadzone: 0.0,
  falloffAngle: 0,
  falloffShape: 7,
  falloffW: 1.67,
  falloffH: 3.19,
  colorA: "#e87040",
  colorB: "#8a5060",
  colorC: "#1a6878",
  colorD: "#00f0ff",
  colorAngle: 135,
  opacity: 0.66,
  jitter: 0,
};

// ── Sphere constants ──────────────────────────────────────────────────────────
const SPHERE_R = 180;
const SPHERE_DOT_R = 1;
const ROT_Y = 0.15;
const ROT_X = 0.075;
const EDGE_SAMPLES = 13;
const PANEL_GAP = 2;
const GLOW_SCALE = 0;
const GLOW_OPACITY = 0;
const CURSOR_R = 100;
const WARP_R = 120;
const WARP_STR = 0.35;
const PERSPECTIVE = 3.5;
const GRID_CURSOR_R = 100; // logical px — halftone morph radius
const GRID_PULL_STR = 0.1; // how far dots pull toward cursor
const ASSEMBLE_DURATION = 2500;
const ASSEMBLE_STAGGER = 1000;
const SWEEP_DURATION = 1800;
// ms of text animation to let play before sphere assembles (max delay 0.8s + 0.7s anim)
const TEXT_ANIM_MS = 1600;

// ── Presets ───────────────────────────────────────────────────────────────────
interface Preset {
  name: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
}
const PRESETS: Preset[] = [
  {
    name: "Warm / Cyan",
    colorA: "#e87040",
    colorB: "#8a5060",
    colorC: "#1a6878",
    colorD: "#00f0ff",
  },
  {
    name: "Brand Core",
    colorA: "#00f0ff",
    colorB: "#007668",
    colorC: "#00363a",
    colorD: "#3b494b",
  },
  {
    name: "Ember → Ice",
    colorA: "#ffb4ab",
    colorB: "#849495",
    colorC: "#007668",
    colorD: "#00f0ff",
  },
  {
    name: "Cyan Arc",
    colorA: "#dbfcff",
    colorB: "#00f0ff",
    colorC: "#007668",
    colorD: "#00363a",
  },
  {
    name: "Silver Fade",
    colorA: "#e5e2e1",
    colorB: "#849495",
    colorC: "#3b494b",
    colorD: "#201f1f",
  },
  {
    name: "Deep Mineral",
    colorA: "#7cd6c5",
    colorB: "#007668",
    colorC: "#00363a",
    colorD: "#201f1f",
  },
  {
    name: "Warm Spectrum",
    colorA: "#ffb4ab",
    colorB: "#e5e2e1",
    colorC: "#7cd6c5",
    colorD: "#007668",
  },
  {
    name: "Ink Glow",
    colorA: "#3b494b",
    colorB: "#007668",
    colorC: "#00f0ff",
    colorD: "#dbfcff",
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}
function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}
function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}
function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// ── Geodesic generation ───────────────────────────────────────────────────────
function generateGeodesic(subdivisions: number): {
  vertices: [number, number, number][];
  triangles: [number, number, number][];
} {
  const t = (1 + Math.sqrt(5)) / 2;
  const baseVerts: [number, number, number][] = [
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
  ];
  const normalize = (v: [number, number, number]): [number, number, number] => {
    const len = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
    return [v[0] / len, v[1] / len, v[2] / len];
  };
  let vertices = baseVerts.map(normalize);
  let triangles: [number, number, number][] = [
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
  for (let s = 0; s < subdivisions; s++) {
    const cache = new Map<string, number>();
    const next: [number, number, number][] = [];
    const mid = (a: number, b: number): number => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (cache.has(key)) return cache.get(key)!;
      const m: [number, number, number] = [
        (vertices[a][0] + vertices[b][0]) / 2,
        (vertices[a][1] + vertices[b][1]) / 2,
        (vertices[a][2] + vertices[b][2]) / 2,
      ];
      const idx = vertices.length;
      vertices.push(normalize(m));
      cache.set(key, idx);
      return idx;
    };
    for (const [a, b, c] of triangles) {
      const ab = mid(a, b),
        bc = mid(b, c),
        ca = mid(c, a);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    triangles = next;
  }
  return { vertices, triangles };
}

function generatePanelPoints(
  subdivisions: number,
  edgeSamples: number,
  panelGap: number
): [number, number, number][] {
  const { vertices, triangles } = generateGeodesic(subdivisions);
  const seen = new Set<string>();
  const points: [number, number, number][] = [];
  const normalize = (v: [number, number, number]): [number, number, number] => {
    const len = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
    return [v[0] / len, v[1] / len, v[2] / len];
  };
  const addPoint = (p: [number, number, number]) => {
    const key = `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`;
    if (seen.has(key)) return;
    seen.add(key);
    points.push(p);
  };
  const N = edgeSamples + 1;
  for (const [ai, bi, ci] of triangles) {
    const a = vertices[ai],
      b = vertices[bi],
      c = vertices[ci];
    for (let i = panelGap; i < N - panelGap + 1; i++) {
      for (let j = panelGap; j < N - i - panelGap + 1; j++) {
        const u = i / N,
          v = j / N,
          w = 1 - u - v;
        addPoint(
          normalize([
            a[0] * u + b[0] * v + c[0] * w,
            a[1] * u + b[1] * v + c[1] * w,
            a[2] * u + b[2] * v + c[2] * w,
          ])
        );
      }
    }
  }
  return points;
}

// ── Render ────────────────────────────────────────────────────────────────────
function render(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cfg: Cfg,
  time: number,
  pts: [number, number, number][],
  orgs: [number, number, number][],
  stag: number[],
  assembleElapsed: number,
  mouse: { x: number; y: number },
  dpr: number,
  sweepProgress: number
) {
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2,
    cy = h / 2;
  const spacing = cfg.gridSpacing;

  // Sphere metrics
  const sphereCX = w * 0.78;
  const sphereCY = h * 0.5;
  const radius = SPHERE_R * dpr;
  const sphereScreenR = radius * (PERSPECTIVE / (PERSPECTIVE - 1));

  // Rotation
  const angleY = time * 0.001 * ROT_Y;
  const cosY = Math.cos(angleY),
    sinY = Math.sin(angleY);
  const angleX = time * 0.001 * ROT_X;
  const cosX = Math.cos(angleX),
    sinX = Math.sin(angleX);

  // Halftone color setup
  const stops = [
    hexToRgb(cfg.colorA),
    hexToRgb(cfg.colorB),
    hexToRgb(cfg.colorC),
    hexToRgb(cfg.colorD),
  ];
  const aRad = (cfg.colorAngle * Math.PI) / 180;
  const cosA = Math.cos(aRad),
    sinA = Math.sin(aRad);
  const colorNorm = cx * Math.abs(cosA) + cy * Math.abs(sinA);

  // Falloff setup
  const fRad = (cfg.falloffAngle * Math.PI) / 180;
  const fCos = Math.cos(fRad),
    fSin = Math.sin(fRad);
  const fW = cfg.falloffW * cx;
  const fH = cfg.falloffH * cy;
  const fp = cfg.falloffShape;

  // ── Colored halftone dots ─────────────────────────────────────────────────
  for (let row = 0, gy = spacing / 2; gy < h; gy += spacing, row++) {
    for (let col = 0, gx = spacing / 2; gx < w; gx += spacing, col++) {
      let px = gx,
        py = gy;
      if (cfg.jitter > 0) {
        const rng = seededRng(row * 9999 + col);
        px += (rng() - 0.5) * spacing * cfg.jitter;
        py += (rng() - 0.5) * spacing * cfg.jitter;
      }

      // Cursor morph — pull dot toward mouse
      const gmx = mouse.x * dpr,
        gmy = mouse.y * dpr;
      const gcdx = gmx - px,
        gcdy = gmy - py;
      const gcdist = Math.sqrt(gcdx * gcdx + gcdy * gcdy);
      const gridCursorR = GRID_CURSOR_R * dpr;
      let cursorBrighten = 0;
      if (gcdist < gridCursorR && gcdist > 0) {
        const ct = 1 - gcdist / gridCursorR;
        px += gcdx * ct * GRID_PULL_STR;
        py += gcdy * ct * GRID_PULL_STR;
        cursorBrighten = ct * 0.22;
      }

      // Left-to-right sweep reveal
      const dotXRatio = px / w;
      const edgeWidth = 0.06;
      const sweepT = Math.max(
        0,
        Math.min(1, (sweepProgress - dotXRatio + edgeWidth) / edgeWidth)
      );
      const sweepMask = easeOutCubic(sweepT);
      if (sweepMask <= 0) continue;

      // Fade out near sphere
      const dxS = px - sphereCX,
        dyS = py - sphereCY;
      const distToSphere = Math.sqrt(dxS * dxS + dyS * dyS);
      let dotOpacity = cfg.opacity;
      if (distToSphere < sphereScreenR) {
        const fadeZone = radius * 0.5;
        if (distToSphere < sphereScreenR - fadeZone) continue;
        const fadeT = (sphereScreenR - distToSphere) / fadeZone;
        dotOpacity *= 1 - fadeT;
      }
      dotOpacity = Math.min(1, dotOpacity * sweepMask + cursorBrighten);
      if (dotOpacity < 0.01) continue;

      const dx = px - cx,
        dy = py - cy;

      // Falloff
      const lx = dx * fCos + dy * fSin;
      const ly = -dx * fSin + dy * fCos;
      const nd =
        (Math.abs(lx / fW) ** fp + Math.abs(ly / fH) ** fp) ** (1 / fp);
      const t = Math.max(
        0,
        (nd - cfg.centerDeadzone) / (1 - cfg.centerDeadzone)
      );
      const falloff = Math.pow(Math.min(1, t), cfg.falloffExponent);

      const cellHalf = spacing / 2;
      const dotR =
        cellHalf * cfg.dotMinSize +
        (cellHalf * cfg.dotMaxSize - cellHalf * cfg.dotMinSize) * falloff;
      if (dotR < 0.2) continue;

      // Color
      const proj = (dx * cosA + dy * sinA) / colorNorm;
      const blend = Math.max(0, Math.min(1, (proj + 1) / 2));
      const seg = blend * 3;
      const si = Math.min(2, Math.floor(seg));
      const sf = seg - si;
      const c0 = stops[si],
        c1 = stops[si + 1];
      const r = Math.round(c0.r + (c1.r - c0.r) * sf);
      const g = Math.round(c0.g + (c1.g - c0.g) * sf);
      const b = Math.round(c0.b + (c1.b - c0.b) * sf);

      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${dotOpacity})`;
      ctx.fill();
    }
  }

  // ── Glow behind sphere ────────────────────────────────────────────────────
  const glowRadius = sphereScreenR * GLOW_SCALE;
  const glowGrad = ctx.createRadialGradient(
    sphereCX,
    sphereCY,
    sphereScreenR * 0.1,
    sphereCX,
    sphereCY,
    glowRadius
  );
  glowGrad.addColorStop(0, `rgba(210, 225, 235, ${GLOW_OPACITY})`);
  glowGrad.addColorStop(0.4, `rgba(210, 225, 235, ${GLOW_OPACITY * 0.45})`);
  glowGrad.addColorStop(1, "rgba(210, 225, 235, 0)");
  ctx.beginPath();
  ctx.arc(sphereCX, sphereCY, glowRadius, 0, Math.PI * 2);
  ctx.fillStyle = glowGrad;
  ctx.fill();

  // ── Sphere dots ───────────────────────────────────────────────────────────
  const mx = mouse.x * dpr;
  const my = mouse.y * dpr;
  const cursorRadius = CURSOR_R * dpr;
  const warpRadius = WARP_R * dpr;

  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    let px2 = pt[0],
      py2 = pt[1],
      pz = pt[2];

    const pointProgress = Math.max(
      0,
      Math.min(1, (assembleElapsed - stag[i]) / ASSEMBLE_DURATION)
    );
    const eased = easeOutCubic(pointProgress);

    if (eased < 1) {
      const orig = orgs[i];
      px2 = orig[0] + (pt[0] - orig[0]) * eased;
      py2 = orig[1] + (pt[1] - orig[1]) * eased;
      pz = orig[2] + (pt[2] - orig[2]) * eased;
    }

    const rx = px2 * cosY + pz * sinY;
    const ry = py2;
    const rz = -px2 * sinY + pz * cosY;
    let x1 = rx;
    let y1 = ry * cosX - rz * sinX;
    let z1 = ry * sinX + rz * cosX;

    // Cursor warp
    const preScale = PERSPECTIVE / (PERSPECTIVE + z1);
    const preScreenX = sphereCX + x1 * radius * preScale;
    const preScreenY = sphereCY + y1 * radius * preScale;
    const cdx = mx - preScreenX,
      cdy = my - preScreenY;
    const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

    if (cdist < warpRadius && z1 > -0.5) {
      const proximity = 1 - cdist / warpRadius;
      const depthFade = Math.min((z1 + 0.5) / 1, 1);
      const push = proximity * proximity * WARP_STR * depthFade;
      const len = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1);
      x1 += (x1 / len) * push;
      y1 += (y1 / len) * push;
      z1 += (z1 / len) * push;
    }

    const scale = PERSPECTIVE / (PERSPECTIVE + z1);
    const screenX = sphereCX + x1 * radius * scale;
    const screenY = sphereCY + y1 * radius * scale;
    const depth = Math.max(0, (z1 + 1) / 2);

    let spOpacity: number;
    let dotSize: number;
    if (eased < 1) {
      spOpacity = 0.35 * eased;
      dotSize = Math.max(0.1, SPHERE_DOT_R * dpr);
    } else {
      spOpacity = 0.03 + depth * 0.97;
      dotSize = SPHERE_DOT_R * dpr * (0.4 + depth * 0.9);
    }

    if (cdist < cursorRadius && depth > 0.2) {
      const proximity = 1 - cdist / cursorRadius;
      const depthMul = Math.min((depth - 0.2) / 0.5, 1);
      const boost = proximity * depthMul;
      spOpacity += boost * 0.55;
      dotSize += boost * dpr * 0.8;
    }

    ctx.beginPath();
    ctx.arc(screenX, screenY, dotSize, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(200, 200, 200, ${spOpacity})`;
    ctx.fill();
  }
}

// ── Slider ────────────────────────────────────────────────────────────────────
function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  display,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  display?: string;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="font-mono text-[8px] text-[#555] uppercase tracking-widest w-16 shrink-0">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-24 accent-[#00f0ff]"
      />
      <span className="font-mono text-[8px] text-[#444] w-8 text-right">
        {display ?? value}
      </span>
    </label>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function DotGridColor({
  className,
  onSweepComplete,
}: {
  className?: string;
  onSweepComplete?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cfgRef = useRef<Cfg>({ ...D });
  const rafRef = useRef<number>(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const assembleStartRef = useRef<number>(-1);
  const sweepStartRef = useRef<number>(-1);
  const sweepFiredRef = useRef(false);
  const onSweepCompleteRef = useRef(onSweepComplete);
  onSweepCompleteRef.current = onSweepComplete;
  const [cfg, setCfg] = useState<Cfg>({ ...D });
  const [open, setOpen] = useState(false);

  const patch = (u: Partial<Cfg>) => {
    const next = { ...cfgRef.current, ...u };
    cfgRef.current = next;
    setCfg(next);
  };

  // Sphere geometry
  const points = useMemo(
    () => generatePanelPoints(0, EDGE_SAMPLES, PANEL_GAP),
    []
  );
  const origins = useMemo<[number, number, number][]>(
    () =>
      points.map((pt) => {
        const spread = 5 + Math.random() * 5;
        return [pt[0] * spread, pt[1] * spread, pt[2] * spread];
      }),
    [points]
  );
  const staggerDelays = useMemo<number[]>(
    () => points.map(() => Math.random() * ASSEMBLE_STAGGER),
    [points]
  );
  const pointsRef = useRef(points);
  const originsRef = useRef(origins);
  const staggerRef = useRef(staggerDelays);
  pointsRef.current = points;
  originsRef.current = origins;
  staggerRef.current = staggerDelays;

  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Sweep progress (left→right reveal, easeOutExpo for non-linear rush)
        const sweepElapsed =
          sweepStartRef.current >= 0 ? time - sweepStartRef.current : 0;
        const rawSweep = Math.min(1, sweepElapsed / SWEEP_DURATION);
        const sweepProgress = easeOutExpo(rawSweep);

        // Fire onSweepComplete once when sweep finishes
        if (rawSweep >= 1 && !sweepFiredRef.current) {
          sweepFiredRef.current = true;
          onSweepCompleteRef.current?.();
        }

        const assembleStart = assembleStartRef.current;
        const assembleElapsed = assembleStart >= 0 ? time - assembleStart : 0;

        render(
          ctx,
          sizeRef.current.w,
          sizeRef.current.h,
          cfgRef.current,
          time,
          pointsRef.current,
          originsRef.current,
          staggerRef.current,
          assembleElapsed,
          mouseRef.current,
          window.devicePixelRatio || 1,
          sweepProgress
        );
      }
    }
    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      sizeRef.current = { w: width * dpr, h: height * dpr };
    });

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    observer.observe(canvas.parentElement ?? canvas);

    // Start dot sweep immediately
    sweepStartRef.current = performance.now();

    // Sphere assembles after sweep + text animations finish
    const sphereTimer = setTimeout(() => {
      assembleStartRef.current = performance.now();
    }, SWEEP_DURATION + TEXT_ANIM_MS);

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      clearTimeout(sphereTimer);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, [draw]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full pointer-events-none ${
          className ?? ""
        }`}
      />

      {/* Toggle button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="absolute bottom-4 right-4 z-30 font-mono text-[8px] uppercase tracking-widest text-[#444] hover:text-[#aaa] border border-[#2a2a2a] hover:border-[#555] bg-black/60 backdrop-blur px-3 py-1.5 transition-colors pointer-events-auto cursor-pointer"
      >
        {open ? "Close" : "Edit Dots"}
      </button>

      {/* Floating control panel */}
      {open && (
        <div className="absolute bottom-12 right-4 z-20 bg-black/90 backdrop-blur border border-[#1a1a1a] p-4 flex flex-col gap-4 w-72 pointer-events-auto max-h-[80vh] overflow-y-auto">
          {/* Presets */}
          <div>
            <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a] mb-2">
              Presets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() =>
                    patch({
                      colorA: p.colorA,
                      colorB: p.colorB,
                      colorC: p.colorC,
                      colorD: p.colorD,
                    })
                  }
                  className="flex items-center gap-1 border border-[#1a1a1a] hover:border-[#333] px-2 py-1 transition-colors group"
                >
                  <span className="flex gap-0.5">
                    {[p.colorA, p.colorB, p.colorC, p.colorD].map((c, i) => (
                      <span
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{ background: c }}
                      />
                    ))}
                  </span>
                  <span className="font-mono text-[8px] text-[#333] group-hover:text-[#666]">
                    {p.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
              Grid
            </p>
            <Slider
              label="Spacing"
              min={6}
              max={60}
              step={1}
              value={cfg.gridSpacing}
              onChange={(v) => patch({ gridSpacing: v })}
              display={`${cfg.gridSpacing}px`}
            />
            <Slider
              label="Max Dot"
              min={0.1}
              max={0.95}
              step={0.01}
              value={cfg.dotMaxSize}
              onChange={(v) => patch({ dotMaxSize: v })}
              display={cfg.dotMaxSize.toFixed(2)}
            />
            <Slider
              label="Min Dot"
              min={0}
              max={0.5}
              step={0.01}
              value={cfg.dotMinSize}
              onChange={(v) => patch({ dotMinSize: v })}
              display={cfg.dotMinSize.toFixed(2)}
            />
            <Slider
              label="Jitter"
              min={0}
              max={0.9}
              step={0.01}
              value={cfg.jitter}
              onChange={(v) => patch({ jitter: v })}
              display={cfg.jitter.toFixed(2)}
            />
            <Slider
              label="Opacity"
              min={0}
              max={1}
              step={0.01}
              value={cfg.opacity}
              onChange={(v) => patch({ opacity: v })}
              display={cfg.opacity.toFixed(2)}
            />
          </div>

          {/* Falloff */}
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
              Falloff
            </p>
            <Slider
              label="Exponent"
              min={0.3}
              max={6}
              step={0.05}
              value={cfg.falloffExponent}
              onChange={(v) => patch({ falloffExponent: v })}
              display={cfg.falloffExponent.toFixed(2)}
            />
            <Slider
              label="Deadzone"
              min={0}
              max={0.85}
              step={0.01}
              value={cfg.centerDeadzone}
              onChange={(v) => patch({ centerDeadzone: v })}
              display={cfg.centerDeadzone.toFixed(2)}
            />
            <Slider
              label="Angle"
              min={0}
              max={360}
              step={1}
              value={cfg.falloffAngle}
              onChange={(v) => patch({ falloffAngle: v })}
              display={`${cfg.falloffAngle}°`}
            />
            <Slider
              label="Shape"
              min={2}
              max={20}
              step={0.5}
              value={cfg.falloffShape}
              onChange={(v) => patch({ falloffShape: v })}
              display={cfg.falloffShape.toFixed(1)}
            />
            <Slider
              label="Width"
              min={0.1}
              max={4}
              step={0.01}
              value={cfg.falloffW}
              onChange={(v) => patch({ falloffW: v })}
              display={cfg.falloffW.toFixed(2)}
            />
            <Slider
              label="Height"
              min={0.1}
              max={4}
              step={0.01}
              value={cfg.falloffH}
              onChange={(v) => patch({ falloffH: v })}
              display={cfg.falloffH.toFixed(2)}
            />
          </div>

          {/* Color */}
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
              Color
            </p>
            {(["colorA", "colorB", "colorC", "colorD"] as const).map(
              (key, i) => (
                <label key={key} className="flex items-center gap-2">
                  <span className="font-mono text-[8px] text-[#444] uppercase tracking-widest w-16">
                    Stop {i + 1}
                  </span>
                  <input
                    type="color"
                    value={cfg[key]}
                    onChange={(e) => patch({ [key]: e.target.value })}
                    className="w-6 h-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[8px] text-[#333]">
                    {cfg[key]}
                  </span>
                </label>
              )
            )}
            <Slider
              label="Angle"
              min={0}
              max={360}
              step={1}
              value={cfg.colorAngle}
              onChange={(v) => patch({ colorAngle: v })}
              display={`${cfg.colorAngle}°`}
            />
          </div>
        </div>
      )}
    </>
  );
}

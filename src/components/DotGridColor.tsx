"use client";

import { useRef, useEffect, useCallback, useState, useMemo } from "react";
import { createPortal } from "react-dom";

/**
 * Device pixel ratio is squared in cost here: the grid loop steps across the
 * canvas in device pixels, so a 2x display quadruples the dots drawn every
 * frame. Capping trades imperceptible sharpness for roughly half the CPU.
 */
const MAX_DPR = 1.5;

/**
 * Ambient background, not gameplay — 60fps costs roughly twice the CPU of 30
 * for motion nobody is studying frame by frame. The intro sweep and sphere
 * assembly still run uncapped so the entrance stays crisp.
 */
const IDLE_FPS = 30;
const IDLE_FRAME_MS = 1000 / IDLE_FPS;
const INTRO_GRACE_MS = 4000;

function renderScale() {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, MAX_DPR);
}

/** Users who ask for less motion get a single composed frame, not an animation. */
function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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
  // Sphere
  sphereR: number;
  sphereDotR: number;
  sphereX: number;
  rotY: number;
  rotX: number;
  sphereSamples: number;
  sphereGap: number;
  sphereBaseOpacity: number;
  glowScale: number;
  glowOpacity: number;
  light1Str: number;
  light2Str: number;
}

const D: Cfg = {
  gridSpacing: 23,
  dotMaxSize: 0.29,
  dotMinSize: 0,
  falloffExponent: 0.3,
  centerDeadzone: 0.0,
  falloffAngle: 0,
  falloffShape: 7,
  falloffW: 1.67,
  falloffH: 3.19,
  colorA: "#201f1f",
  colorB: "#00363a",
  colorC: "#007668",
  colorD: "#7cd6c5",
  colorAngle: 206,
  opacity: 0.48,
  jitter: 0,
  sphereR: 200,
  sphereDotR: 1.1,
  sphereX: 0.78,
  rotY: 0.125,
  rotX: 0.0625,
  sphereSamples: 14,
  sphereGap: 2,
  sphereBaseOpacity: 0.03,
  glowScale: 1.2,
  glowOpacity: 0.06,
  light1Str: 2.55,
  light2Str: 2.55,
};

// ── Sphere constants ──────────────────────────────────────────────────────────
const CURSOR_R = 100;
const WARP_R = 120;
const WARP_STR = 0.35;
const PERSPECTIVE = 3.5;
const GRID_CURSOR_R = 100; // logical px — halftone morph radius
const GRID_PULL_STR = 0.1; // how far dots pull toward cursor
const ASSEMBLE_DURATION = 1000;
const ASSEMBLE_STAGGER = 1000;
const SWEEP_DURATION = 1800;
// ms after sweep STARTS before sphere assembly begins (overlap with sweep + text)
const SPHERE_DELAY_MS = 300;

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
  sweepProgress: number,
  viewportH: number,
  assembleStarted: boolean
) {
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2,
    cy = h / 2;
  const spacing = cfg.gridSpacing;

  // Sphere metrics — on mobile: centered horizontally, upper third; desktop: right side
  const isMobile = w / dpr < 768;
  const sphereCX = isMobile ? w * 0.5 : w * cfg.sphereX;
  const sphereCY = isMobile
    ? viewportH * dpr * 0.3
    : Math.min(h * 0.5, viewportH * dpr * 0.5);
  const radius = (isMobile ? cfg.sphereR * 0.5 : cfg.sphereR) * dpr;
  const sphereScreenR = radius * (PERSPECTIVE / (PERSPECTIVE - 1));

  // Rotation
  const angleY = time * 0.001 * cfg.rotY;
  const cosY = Math.cos(angleY),
    sinY = Math.sin(angleY);
  const angleX = time * 0.001 * cfg.rotX;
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
      // Y-position fade — dots disappear toward bottom of canvas
      const yRatio = py / h;
      if (yRatio > 0.6) dotOpacity *= 1 - (yRatio - 0.6) / 0.25;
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
  if (cfg.glowScale > 0 && cfg.glowOpacity > 0) {
    const glowRadius = sphereScreenR * cfg.glowScale;
    const glowGrad = ctx.createRadialGradient(
      sphereCX,
      sphereCY,
      sphereScreenR * 0.1,
      sphereCX,
      sphereCY,
      glowRadius
    );
    glowGrad.addColorStop(0, `rgba(210, 225, 235, ${cfg.glowOpacity})`);
    glowGrad.addColorStop(
      0.4,
      `rgba(210, 225, 235, ${cfg.glowOpacity * 0.45})`
    );
    glowGrad.addColorStop(1, "rgba(210, 225, 235, 0)");
    ctx.beginPath();
    ctx.arc(sphereCX, sphereCY, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();
  }

  // ── Static spotlights — top-left and bottom-right ─────────────────────────
  const spot1X = sphereCX - radius * 1.6;
  const spot1Y = sphereCY - radius * 1.6;
  const spot1R = radius * 2.2;
  const spot2X = sphereCX + radius * 1.6;
  const spot2Y = sphereCY + radius * 1.6;
  const spot2R = radius * 2.2;

  // ── Sphere dots — skip entirely until assembly starts ──────────────────────
  if (!assembleStarted) return;

  // Global fade-in for sphere dots over first 600ms of assembly
  const sphereFadeIn = Math.min(1, assembleElapsed / 600);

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
      dotSize = Math.max(0.1, cfg.sphereDotR * dpr);
    } else {
      spOpacity = cfg.sphereBaseOpacity + depth * (1 - cfg.sphereBaseOpacity);
      dotSize = cfg.sphereDotR * dpr * (0.4 + depth * 0.9);
    }

    // Static spotlights
    const s1dx = spot1X - screenX,
      s1dy = spot1Y - screenY;
    const s1dist = Math.sqrt(s1dx * s1dx + s1dy * s1dy);
    if (s1dist < spot1R && depth > 0.1) {
      const prox = 1 - s1dist / spot1R;
      const smooth = prox * prox * (3 - 2 * prox);
      spOpacity +=
        smooth * Math.min((depth - 0.1) / 0.4, 1) * (cfg.light1Str ?? 0.55);
    }
    const s2dx = spot2X - screenX,
      s2dy = spot2Y - screenY;
    const s2dist = Math.sqrt(s2dx * s2dx + s2dy * s2dy);
    if (s2dist < spot2R && depth > 0.1) {
      const prox = 1 - s2dist / spot2R;
      const smooth = prox * prox * (3 - 2 * prox);
      spOpacity +=
        smooth * Math.min((depth - 0.1) / 0.4, 1) * (cfg.light2Str ?? 0.55);
    }

    // Cursor boost
    if (cdist < cursorRadius && depth > 0.2) {
      const proximity = 1 - cdist / cursorRadius;
      const depthMul = Math.min((depth - 0.2) / 0.5, 1);
      const boost = proximity * depthMul;
      spOpacity += boost * 0.55;
      dotSize += boost * dpr * 0.8;
    }

    ctx.beginPath();
    ctx.arc(screenX, screenY, dotSize, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(200, 200, 200, ${spOpacity * sphereFadeIn})`;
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
      <span className="font-mono text-[8px] text-[#8a8a8a] uppercase tracking-widest w-16 shrink-0">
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
      <span className="font-mono text-[8px] text-[#8a8a8a] w-8 text-right">
        {display ?? value}
      </span>
    </label>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function DotGridColor({
  className,
  onSweepComplete,
  viewportHeight,
  showControls = false,
}: {
  className?: string;
  onSweepComplete?: () => void;
  viewportHeight?: number;
  showControls?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cfgRef = useRef<Cfg>({ ...D });
  const rafRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  /** Set once a frame has been drawn at a real canvas size. */
  const paintedRef = useRef(false);
  const sizeRef = useRef({ w: 0, h: 0 });
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const assembleStartRef = useRef<number>(-1);
  const sweepStartRef = useRef<number>(-1);
  const sweepFiredRef = useRef(false);
  const onSweepCompleteRef = useRef(onSweepComplete);
  onSweepCompleteRef.current = onSweepComplete;
  const viewportHRef = useRef(viewportHeight ?? 0);
  viewportHRef.current = viewportHeight ?? window.innerHeight;
  const [cfg, setCfg] = useState<Cfg>({ ...D });
  const [tab, setTab] = useState<"dots" | "sphere" | null>(null);

  const patch = (u: Partial<Cfg>) => {
    const next = { ...cfgRef.current, ...u };
    cfgRef.current = next;
    setCfg(next);
  };

  // Sphere geometry — reactive to config
  const points = useMemo(
    () => generatePanelPoints(0, cfg.sphereSamples, cfg.sphereGap),
    [cfg.sphereSamples, cfg.sphereGap]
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

  const inViewRef = useRef(true);
  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;

    // Throttle to IDLE_FPS once the entrance animation has played out.
    const introDone =
      sweepStartRef.current >= 0 && time - sweepStartRef.current > INTRO_GRACE_MS;
    if (introDone && time - lastFrameRef.current < IDLE_FRAME_MS) {
      rafRef.current = requestAnimationFrame(draw);
      return;
    }
    lastFrameRef.current = time;

    if (canvas && inViewRef.current) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // ResizeObserver hasn't necessarily fired on the first frame, so the
        // canvas can still be 0x0 here — that paints nothing.
        if (sizeRef.current.w > 0 && sizeRef.current.h > 0) {
          paintedRef.current = true;
        }
        // Sweep progress (left→right reveal, easeOutExpo for non-linear rush)
        const sweepElapsed =
          sweepStartRef.current >= 0 ? time - sweepStartRef.current : 0;
        const rawSweep = Math.min(1, sweepElapsed / SWEEP_DURATION);
        const sweepProgress = easeOutExpo(rawSweep);

        // Fire onSweepComplete early — text comes in during sweep
        if (rawSweep >= 0.15 && !sweepFiredRef.current) {
          sweepFiredRef.current = true;
          onSweepCompleteRef.current?.();
        }

        const assembleStart = assembleStartRef.current;
        const assembleStarted = assembleStart >= 0;
        const assembleElapsed = assembleStarted ? time - assembleStart : 0;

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
          renderScale(),
          sweepProgress,
          viewportHRef.current,
          assembleStarted
        );
      }
    }
    // Reduced motion still gets the finished composition — we just stop
    // animating once the intro has played out, rather than idling forever.
    // Fast-forwarding the timings instead left the canvas half-drawn, because
    // the frame that paints depends on sizing and geometry that land later.
    if (prefersReducedMotion() && paintedRef.current && introDone) return;
    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      const dpr = renderScale();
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

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(canvas.parentElement ?? canvas);

    // Start dot sweep immediately
    sweepStartRef.current = performance.now();

    // Sphere assembles overlapping with sweep + text
    const sphereTimer = setTimeout(() => {
      assembleStartRef.current = performance.now();
    }, SPHERE_DELAY_MS);

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      io.disconnect();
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

      {/* Controls — portaled to body to escape pointer-events-none parent */}
      {showControls &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div className="fixed top-24 left-4 z-50 flex gap-1">
              {(["dots", "sphere"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(tab === t ? null : t)}
                  className={`font-mono text-[8px] uppercase tracking-widest border px-3 py-1.5 transition-colors cursor-pointer ${
                    tab === t
                      ? "text-[#aaa] border-[#8a8a8a] bg-black/80"
                      : "text-[#8a8a8a] border-[#2a2a2a] bg-black/60 hover:text-[#aaa] hover:border-[#8a8a8a]"
                  } backdrop-blur`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Floating control panel — top-left */}
            {tab && (
              <div className="fixed top-32 left-4 z-50 bg-black/90 backdrop-blur border border-[#1a1a1a] p-4 flex flex-col gap-4 w-72 pointer-events-auto max-h-[80vh] overflow-y-auto">
                {tab === "dots" && (
                  <>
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
                              {[p.colorA, p.colorB, p.colorC, p.colorD].map(
                                (c, i) => (
                                  <span
                                    key={i}
                                    className="w-2 h-2 rounded-full"
                                    style={{ background: c }}
                                  />
                                )
                              )}
                            </span>
                            <span className="font-mono text-[8px] text-[#333] group-hover:text-[#909090]">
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
                        display={(cfg.dotMaxSize ?? 0).toFixed(2)}
                      />
                      <Slider
                        label="Min Dot"
                        min={0}
                        max={0.5}
                        step={0.01}
                        value={cfg.dotMinSize}
                        onChange={(v) => patch({ dotMinSize: v })}
                        display={(cfg.dotMinSize ?? 0).toFixed(2)}
                      />
                      <Slider
                        label="Jitter"
                        min={0}
                        max={0.9}
                        step={0.01}
                        value={cfg.jitter}
                        onChange={(v) => patch({ jitter: v })}
                        display={(cfg.jitter ?? 0).toFixed(2)}
                      />
                      <Slider
                        label="Opacity"
                        min={0}
                        max={1}
                        step={0.01}
                        value={cfg.opacity}
                        onChange={(v) => patch({ opacity: v })}
                        display={(cfg.opacity ?? 0).toFixed(2)}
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
                        display={(cfg.falloffExponent ?? 0).toFixed(2)}
                      />
                      <Slider
                        label="Deadzone"
                        min={0}
                        max={0.85}
                        step={0.01}
                        value={cfg.centerDeadzone}
                        onChange={(v) => patch({ centerDeadzone: v })}
                        display={(cfg.centerDeadzone ?? 0).toFixed(2)}
                      />
                      <Slider
                        label="Angle"
                        min={0}
                        max={360}
                        step={1}
                        value={cfg.falloffAngle}
                        onChange={(v) => patch({ falloffAngle: v })}
                        display={`${cfg.falloffAngle ?? 0}°`}
                      />
                      <Slider
                        label="Shape"
                        min={2}
                        max={20}
                        step={0.5}
                        value={cfg.falloffShape}
                        onChange={(v) => patch({ falloffShape: v })}
                        display={(cfg.falloffShape ?? 0).toFixed(1)}
                      />
                      <Slider
                        label="Width"
                        min={0.1}
                        max={4}
                        step={0.01}
                        value={cfg.falloffW}
                        onChange={(v) => patch({ falloffW: v })}
                        display={(cfg.falloffW ?? 0).toFixed(2)}
                      />
                      <Slider
                        label="Height"
                        min={0.1}
                        max={4}
                        step={0.01}
                        value={cfg.falloffH}
                        onChange={(v) => patch({ falloffH: v })}
                        display={(cfg.falloffH ?? 0).toFixed(2)}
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
                            <span className="font-mono text-[8px] text-[#8a8a8a] uppercase tracking-widest w-16">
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
                        display={`${cfg.colorAngle ?? 0}°`}
                      />
                    </div>
                  </>
                )}

                {tab === "sphere" && (
                  <>
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
                        Geometry
                      </p>
                      <Slider
                        label="Radius"
                        min={60}
                        max={400}
                        step={5}
                        value={cfg.sphereR ?? 180}
                        onChange={(v) => patch({ sphereR: v })}
                        display={`${cfg.sphereR ?? 180}px`}
                      />
                      <Slider
                        label="Dot Size"
                        min={0.3}
                        max={4}
                        step={0.1}
                        value={cfg.sphereDotR ?? 1}
                        onChange={(v) => patch({ sphereDotR: v })}
                        display={(cfg.sphereDotR ?? 1).toFixed(1)}
                      />
                      <Slider
                        label="Density"
                        min={4}
                        max={40}
                        step={1}
                        value={cfg.sphereSamples ?? 13}
                        onChange={(v) => patch({ sphereSamples: v })}
                        display={`${cfg.sphereSamples ?? 13}`}
                      />
                      <Slider
                        label="Gap"
                        min={0}
                        max={6}
                        step={1}
                        value={cfg.sphereGap ?? 2}
                        onChange={(v) => patch({ sphereGap: v })}
                        display={`${cfg.sphereGap ?? 2}`}
                      />
                      <Slider
                        label="X Pos"
                        min={0.3}
                        max={0.95}
                        step={0.01}
                        value={cfg.sphereX ?? 0.78}
                        onChange={(v) => patch({ sphereX: v })}
                        display={(cfg.sphereX ?? 0.78).toFixed(2)}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
                        Motion
                      </p>
                      <Slider
                        label="Spin Y"
                        min={0}
                        max={0.5}
                        step={0.005}
                        value={cfg.rotY ?? 0.15}
                        onChange={(v) => patch({ rotY: v })}
                        display={(cfg.rotY ?? 0.15).toFixed(3)}
                      />
                      <Slider
                        label="Spin X"
                        min={0}
                        max={0.5}
                        step={0.005}
                        value={cfg.rotX ?? 0.075}
                        onChange={(v) => patch({ rotX: v })}
                        display={(cfg.rotX ?? 0.075).toFixed(3)}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
                        Shading
                      </p>
                      <Slider
                        label="Base Op"
                        min={0}
                        max={1.5}
                        step={0.005}
                        value={cfg.sphereBaseOpacity ?? 0.03}
                        onChange={(v) => patch({ sphereBaseOpacity: v })}
                        display={(cfg.sphereBaseOpacity ?? 0.03).toFixed(3)}
                      />
                      <Slider
                        label="Light 1"
                        min={0}
                        max={5}
                        step={0.01}
                        value={cfg.light1Str ?? 0.55}
                        onChange={(v) => patch({ light1Str: v })}
                        display={(cfg.light1Str ?? 0.55).toFixed(2)}
                      />
                      <Slider
                        label="Light 2"
                        min={0}
                        max={5}
                        step={0.01}
                        value={cfg.light2Str ?? 0.55}
                        onChange={(v) => patch({ light2Str: v })}
                        display={(cfg.light2Str ?? 0.55).toFixed(2)}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
                        Glow
                      </p>
                      <Slider
                        label="Intensity"
                        min={0}
                        max={0.5}
                        step={0.01}
                        value={cfg.glowOpacity ?? 0.14}
                        onChange={(v) => patch({ glowOpacity: v })}
                        display={(cfg.glowOpacity ?? 0.14).toFixed(2)}
                      />
                      <Slider
                        label="Size"
                        min={0.5}
                        max={3}
                        step={0.05}
                        value={cfg.glowScale ?? 1.3}
                        onChange={(v) => patch({ glowScale: v })}
                        display={(cfg.glowScale ?? 1.3).toFixed(2)}
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </>,
          document.body
        )}
    </>
  );
}

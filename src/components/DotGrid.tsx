"use client";

import { useRef, useEffect, useCallback } from "react";

// Grid config
const DOT_SPACING = 18;
const GRID_DOT_RADIUS = 1;
const GRID_BASE_OPACITY = 0.2;

// Sphere config
const SPHERE_RADIUS_CSS = 180;
const SPHERE_DOT_RADIUS = 1;
const SPHERE_ROTATION_SPEED = 0.15;
const SPHERE_ROTATION_SPEED_X = 0.075; // slow tilt on X axis
const PANEL_SUBDIVISION = 0; // triangle panel size: 0=max (20 faces), 1=80, 2=320...
const EDGE_SAMPLES = 21; // dots along each triangle edge (between corners)
const PANEL_GAP = 3; // empty rows to skip near each edge (larger = more space between panels)

// Cursor config
const CURSOR_LIGHT_RADIUS = 100;
const GRID_PULL_STRENGTH = 0.15; // how far grid dots displace toward cursor (0 = none, 1 = full jump to cursor)
const WARP_RADIUS = 120;
const WARP_STRENGTH = 0.35;

// Assembly animation config
const ASSEMBLE_DURATION = 2000; // ms
const ASSEMBLE_STAGGER = 800; // ms — max random delay per point
const ASSEMBLE_KEY = "m"; // spacebar

// Icosahedron subdivision — returns vertices + triangle face indices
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
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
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

// Sample dots inside triangle interiors only (edges empty = inverted panel look)
function generatePanelPoints(
  subdivisions: number,
  edgeSamples: number
): [number, number, number][] {
  const { vertices, triangles } = generateGeodesic(subdivisions);
  const seen = new Set<string>();
  const points: [number, number, number][] = [];

  const addPoint = (p: [number, number, number]) => {
    const key = `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`;
    if (seen.has(key)) return;
    seen.add(key);
    points.push(p);
  };

  const normalize = (v: [number, number, number]): [number, number, number] => {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return [v[0] / len, v[1] / len, v[2] / len];
  };

  const N = edgeSamples + 1;

  for (const [ai, bi, ci] of triangles) {
    const a = vertices[ai],
      b = vertices[bi],
      c = vertices[ci];
    // Barycentric grid — i, j, k are barycentric steps where i+j <= N
    // Strictly interior: i > 0, j > 0, k = N-i-j > 0
    for (let i = PANEL_GAP; i < N - PANEL_GAP + 1; i++) {
      for (let j = PANEL_GAP; j < N - i - PANEL_GAP + 1; j++) {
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

const POINTS = generatePanelPoints(PANEL_SUBDIVISION, EDGE_SAMPLES);

// Pre-generate random origins (far away in 3D) and stagger delays for each point
const ORIGINS: [number, number, number][] = POINTS.map((pt) => {
  // Scatter outward along the point's own direction, 5-10x sphere radius away
  const spread = 5 + Math.random() * 5;
  return [pt[0] * spread, pt[1] * spread, pt[2] * spread];
});
const STAGGER_DELAYS: number[] = POINTS.map(
  () => Math.random() * ASSEMBLE_STAGGER
);

// Cubic ease-out
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -9999, y: -9999 });
  const animRef = useRef<number>(0);
  const assembleStartRef = useRef<number>(-1); // -1 = not animating

  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width;
    const h = canvas.height;
    const mx = mouse.current.x * dpr;
    const my = mouse.current.y * dpr;

    ctx.clearRect(0, 0, w, h);

    // Sphere setup
    const sphereCX = w * 0.78;
    const sphereCY = h * 0.5;
    const radius = SPHERE_RADIUS_CSS * dpr;
    const perspective = 3.5;
    const cursorRadius = CURSOR_LIGHT_RADIUS * dpr;

    const angleY = time * 0.001 * SPHERE_ROTATION_SPEED;
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const angleX = time * 0.001 * SPHERE_ROTATION_SPEED_X;
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    // Assembly animation progress
    const assembleStart = assembleStartRef.current;
    const assembling = assembleStart >= 0;
    const assembleElapsed = assembling
      ? time - assembleStart
      : ASSEMBLE_DURATION + ASSEMBLE_STAGGER;

    // The sphere's screen-space bounding radius
    const sphereScreenR = radius * (perspective / (perspective - 1));

    // --- Draw grid dots first (behind the sphere) ---
    const cols = Math.ceil(w / (DOT_SPACING * dpr)) + 1;
    const rows = Math.ceil(h / (DOT_SPACING * dpr)) + 1;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const baseX = col * DOT_SPACING * dpr;
        const baseY = row * DOT_SPACING * dpr;

        const dxS = baseX - sphereCX;
        const dyS = baseY - sphereCY;
        const distToSphere = Math.sqrt(dxS * dxS + dyS * dyS);

        let opacity = GRID_BASE_OPACITY;

        if (distToSphere < sphereScreenR) {
          const fadeZone = radius * 0.3;
          if (distToSphere < sphereScreenR - fadeZone) {
            opacity = 0;
            continue;
          }
          const fadeT = (sphereScreenR - distToSphere) / fadeZone;
          opacity *= 1 - fadeT;
        }

        const yRatio = baseY / h;
        if (yRatio > 0.8) {
          opacity *= 1 - (yRatio - 0.8) / 0.2;
        }

        if (opacity <= 0.005) continue;

        let drawX = baseX;
        let drawY = baseY;
        const cdx = mx - baseX;
        const cdy = my - baseY;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
        if (cdist < cursorRadius) {
          const ct = 1 - cdist / cursorRadius;
          drawX += cdx * ct * GRID_PULL_STRENGTH;
          drawY += cdy * ct * GRID_PULL_STRENGTH;
          opacity = Math.max(opacity, GRID_BASE_OPACITY + ct * 0.4);
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, GRID_DOT_RADIUS * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 200, 200, ${opacity})`;
        ctx.fill();
      }
    }

    // --- Glow behind sphere ---
    const glowRadius = sphereScreenR * 1.1;
    const glowGrad = ctx.createRadialGradient(
      sphereCX,
      sphereCY,
      sphereScreenR * 0.2,
      sphereCX,
      sphereCY,
      glowRadius
    );
    glowGrad.addColorStop(0, "rgba(200, 220, 230, 0.06)");
    glowGrad.addColorStop(0.5, "rgba(200, 220, 230, 0.03)");
    glowGrad.addColorStop(1, "rgba(200, 220, 230, 0)");
    ctx.beginPath();
    ctx.arc(sphereCX, sphereCY, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // --- Draw sphere dots on top ---
    const warpRadius = WARP_RADIUS * dpr;
    let allSettled = true;

    for (let i = 0; i < POINTS.length; i++) {
      const pt = POINTS[i];

      // Assembly: lerp from origin to sphere position in 3D (before rotation)
      let px = pt[0];
      let py = pt[1];
      let pz = pt[2];

      const pointProgress = Math.max(
        0,
        Math.min(1, (assembleElapsed - STAGGER_DELAYS[i]) / ASSEMBLE_DURATION)
      );
      const eased = easeOutCubic(pointProgress);

      if (eased < 1) allSettled = false;

      if (eased < 1) {
        const orig = ORIGINS[i];
        px = orig[0] + (pt[0] - orig[0]) * eased;
        py = orig[1] + (pt[1] - orig[1]) * eased;
        pz = orig[2] + (pt[2] - orig[2]) * eased;
      }

      // Rotate
      // Rotate Y
      const rx = px * cosY + pz * sinY;
      const ry = py;
      const rz = -px * sinY + pz * cosY;
      // Rotate X
      let x1 = rx;
      let y1 = ry * cosX - rz * sinX;
      let z1 = ry * sinX + rz * cosX;

      // Cursor warp
      const preScale = perspective / (perspective + z1);
      const preScreenX = sphereCX + x1 * radius * preScale;
      const preScreenY = sphereCY + y1 * radius * preScale;

      const cdx = mx - preScreenX;
      const cdy = my - preScreenY;
      const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

      if (cdist < warpRadius && z1 > -0.5) {
        const proximity = 1 - cdist / warpRadius;
        const depthFade = Math.min((z1 + 0.5) / 1, 1);
        const push = proximity * proximity * WARP_STRENGTH * depthFade;
        const len = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1);
        x1 += (x1 / len) * push;
        y1 += (y1 / len) * push;
        z1 += (z1 / len) * push;
      }

      const scale = perspective / (perspective + z1);
      const screenX = sphereCX + x1 * radius * scale;
      const screenY = sphereCY + y1 * radius * scale;

      const depth = Math.max(0, (z1 + 1) / 2);

      let opacity: number;
      let dotSize: number;

      if (eased < 1) {
        // During assembly: flat size/opacity, just fade in
        opacity = 0.35 * eased;
        dotSize = Math.max(0.1, SPHERE_DOT_RADIUS * dpr);
      } else {
        // Normal state: depth-based shading
        opacity = 0.08 + depth * 0.8;
        dotSize = SPHERE_DOT_RADIUS * dpr * (0.6 + depth * 0.6);
      }

      // Cursor light
      if (cdist < cursorRadius && depth > 0.2) {
        const proximity = 1 - cdist / cursorRadius;
        const depthMul = Math.min((depth - 0.2) / 0.5, 1);
        const boost = proximity * depthMul;
        opacity += boost * 0.55;
        dotSize += boost * dpr * 0.8;
      }

      ctx.beginPath();
      ctx.arc(screenX, screenY, dotSize, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 200, 200, ${opacity})`;
      ctx.fill();
    }

    // Stop assembly state once all points have settled
    if (assembling && allSettled) {
      assembleStartRef.current = -1;
    }

    animRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      mouse.current.x = -9999;
      mouse.current.y = -9999;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === ASSEMBLE_KEY) {
        assembleStartRef.current = performance.now();
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("keydown", onKey);
    animRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(animRef.current);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

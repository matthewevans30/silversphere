"use client";

import { useRef, useEffect, useCallback, useMemo } from "react";
import { useSphereConfig } from "@/components/SphereConfigContext";

const ASSEMBLE_DURATION = 2200;
const ASSEMBLE_STAGGER  = 900;
const GRID_SWEEP_DURATION = 1600; // ms for grid dots to sweep left→right

function generateGeodesic(subdivisions: number): {
  vertices: [number, number, number][];
  triangles: [number, number, number][];
} {
  const t = (1 + Math.sqrt(5)) / 2;
  const baseVerts: [number, number, number][] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];

  const normalize = (v: [number, number, number]): [number, number, number] => {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return [v[0] / len, v[1] / len, v[2] / len];
  };

  let vertices = baseVerts.map(normalize);
  let triangles: [number, number, number][] = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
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
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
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
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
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
    const a = vertices[ai], b = vertices[bi], c = vertices[ci];
    for (let i = panelGap; i < N - panelGap + 1; i++) {
      for (let j = panelGap; j < N - i - panelGap + 1; j++) {
        const u = i / N, v = j / N, w = 1 - u - v;
        addPoint(normalize([
          a[0] * u + b[0] * v + c[0] * w,
          a[1] * u + b[1] * v + c[1] * w,
          a[2] * u + b[2] * v + c[2] * w,
        ]));
      }
    }
  }

  return points;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function DotGrid() {
  const { config } = useSphereConfig();
  const configRef = useRef(config);
  configRef.current = config;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -9999, y: -9999 });
  const animRef = useRef<number>(0);
  const assembleStartRef = useRef<number>(-1);
  const sweepStartRef = useRef<number>(-1);

  const points = useMemo(
    () => generatePanelPoints(config.panelSubdivision, config.edgeSamples, config.panelGap),
    [config.panelSubdivision, config.edgeSamples, config.panelGap]
  );

  const origins = useMemo<[number, number, number][]>(
    () => points.map((pt) => {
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
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cfg = configRef.current;
    const pts = pointsRef.current;
    const orgs = originsRef.current;
    const stag = staggerRef.current;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width;
    const h = canvas.height;
    const mx = mouse.current.x * dpr;
    const my = mouse.current.y * dpr;

    ctx.clearRect(0, 0, w, h);

    const sphereCX = w * 0.78;
    const sphereCY = h * 0.5;
    const radius = cfg.sphereRadius * dpr;
    const perspective = 3.5;
    const cursorRadius = cfg.cursorLightRadius * dpr;

    const angleY = time * 0.001 * cfg.rotationSpeedY;
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const angleX = time * 0.001 * cfg.rotationSpeedX;
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const assembleStart = assembleStartRef.current;
    const assembling = assembleStart >= 0;
    const assembleElapsed = assembling
      ? time - assembleStart
      : ASSEMBLE_DURATION + ASSEMBLE_STAGGER;

    // Grid sweep progress (left → right)
    const sweepElapsed = sweepStartRef.current >= 0 ? time - sweepStartRef.current : GRID_SWEEP_DURATION;
    const sweepProgress = Math.min(1, sweepElapsed / GRID_SWEEP_DURATION); // 0→1

    const sphereScreenR = radius * (perspective / (perspective - 1));

    // Grid dots
    const cols = Math.ceil(w / (cfg.dotSpacing * dpr)) + 1;
    const rows = Math.ceil(h / (cfg.dotSpacing * dpr)) + 1;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const baseX = col * cfg.dotSpacing * dpr;
        const baseY = row * cfg.dotSpacing * dpr;

        // Left-to-right sweep: each dot fades in as the sweep front passes it
        const dotXRatio = baseX / w;
        // soft leading edge — dot starts fading in when front is 0.12 ahead of it
        const edgeWidth = 0.15;
        const sweepT = Math.max(0, Math.min(1, (sweepProgress - dotXRatio + edgeWidth) / edgeWidth));
        const sweepOpacity = easeOutCubic(sweepT);
        if (sweepOpacity <= 0) continue;

        const dxS = baseX - sphereCX;
        const dyS = baseY - sphereCY;
        const distToSphere = Math.sqrt(dxS * dxS + dyS * dyS);

        let opacity = cfg.gridBaseOpacity * sweepOpacity;

        if (distToSphere < sphereScreenR) {
          const fadeZone = radius * 0.3;
          if (distToSphere < sphereScreenR - fadeZone) { opacity = 0; continue; }
          const fadeT = (sphereScreenR - distToSphere) / fadeZone;
          opacity *= 1 - fadeT;
        }

        const yRatio = baseY / h;
        if (yRatio > 0.8) opacity *= 1 - (yRatio - 0.8) / 0.2;
        if (opacity <= 0.005) continue;

        let drawX = baseX;
        let drawY = baseY;
        const cdx = mx - baseX;
        const cdy = my - baseY;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
        if (cdist < cursorRadius) {
          const ct = 1 - cdist / cursorRadius;
          drawX += cdx * ct * cfg.gridPullStrength;
          drawY += cdy * ct * cfg.gridPullStrength;
          opacity = Math.max(opacity, cfg.gridBaseOpacity * sweepOpacity + ct * 0.4);
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, cfg.gridDotRadius * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 200, 200, ${opacity})`;
        ctx.fill();
      }
    }

    // Glow behind sphere
    const glowRadius = sphereScreenR * cfg.glowScale;
    const glowGrad = ctx.createRadialGradient(sphereCX, sphereCY, sphereScreenR * 0.1, sphereCX, sphereCY, glowRadius);
    glowGrad.addColorStop(0, `rgba(210, 225, 235, ${cfg.glowOpacity})`);
    glowGrad.addColorStop(0.4, `rgba(210, 225, 235, ${cfg.glowOpacity * 0.45})`);
    glowGrad.addColorStop(1, "rgba(210, 225, 235, 0)");
    ctx.beginPath();
    ctx.arc(sphereCX, sphereCY, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // Sphere dots
    const warpRadius = cfg.warpRadius * dpr;
    let allSettled = true;

    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      let px = pt[0], py = pt[1], pz = pt[2];

      const pointProgress = Math.max(0, Math.min(1, (assembleElapsed - stag[i]) / ASSEMBLE_DURATION));
      const eased = easeOutCubic(pointProgress);
      if (eased < 1) allSettled = false;

      if (eased < 1) {
        const orig = orgs[i];
        px = orig[0] + (pt[0] - orig[0]) * eased;
        py = orig[1] + (pt[1] - orig[1]) * eased;
        pz = orig[2] + (pt[2] - orig[2]) * eased;
      }

      const rx = px * cosY + pz * sinY;
      const ry = py;
      const rz = -px * sinY + pz * cosY;
      let x1 = rx;
      let y1 = ry * cosX - rz * sinX;
      let z1 = ry * sinX + rz * cosX;

      const preScale = perspective / (perspective + z1);
      const preScreenX = sphereCX + x1 * radius * preScale;
      const preScreenY = sphereCY + y1 * radius * preScale;
      const cdx = mx - preScreenX;
      const cdy = my - preScreenY;
      const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

      if (cdist < warpRadius && z1 > -0.5) {
        const proximity = 1 - cdist / warpRadius;
        const depthFade = Math.min((z1 + 0.5) / 1, 1);
        const push = proximity * proximity * cfg.warpStrength * depthFade;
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
        opacity = 0.35 * eased;
        dotSize = Math.max(0.1, cfg.sphereDotRadius * dpr);
      } else {
        opacity = 0.03 + depth * 0.97;
        dotSize = cfg.sphereDotRadius * dpr * (0.4 + depth * 0.9);
      }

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

    if (assembling && allSettled) assembleStartRef.current = -1;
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
    const onLeave = () => { mouse.current.x = -9999; mouse.current.y = -9999; };

    resize();

    // Auto-trigger both animations on mount
    const t = performance.now();
    sweepStartRef.current   = t;
    assembleStartRef.current = t;

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    animRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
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

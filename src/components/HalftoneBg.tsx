"use client";

import { useRef, useEffect } from "react";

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

interface HalftoneBgProps {
  className?: string;
  colorA?: string;
  colorB?: string;
  colorC?: string;
  colorD?: string;
  colorAngle?: number;
  spacing?: number;
  dotMax?: number;
  dotMin?: number;
  opacity?: number;
  falloffExponent?: number;
  falloffW?: number;
  falloffH?: number;
  falloffShape?: number;
}

export default function HalftoneBg({
  className,
  colorA = "#00f0ff",
  colorB = "#007668",
  colorC = "#00363a",
  colorD = "#3b494b",
  colorAngle = 45,
  spacing = 26,
  dotMax = 0.3,
  dotMin = 0,
  opacity = 0.35,
  falloffExponent = 0.3,
  falloffW = 1.67,
  falloffH = 3.19,
  falloffShape = 7,
}: HalftoneBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dirtyRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = () => {
      if (!dirtyRef.current) return;
      dirtyRef.current = false;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2;
      const stops = [hexToRgb(colorA), hexToRgb(colorB), hexToRgb(colorC), hexToRgb(colorD)];
      const aRad = (colorAngle * Math.PI) / 180;
      const cosA = Math.cos(aRad), sinA = Math.sin(aRad);
      const colorNorm = cx * Math.abs(cosA) + cy * Math.abs(sinA);

      const fW = falloffW * cx;
      const fH = falloffH * cy;
      const fp = falloffShape;

      for (let row = 0, gy = spacing / 2; gy < h; gy += spacing, row++) {
        for (let col = 0, gx = spacing / 2; gx < w; gx += spacing, col++) {
          let px = gx, py = gy;
          // Small jitter for organic feel
          const rng = seededRng(row * 9999 + col);
          px += (rng() - 0.5) * spacing * 0.05;
          py += (rng() - 0.5) * spacing * 0.05;

          const dx = px - cx, dy = py - cy;

          // Falloff
          const nd = (Math.abs(dx / fW) ** fp + Math.abs(dy / fH) ** fp) ** (1 / fp);
          const falloff = Math.pow(Math.min(1, nd), falloffExponent);

          const cellHalf = spacing / 2;
          const dotR = cellHalf * dotMin + (cellHalf * dotMax - cellHalf * dotMin) * falloff;
          if (dotR < 0.2) continue;

          // Color
          const proj = (dx * cosA + dy * sinA) / colorNorm;
          const blend = Math.max(0, Math.min(1, (proj + 1) / 2));
          const seg = blend * 3;
          const si = Math.min(2, Math.floor(seg));
          const sf = seg - si;
          const c0 = stops[si], c1 = stops[si + 1];
          const r = Math.round(c0.r + (c1.r - c0.r) * sf);
          const g = Math.round(c0.g + (c1.g - c0.g) * sf);
          const b = Math.round(c0.b + (c1.b - c0.b) * sf);

          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},${opacity})`;
          ctx.fill();
        }
      }
    };

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      dirtyRef.current = true;
      render();
    });

    observer.observe(canvas.parentElement ?? canvas);
    render();

    return () => observer.disconnect();
  }, [colorA, colorB, colorC, colorD, colorAngle, spacing, dotMax, dotMin, opacity, falloffExponent, falloffW, falloffH, falloffShape]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className ?? ""}`}
    />
  );
}

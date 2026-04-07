"use client";

import { useRef, useEffect, useCallback } from "react";

const LINE_COLOR = "rgba(0, 240, 255,";
const GRID_COLS = 60;
const GRID_ROWS = 24;
const SPEED = 0.4;

export default function TerrainGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const offsetRef = useRef(0);

  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // The grid occupies the bottom portion of the canvas
    const horizonY = h * 0.45; // horizon line
    const groundH = h - horizonY;

    // Scroll offset
    offsetRef.current = (time * SPEED * 0.001) % 1;

    // Vanishing point
    const vpX = w * 0.5;
    const vpY = horizonY;

    // Draw horizontal lines (receding into distance)
    for (let i = 0; i <= GRID_ROWS; i++) {
      // Non-linear spacing: lines bunch up near horizon
      const rawT = (i + offsetRef.current) / GRID_ROWS;
      if (rawT > 1) continue;

      // Exponential distribution for perspective
      const t = rawT * rawT;
      const y = horizonY + t * groundH;

      // Opacity fades near horizon, also fades at very bottom
      let opacity = Math.min(rawT * 3, 1) * 0.25;
      if (rawT > 0.85) {
        opacity *= 1 - (rawT - 0.85) / 0.15;
      }

      // Width of the line at this depth
      const spread = t * w * 4;
      const x1 = vpX - spread / 2;
      const x2 = vpX + spread / 2;

      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.strokeStyle = `${LINE_COLOR}${opacity})`;
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
    }

    // Draw vertical lines (converging to vanishing point)
    for (let i = 0; i <= GRID_COLS; i++) {
      const colT = i / GRID_COLS;

      // Bottom x position (spread across full width)
      const bottomSpread = w * 4;
      const bottomX = vpX - bottomSpread / 2 + colT * bottomSpread;

      // Opacity based on distance from center
      const centerDist = Math.abs(colT - 0.5) * 2;
      const opacity = (1 - centerDist * 0.5) * 0.15;

      ctx.beginPath();
      ctx.moveTo(vpX + (bottomX - vpX) * 0.01, vpY + 1);
      ctx.lineTo(bottomX, h);
      ctx.strokeStyle = `${LINE_COLOR}${opacity})`;
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
    }

    // Subtle glow at horizon
    const grad = ctx.createLinearGradient(0, vpY - 30 * dpr, 0, vpY + 20 * dpr);
    grad.addColorStop(0, "rgba(0, 240, 255, 0)");
    grad.addColorStop(0.5, "rgba(0, 240, 255, 0.04)");
    grad.addColorStop(1, "rgba(0, 240, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, vpY - 30 * dpr, w, 50 * dpr);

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

    resize();
    window.addEventListener("resize", resize);
    animRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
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

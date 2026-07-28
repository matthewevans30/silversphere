"use client";

import { useRef, useEffect, useCallback, useState } from "react";

// ── Edit these ────────────────────────────────────────────────────────────────
const DOT_OPACITY = 0.2; // 0–1 brightness of dots
const DOT_SPACING = 24; // px between dot centers (poster units)
const DOT_RADIUS = 1.6; // dot size in px (poster units)
const BG_COLOR = "#000000";

// ── Canvas size — 300dpi at 11.33"×14.67" (plenty for any standard format) ──
const W = 3400;
const H = 4400;

// ── Render ────────────────────────────────────────────────────────────────────
function render(ctx: CanvasRenderingContext2D, scale: number) {
  const s = scale;
  const w = W * s,
    h = H * s;

  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, w, h);

  const spacing = DOT_SPACING * s;
  const radius = DOT_RADIUS * s;
  const cols = Math.ceil(w / spacing) + 1;
  const rows = Math.ceil(h / spacing) + 1;

  ctx.fillStyle = `rgba(200,200,200,${DOT_OPACITY})`;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.beginPath();
      ctx.arc(col * spacing, row * spacing, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ── Component ─────────────────────────────────────────────────────────────────
type Format = "png" | "jpeg";

export default function DotGridExport() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = useState<Format>("png");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    render(ctx, 1);
  }, []);

  const download = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
    const quality = format === "jpeg" ? 0.95 : undefined;
    const dataUrl = canvas.toDataURL(mimeType, quality);
    const link = document.createElement("a");
    link.download = `silversphere-dotgrid.${format}`;
    link.href = dataUrl;
    link.click();
  }, [format]);

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col items-center justify-center gap-5 py-10">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{ width: W / 4, height: H / 4 }}
      />

      <div className="flex items-center gap-4">
        <p className="font-mono text-[11px] tracking-widest text-[#333] uppercase">
          {W}×{H}px · Edit DOT_OPACITY in file to adjust brightness
        </p>

        <span className="text-[#222]">·</span>

        {/* Format picker */}
        <div className="flex border border-[#222]">
          {(["png", "jpeg"] as Format[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`font-mono text-[11px] tracking-widest uppercase px-4 py-2 transition-colors ${
                format === f
                  ? "bg-[#222] text-white"
                  : "text-[#8a8a8a] hover:text-[#9a9a9a]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <button
          onClick={download}
          className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a] hover:text-white border border-[#222] hover:border-[#8a8a8a] px-4 py-2 transition-colors"
        >
          Export
        </button>
      </div>
    </div>
  );
}

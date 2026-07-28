"use client";

import { useRef, useEffect, useCallback, useState } from "react";

// ── Canvas dimensions — matches the poster ────────────────────────────────────
const W = 1700;
const H = 2200;

// ── Config ────────────────────────────────────────────────────────────────────
interface HalftoneCfg {
  gridSpacing: number; // px between dot centers
  dotMaxSize: number; // max dot radius as fraction of cell half-width (0–1)
  dotMinSize: number; // min dot radius as fraction of cell half-width (0–1)
  falloffExponent: number; // sharpness of size falloff toward center
  centerDeadzone: number; // fraction of ellipse where dots stay at minSize
  falloffAngle: number; // rotation of the falloff shape in degrees
  falloffShape: number; // Lp norm exponent: 2 = ellipse, 6+ = rectangle
  falloffW: number; // horizontal half-extent as fraction of canvas half-width
  falloffH: number; // vertical half-extent as fraction of canvas half-height
  colorA: string; // stop 0
  colorB: string; // stop 1/3
  colorC: string; // stop 2/3
  colorD: string; // stop 3/3
  colorAngle: number; // angle of color gradient axis in degrees
  jitter: number; // random positional noise (0 = perfect grid)
  bgColor: string;
}

const DEFAULTS: HalftoneCfg = {
  gridSpacing: 26,
  dotMaxSize: 0.44,
  dotMinSize: 0,
  falloffExponent: 0.6,
  centerDeadzone: 0.0,
  falloffAngle: 0,
  falloffShape: 7,
  falloffW: 1.67,
  falloffH: 3.19,
  colorA: "#e87040",
  colorB: "#849495",
  colorC: "#007668",
  colorD: "#00f0ff",
  colorAngle: 135,
  jitter: 0,
  bgColor: "#000000",
};

// ── Presets ───────────────────────────────────────────────────────────────────
interface Preset {
  name: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  bgColor: string;
}

const PRESETS: Preset[] = [
  {
    name: "Brand Core",
    colorA: "#00f0ff",
    colorB: "#007668",
    colorC: "#00363a",
    colorD: "#3b494b",
    bgColor: "#000000",
  },
  {
    name: "Cyan Arc",
    colorA: "#dbfcff",
    colorB: "#00f0ff",
    colorC: "#007668",
    colorD: "#00363a",
    bgColor: "#000000",
  },
  {
    name: "Silver Fade",
    colorA: "#e5e2e1",
    colorB: "#849495",
    colorC: "#3b494b",
    colorD: "#201f1f",
    bgColor: "#000000",
  },
  {
    name: "Ember → Ice",
    colorA: "#ffb4ab",
    colorB: "#849495",
    colorC: "#007668",
    colorD: "#00f0ff",
    bgColor: "#000000",
  },
  {
    name: "Warm Spectrum",
    colorA: "#ffb4ab",
    colorB: "#e5e2e1",
    colorC: "#7cd6c5",
    colorD: "#007668",
    bgColor: "#000000",
  },
  {
    name: "Deep Mineral",
    colorA: "#7cd6c5",
    colorB: "#007668",
    colorC: "#00363a",
    colorD: "#201f1f",
    bgColor: "#000000",
  },
  {
    name: "Ghost Chrome",
    colorA: "#e5e2e1",
    colorB: "#849495",
    colorC: "#00f0ff",
    colorD: "#007668",
    bgColor: "#131313",
  },
  {
    name: "Ink Glow",
    colorA: "#3b494b",
    colorB: "#007668",
    colorC: "#00f0ff",
    colorD: "#dbfcff",
    bgColor: "#000000",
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

// Simple seedable pseudo-random for stable jitter across frames
function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// ── Render ────────────────────────────────────────────────────────────────────
function render(
  ctx: CanvasRenderingContext2D,
  scale: number,
  cfg: HalftoneCfg
) {
  const w = W * scale;
  const h = H * scale;
  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);
  const spacing = cfg.gridSpacing * scale;

  ctx.fillStyle = cfg.bgColor;
  ctx.fillRect(0, 0, w, h);

  const stops = [
    hexToRgb(cfg.colorA),
    hexToRgb(cfg.colorB),
    hexToRgb(cfg.colorC ?? DEFAULTS.colorC),
    hexToRgb(cfg.colorD ?? DEFAULTS.colorD),
  ];
  const angleRad = (cfg.colorAngle * Math.PI) / 180;
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  // Max projection for this canvas + angle — ensures full range is used
  const colorNorm = cx * Math.abs(cosA) + cy * Math.abs(sinA);

  let dotIndex = 0;

  for (let row = 0, gy = spacing / 2; gy < h; gy += spacing, row++) {
    for (
      let col = 0, gx = spacing / 2;
      gx < w;
      gx += spacing, col++, dotIndex++
    ) {
      // Jitter
      let px = gx,
        py = gy;
      if (cfg.jitter > 0) {
        const rng = seededRng(row * 9999 + col);
        px += (rng() - 0.5) * spacing * cfg.jitter;
        py += (rng() - 0.5) * spacing * cfg.jitter;
      }

      const dx = px - cx;
      const dy = py - cy;

      // Rotate into falloff shape's local space
      const fRad = (cfg.falloffAngle * Math.PI) / 180;
      const fCos = Math.cos(fRad),
        fSin = Math.sin(fRad);
      const lx = dx * fCos + dy * fSin;
      const ly = -dx * fSin + dy * fCos;
      // Lp norm — exponent 2 = ellipse, high = rectangle; W/H control axes independently
      const p = cfg.falloffShape ?? DEFAULTS.falloffShape;
      const fW = (cfg.falloffW ?? DEFAULTS.falloffW) * cx;
      const fH = (cfg.falloffH ?? DEFAULTS.falloffH) * cy;
      const normalizedDist =
        (Math.abs(lx / fW) ** p + Math.abs(ly / fH) ** p) ** (1 / p);

      // Elliptical falloff — dead zone near center, grows outward
      const t = Math.max(
        0,
        (normalizedDist - cfg.centerDeadzone) / (1 - cfg.centerDeadzone)
      );
      const falloff = Math.pow(Math.min(1, t), cfg.falloffExponent);

      const cellHalf = spacing / 2;
      const maxR = cellHalf * cfg.dotMaxSize;
      const minR = cellHalf * cfg.dotMinSize;
      const dotR = minR + (maxR - minR) * falloff;

      if (dotR < 0.3 * scale) continue;

      // 4-stop color gradient — blend across stops evenly
      const proj = (dx * cosA + dy * sinA) / colorNorm; // -1 to +1
      const blend = Math.max(0, Math.min(1, (proj + 1) / 2)); // 0 to 1
      const seg = blend * 3; // 0–3 across 3 segments
      const si = Math.min(2, Math.floor(seg));
      const sf = seg - si;
      const c0 = stops[si],
        c1 = stops[si + 1];
      const r = Math.round(c0.r + (c1.r - c0.r) * sf);
      const g = Math.round(c0.g + (c1.g - c0.g) * sf);
      const b = Math.round(c0.b + (c1.b - c0.b) * sf);

      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fill();
    }
  }
}

// ── Slider component ──────────────────────────────────────────────────────────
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
      <span className="font-mono text-[11px] text-[#333] uppercase tracking-widest w-20 shrink-0">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-28 accent-[#8a8a8a]"
      />
      <span className="font-mono text-[11px] text-[#8a8a8a] w-10 text-right">
        {display ?? value}
      </span>
    </label>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
type Format = "png" | "jpeg";

export default function HalftoneBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cfgRef = useRef<HalftoneCfg>({ ...DEFAULTS });
  const animRef = useRef<number>(0);
  const [cfg, setCfg] = useState<HalftoneCfg>({ ...DEFAULTS });
  const [format, setFormat] = useState<Format>("png");

  const patch = (update: Partial<HalftoneCfg>) => {
    const next = { ...cfgRef.current, ...update };
    cfgRef.current = next;
    setCfg(next);
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    render(ctx, 1, cfgRef.current);
    animRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  const download = useCallback(() => {
    const exportScale = 2; // 3400×4400 export
    const off = document.createElement("canvas");
    off.width = W * exportScale;
    off.height = H * exportScale;
    const ctx = off.getContext("2d");
    if (!ctx) return;
    render(ctx, exportScale, cfgRef.current);
    const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
    const quality = format === "jpeg" ? 0.95 : undefined;
    const link = document.createElement("a");
    link.download = `halftone-bg.${format}`;
    link.href = off.toDataURL(mimeType, quality);
    link.click();
  }, [format]);

  return (
    <div className="min-h-screen bg-[#0e0e0e] flex flex-col items-center justify-center gap-5 py-10">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{ width: W / 2, height: H / 2 }}
      />

      {/* Presets */}
      <div className="flex flex-wrap gap-2 max-w-4xl">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            onClick={() =>
              patch({
                colorA: p.colorA,
                colorB: p.colorB,
                colorC: p.colorC,
                colorD: p.colorD,
                bgColor: p.bgColor,
              })
            }
            className="flex items-center gap-2 border border-[#1a1a1a] hover:border-[#8a8a8a] px-3 py-2 transition-colors group"
          >
            <span className="flex gap-0.5">
              {[p.colorA, p.colorB, p.colorC, p.colorD].map((c, i) => (
                <span
                  key={i}
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: c }}
                />
              ))}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#333] group-hover:text-[#9a9a9a] transition-colors">
              {p.name}
            </span>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="border border-[#1a1a1a] px-6 py-5 flex flex-wrap items-start gap-x-10 gap-y-4 max-w-4xl">
        {/* Grid */}
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-widest text-[#2a2a2a] uppercase mb-1">
            Grid
          </p>
          <Slider
            label="Spacing"
            min={6}
            max={80}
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
        </div>

        {/* Falloff */}
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-widest text-[#2a2a2a] uppercase mb-1">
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
            value={cfg.falloffAngle ?? DEFAULTS.falloffAngle}
            onChange={(v) => patch({ falloffAngle: v })}
            display={`${cfg.falloffAngle ?? DEFAULTS.falloffAngle}°`}
          />
          <Slider
            label="Shape"
            min={2}
            max={20}
            step={0.5}
            value={cfg.falloffShape ?? DEFAULTS.falloffShape}
            onChange={(v) => patch({ falloffShape: v })}
            display={(cfg.falloffShape ?? DEFAULTS.falloffShape).toFixed(1)}
          />
          <Slider
            label="Width"
            min={0.1}
            max={4}
            step={0.01}
            value={cfg.falloffW ?? DEFAULTS.falloffW}
            onChange={(v) => patch({ falloffW: v })}
            display={(cfg.falloffW ?? DEFAULTS.falloffW).toFixed(2)}
          />
          <Slider
            label="Height"
            min={0.1}
            max={4}
            step={0.01}
            value={cfg.falloffH ?? DEFAULTS.falloffH}
            onChange={(v) => patch({ falloffH: v })}
            display={(cfg.falloffH ?? DEFAULTS.falloffH).toFixed(2)}
          />
        </div>

        {/* Color */}
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-widest text-[#2a2a2a] uppercase mb-1">
            Color
          </p>
          {(["colorA", "colorB", "colorC", "colorD"] as const).map((key, i) => (
            <label key={key} className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[#333] uppercase tracking-widest w-20">
                Stop {i + 1}
              </span>
              <input
                type="color"
                value={cfg[key] ?? DEFAULTS[key]}
                onChange={(e) => patch({ [key]: e.target.value })}
                className="w-7 h-5 cursor-pointer rounded-none border-0 bg-transparent p-0"
              />
              <span className="font-mono text-[11px] text-[#8a8a8a]">
                {cfg[key] ?? DEFAULTS[key]}
              </span>
            </label>
          ))}
          <label className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[#333] uppercase tracking-widest w-20">
              BG
            </span>
            <input
              type="color"
              value={cfg.bgColor}
              onChange={(e) => patch({ bgColor: e.target.value })}
              className="w-7 h-5 cursor-pointer rounded-none border-0 bg-transparent p-0"
            />
            <span className="font-mono text-[11px] text-[#8a8a8a]">
              {cfg.bgColor}
            </span>
          </label>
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

      {/* Export */}
      <div className="flex items-center gap-4">
        <p className="font-mono text-[11px] tracking-widest text-[#333] uppercase">
          {W}×{H} · exports at {W * 2}×{H * 2}px
        </p>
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
        {format === "jpeg" && (
          <span className="font-mono text-[11px] text-[#553333] uppercase tracking-widest">
            jpeg loses alpha
          </span>
        )}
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

"use client";

import { useState } from "react";
import { useSphereConfig, defaultConfig, SphereConfig } from "@/components/SphereConfigContext";

type SliderProps = {
  label: string;
  k: keyof SphereConfig;
  min: number;
  max: number;
  step: number;
};

const CONTROLS: { group: string; items: SliderProps[] }[] = [
  {
    group: "Grid",
    items: [
      { label: "Dot Spacing", k: "dotSpacing", min: 8, max: 40, step: 1 },
      { label: "Dot Radius", k: "gridDotRadius", min: 0.5, max: 4, step: 0.5 },
      { label: "Base Opacity", k: "gridBaseOpacity", min: 0, max: 0.6, step: 0.01 },
    ],
  },
  {
    group: "Sphere",
    items: [
      { label: "Radius", k: "sphereRadius", min: 80, max: 400, step: 10 },
      { label: "Dot Radius", k: "sphereDotRadius", min: 0.5, max: 4, step: 0.5 },
      { label: "Spin Y", k: "rotationSpeedY", min: 0, max: 1, step: 0.01 },
      { label: "Spin X", k: "rotationSpeedX", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    group: "Panels",
    items: [
      { label: "Subdivision", k: "panelSubdivision", min: 0, max: 4, step: 1 },
      { label: "Edge Samples", k: "edgeSamples", min: 4, max: 40, step: 1 },
      { label: "Gap", k: "panelGap", min: 0, max: 0.45, step: 0.01 },
    ],
  },
  {
    group: "Cursor",
    items: [
      { label: "Light Radius", k: "cursorLightRadius", min: 20, max: 300, step: 10 },
      { label: "Grid Pull", k: "gridPullStrength", min: 0, max: 1, step: 0.01 },
      { label: "Warp Radius", k: "warpRadius", min: 20, max: 300, step: 10 },
      { label: "Warp Strength", k: "warpStrength", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    group: "Glow",
    items: [
      { label: "Glow Scale", k: "glowScale", min: 0.5, max: 3, step: 0.05 },
      { label: "Glow Opacity", k: "glowOpacity", min: 0, max: 0.6, step: 0.01 },
    ],
  },
];

// Approximate dot count from panel params (matches generatePanelPoints logic)
function estimateDotCount(sub: number, samples: number, gap: number): number {
  const faces = 20 * Math.pow(4, sub);
  const N = samples + 1;
  let count = 0;
  for (let i = 1; i < N; i++) {
    for (let j = 1; j < N - i; j++) {
      const u = i / N, v = j / N, w = 1 - u - v;
      if (u >= gap && v >= gap && w >= gap) count++;
    }
  }
  return faces * count;
}

export default function SphereControls() {
  const [open, setOpen] = useState(false);
  const { config, setConfig } = useSphereConfig();
  const dotCount = estimateDotCount(config.panelSubdivision, config.edgeSamples, config.panelGap);

  return (
    <div className="fixed bottom-5 left-5 z-50 font-mono text-[11px]">
      {open && (
        <div className="mb-2 w-72 bg-[#0e0e0e]/95 border border-white/10 backdrop-blur-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div>
              <span className="text-[#888] tracking-widest uppercase text-[10px]">Sphere Config</span>
              <div className="text-[#444] text-[9px] mt-0.5">{dotCount.toLocaleString()} dots</div>
            </div>
            <button
              onClick={() => setConfig(defaultConfig)}
              className="text-[#555] hover:text-[#999] transition-colors tracking-widest uppercase text-[9px]"
            >
              Reset
            </button>
          </div>

          {/* Controls */}
          <div className="max-h-[70vh] overflow-y-auto">
            {CONTROLS.map(({ group, items }) => (
              <div key={group} className="border-b border-white/5 last:border-0">
                <div className="px-4 pt-3 pb-1 text-[9px] tracking-widest uppercase text-[#444]">
                  {group}
                </div>
                <div className="px-4 pb-3 flex flex-col gap-2.5">
                  {items.map(({ label, k, min, max, step }) => (
                    <div key={k}>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#666]">{label}</span>
                        <span className="text-[#aaa] tabular-nums">{config[k]}</span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={config[k] as number}
                        onChange={(e) => setConfig({ [k]: parseFloat(e.target.value) })}
                        className="w-full h-px bg-white/10 appearance-none cursor-pointer
                          [&::-webkit-slider-thumb]:appearance-none
                          [&::-webkit-slider-thumb]:w-3
                          [&::-webkit-slider-thumb]:h-3
                          [&::-webkit-slider-thumb]:rounded-full
                          [&::-webkit-slider-thumb]:bg-white/70
                          [&::-webkit-slider-thumb]:cursor-pointer
                          [&::-webkit-slider-thumb]:hover:bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toggle tab */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="ml-auto flex items-center gap-2 px-4 py-2 bg-[#0e0e0e]/95 border border-white/10 text-[#666] hover:text-[#ccc] transition-colors tracking-widest uppercase backdrop-blur-xl"
      >
        <span className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▲</span>
        Config
      </button>
    </div>
  );
}

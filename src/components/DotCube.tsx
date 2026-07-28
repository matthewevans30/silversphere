"use client";

import { useRef, useEffect, useCallback, useMemo, useState } from "react";

// ── Defaults ─────────────────────────────────────────────────────────────────
interface CubeCfg {
  dotR: number;
  cubeSize: number;
  perspective: number;
  rotY: number;
  rotX: number;
  samples: number;
  gap: number;
  baseOpacity: number;
  light1Str: number;
  light2Str: number;
  light1Dist: number;
  light2Dist: number;
  lightRadius: number;
  warpRadius: number;
  warpStrength: number;
}

const D: CubeCfg = {
  dotR: 1,
  cubeSize: 135,
  perspective: 3.5,
  rotY: 0.12,
  rotX: 0.06,
  samples: 20,
  gap: 0,
  baseOpacity: 0.03,
  light1Str: 0.55,
  light2Str: 0.55,
  light1Dist: 1.6,
  light2Dist: 1.6,
  lightRadius: 2.2,
  warpRadius: 80,
  warpStrength: 0.15,
};

// ── Generate cube face points ────────────────────────────────────────────────
function generateCubePoints(
  samples: number,
  gap: number
): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const n = samples + 1;

  const faces: { axis: number; sign: number; u: number; v: number }[] = [
    { axis: 2, sign: 1, u: 0, v: 1 },
    { axis: 2, sign: -1, u: 0, v: 1 },
    { axis: 0, sign: 1, u: 2, v: 1 },
    { axis: 0, sign: -1, u: 2, v: 1 },
    { axis: 1, sign: 1, u: 0, v: 2 },
    { axis: 1, sign: -1, u: 0, v: 2 },
  ];

  for (const face of faces) {
    for (let i = gap; i <= n - gap; i++) {
      for (let j = gap; j <= n - gap; j++) {
        const u = (i / n) * 2 - 1;
        const v = (j / n) * 2 - 1;
        const pt: [number, number, number] = [0, 0, 0];
        pt[face.axis] = face.sign;
        pt[face.u] = u;
        pt[face.v] = v;
        pts.push(pt);
      }
    }
  }

  return pts;
}

// ── Slider ───────────────────────────────────────────────────────────────────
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

// ── Component ────────────────────────────────────────────────────────────────
export default function DotCube({
  className,
  showControls = false,
  pulse,
}: {
  className?: string;
  showControls?: boolean;
  pulse?: number | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const cfgRef = useRef<CubeCfg>({ ...D });
  const [cfg, setCfg] = useState<CubeCfg>({ ...D });
  const [open, setOpen] = useState(false);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const pulseRef = useRef<{ time: number; index: number }>({
    time: -9999,
    index: -1,
  });
  const kickRef = useRef<{ dy: number; dx: number }>({ dy: 0, dx: 0 });
  const rotOffsetRef = useRef({ y: 0, x: 0 });
  const lastKickTimeRef = useRef(-9999);

  const patch = (u: Partial<CubeCfg>) => {
    const next = { ...cfgRef.current, ...u };
    cfgRef.current = next;
    setCfg(next);
  };

  // Track pulse triggers from parent
  const prevPulse = useRef<number | null>(null);
  useEffect(() => {
    if (pulse !== null && pulse !== undefined && pulse !== prevPulse.current) {
      pulseRef.current = { time: performance.now(), index: pulse };
      // Kick in current travel direction
      const cc = cfgRef.current;
      kickRef.current = {
        dy: Math.sign(cc.rotY || 1) * 3,
        dx: Math.sign(cc.rotX || 1) * 3,
      };
    }
    prevPulse.current = pulse ?? null;
  }, [pulse]);

  const points = useMemo(
    () => generateCubePoints(cfg.samples, cfg.gap),
    [cfg.samples, cfg.gap]
  );
  const pointsRef = useRef(points);
  pointsRef.current = points;

  const inViewRef = useRef(true);
  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !inViewRef.current) {
      rafRef.current = requestAnimationFrame(draw);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafRef.current = requestAnimationFrame(draw);
      return;
    }

    const c = cfgRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = sizeRef.current.w;
    const h = sizeRef.current.h;
    if (w === 0 || h === 0) {
      rafRef.current = requestAnimationFrame(draw);
      return;
    }

    ctx.clearRect(0, 0, w, h);

    const cxC = w / 2;
    const cyC = h / 2;
    const radius = c.cubeSize * dpr;

    // Ripple effect — outward wave from center on hover change
    const pulseElapsed = time - pulseRef.current.time;
    const rippleDuration = 800;
    const rippleActive = pulseElapsed < rippleDuration;

    // Rotation kick — accumulates into persistent offset
    if (rippleActive) {
      const dt = time - lastKickTimeRef.current;
      if (dt > 0 && dt < 100) {
        // guard against first frame / big jumps
        const kt = 1 - pulseElapsed / rippleDuration;
        const eased = kt * kt;
        rotOffsetRef.current.y += kickRef.current.dy * eased * dt * 0.001;
        rotOffsetRef.current.x += kickRef.current.dx * eased * dt * 0.001;
      }
    }
    lastKickTimeRef.current = time;

    const angleY = time * 0.001 * c.rotY + rotOffsetRef.current.y;
    const cosY = Math.cos(angleY),
      sinY = Math.sin(angleY);
    const angleX = time * 0.001 * c.rotX + rotOffsetRef.current.x;
    const cosX = Math.cos(angleX),
      sinX = Math.sin(angleX);

    // Spotlights
    const spot1X = cxC - radius * c.light1Dist;
    const spot1Y = cyC - radius * c.light1Dist;
    const spot1R = radius * c.lightRadius;
    const spot2X = cxC + radius * c.light2Dist;
    const spot2Y = cyC + radius * c.light2Dist;
    const spot2R = radius * c.lightRadius;

    // Mouse
    const mx = mouseRef.current.x * dpr;
    const my = mouseRef.current.y * dpr;
    const warpR = c.warpRadius * dpr;

    const pts = pointsRef.current;
    for (const pt of pts) {
      const rx = pt[0] * cosY + pt[2] * sinY;
      const ry = pt[1];
      const rz = -pt[0] * sinY + pt[2] * cosY;
      const x1 = rx;
      const y1 = ry * cosX - rz * sinX;
      const z1 = ry * sinX + rz * cosX;

      const scale = c.perspective / (c.perspective + z1);
      let screenX = cxC + x1 * radius * scale;
      let screenY = cyC + y1 * radius * scale;
      const depth = Math.max(0, (z1 + 1) / 2);

      // Ripple — outward wave from center
      if (rippleActive) {
        const rdx = screenX - cxC,
          rdy = screenY - cyC;
        const rDist = Math.sqrt(rdx * rdx + rdy * rdy);
        const maxR = radius * 1.8;
        const waveFront = (pulseElapsed / rippleDuration) * maxR;
        const waveWidth = radius * 0.5;
        const distToWave = Math.abs(rDist - waveFront);
        if (distToWave < waveWidth) {
          const waveT = 1 - distToWave / waveWidth;
          const fade = 1 - pulseElapsed / rippleDuration;
          const push = waveT * fade * 6 * dpr;
          if (rDist > 0) {
            screenX += (rdx / rDist) * push;
            screenY += (rdy / rDist) * push;
          }
        }
      }

      // Mouse deformation — pull dots toward cursor
      const mdx = mx - screenX,
        mdy = my - screenY;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < warpR && mdist > 0) {
        const t = 1 - mdist / warpR;
        screenX += mdx * t * c.warpStrength;
        screenY += mdy * t * c.warpStrength;
      }

      let opacity = c.baseOpacity + (1 - depth) * (1 - c.baseOpacity);
      const dotSize = c.dotR * dpr * (0.4 + (1 - depth) * 0.9);

      // Spotlight 1
      const s1dx = spot1X - screenX,
        s1dy = spot1Y - screenY;
      const s1dist = Math.sqrt(s1dx * s1dx + s1dy * s1dy);
      if (s1dist < spot1R && depth > 0.1) {
        const prox = 1 - s1dist / spot1R;
        const smooth = prox * prox * (3 - 2 * prox);
        opacity += smooth * Math.min((depth - 0.1) / 0.4, 1) * c.light1Str;
      }

      // Spotlight 2
      const s2dx = spot2X - screenX,
        s2dy = spot2Y - screenY;
      const s2dist = Math.sqrt(s2dx * s2dx + s2dy * s2dy);
      if (s2dist < spot2R && depth > 0.1) {
        const prox = 1 - s2dist / spot2R;
        const smooth = prox * prox * (3 - 2 * prox);
        opacity += smooth * Math.min((depth - 0.1) / 0.4, 1) * c.light2Str;
      }

      // Cursor brightness boost
      if (mdist < warpR && mdist > 0) {
        const t = 1 - mdist / warpR;
        opacity = Math.min(1, opacity + t * 0.3);
      }

      ctx.beginPath();
      ctx.arc(screenX, screenY, Math.max(0.1, dotSize), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 200, 200, ${Math.min(1, opacity)})`;
      ctx.fill();
    }

    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      io.disconnect();
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, [draw]);

  return (
    <div className={`relative ${className ?? ""}`}>
      <canvas ref={canvasRef} className="w-full h-full" />

      {showControls && (
        <>
          <button
            onClick={() => setOpen((o) => !o)}
            className="absolute bottom-2 left-2 z-10 font-mono text-[8px] uppercase tracking-widest text-[#8a8a8a] hover:text-[#aaa] border border-[#2a2a2a] hover:border-[#8a8a8a] bg-black/60 backdrop-blur px-3 py-1.5 transition-colors cursor-pointer"
          >
            {open ? "Close" : "Cube Config"}
          </button>

          {open && (
            <div className="absolute bottom-10 left-2 z-10 bg-black/90 backdrop-blur border border-[#1a1a1a] p-4 flex flex-col gap-3 w-72 max-h-[70vh] overflow-y-auto">
              <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a]">
                Geometry
              </p>
              <Slider
                label="Size"
                min={60}
                max={300}
                step={5}
                value={cfg.cubeSize}
                onChange={(v) => patch({ cubeSize: v })}
                display={`${cfg.cubeSize}px`}
              />
              <Slider
                label="Dot Size"
                min={0.3}
                max={4}
                step={0.1}
                value={cfg.dotR}
                onChange={(v) => patch({ dotR: v })}
                display={(cfg.dotR ?? 1).toFixed(1)}
              />
              <Slider
                label="Density"
                min={4}
                max={30}
                step={1}
                value={cfg.samples}
                onChange={(v) => patch({ samples: v })}
                display={`${cfg.samples}`}
              />
              <Slider
                label="Gap"
                min={0}
                max={4}
                step={1}
                value={cfg.gap}
                onChange={(v) => patch({ gap: v })}
                display={`${cfg.gap}`}
              />
              <Slider
                label="Persp"
                min={1.5}
                max={8}
                step={0.1}
                value={cfg.perspective}
                onChange={(v) => patch({ perspective: v })}
                display={(cfg.perspective ?? 3.5).toFixed(1)}
              />

              <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a] mt-2">
                Motion
              </p>
              <Slider
                label="Spin Y"
                min={0}
                max={0.5}
                step={0.005}
                value={cfg.rotY}
                onChange={(v) => patch({ rotY: v })}
                display={(cfg.rotY ?? 0.12).toFixed(3)}
              />
              <Slider
                label="Spin X"
                min={0}
                max={0.5}
                step={0.005}
                value={cfg.rotX}
                onChange={(v) => patch({ rotX: v })}
                display={(cfg.rotX ?? 0.06).toFixed(3)}
              />

              <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a] mt-2">
                Shading
              </p>
              <Slider
                label="Base Op"
                min={0}
                max={0.5}
                step={0.01}
                value={cfg.baseOpacity}
                onChange={(v) => patch({ baseOpacity: v })}
                display={(cfg.baseOpacity ?? 0.03).toFixed(2)}
              />
              <Slider
                label="Light 1"
                min={0}
                max={2}
                step={0.01}
                value={cfg.light1Str}
                onChange={(v) => patch({ light1Str: v })}
                display={(cfg.light1Str ?? 0.55).toFixed(2)}
              />
              <Slider
                label="Light 2"
                min={0}
                max={2}
                step={0.01}
                value={cfg.light2Str}
                onChange={(v) => patch({ light2Str: v })}
                display={(cfg.light2Str ?? 0.55).toFixed(2)}
              />
              <Slider
                label="L1 Dist"
                min={0.5}
                max={3}
                step={0.1}
                value={cfg.light1Dist}
                onChange={(v) => patch({ light1Dist: v })}
                display={(cfg.light1Dist ?? 1.6).toFixed(1)}
              />
              <Slider
                label="L2 Dist"
                min={0.5}
                max={3}
                step={0.1}
                value={cfg.light2Dist}
                onChange={(v) => patch({ light2Dist: v })}
                display={(cfg.light2Dist ?? 1.6).toFixed(1)}
              />
              <Slider
                label="L Radius"
                min={1}
                max={4}
                step={0.1}
                value={cfg.lightRadius}
                onChange={(v) => patch({ lightRadius: v })}
                display={(cfg.lightRadius ?? 2.2).toFixed(1)}
              />

              <p className="font-mono text-[8px] uppercase tracking-widest text-[#2a2a2a] mt-2">
                Interaction
              </p>
              <Slider
                label="Warp R"
                min={40}
                max={300}
                step={10}
                value={cfg.warpRadius}
                onChange={(v) => patch({ warpRadius: v })}
                display={`${cfg.warpRadius}px`}
              />
              <Slider
                label="Warp Str"
                min={0}
                max={0.6}
                step={0.01}
                value={cfg.warpStrength}
                onChange={(v) => patch({ warpStrength: v })}
                display={(cfg.warpStrength ?? 0.25).toFixed(2)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

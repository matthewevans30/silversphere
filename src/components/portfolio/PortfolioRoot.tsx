"use client";

import { useEffect, useRef, useState } from "react";
import GridDots from "./GridDots";

/**
 * Root of /portfolio: sets the look (see portfolio.css), draws the dot grid
 * and runs the two cursor-driven effects (tilt and magnet).
 *
 * `data-fx` lists the optional effects that are on; remove a name to turn
 * that effect off everywhere.
 */
const FX = "reveal words shapes marquee numbers tilt magnet beam progress links";

export default function PortfolioRoot({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  // One listener for the whole page, mouse only, off under reduced motion.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tilted: HTMLElement | null = null;
    let pulled: HTMLElement | null = null;

    const release = () => {
      tilted?.style.removeProperty("--rx");
      tilted?.style.removeProperty("--ry");
      if (pulled) pulled.style.translate = "";
      tilted = pulled = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      const tilt = e.target.closest<HTMLElement>(".pf-tilt");
      const magnet = e.target.closest<HTMLElement>(".pf-magnet");
      if (tilted !== tilt || pulled !== magnet) release();
      if (tilt) {
        // Lean toward the cursor, at most 5 degrees each way.
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        tilt.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
        tilted = tilt;
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.32;
        magnet.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        pulled = magnet;
      }
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", release);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", release);
      release();
    };
  }, []);

  return (
    <div ref={rootRef} className={`pf-root ${className}`} data-fx={FX}>
      <GridDots />
      {children}
    </div>
  );
}

/** A number that runs up from zero when the page loads. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const DURATION = 1400;
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min((now - start) / DURATION, 1);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className={className} aria-label={String(value)}>
      {shown}
    </span>
  );
}

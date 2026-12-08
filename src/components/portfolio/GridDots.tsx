"use client";

import { useEffect, useRef } from "react";

/**
 * The dot grid behind /portfolio. Dots near the cursor light up with a
 * circular fall-off and lean slightly toward it, the same behaviour as the
 * home page's DotGrid, without the sphere. The light takes the colour of
 * whatever is under the cursor (the CSS variable --pop: the accent, or the
 * section's pastel), fading from one colour to the next.
 *
 * One fixed canvas the size of the viewport; the dots are offset by the
 * scroll position so they move with the page. It only redraws while the
 * cursor or the page is moving.
 */
const SPACING = 32; // px between dots
const RADIUS = 190; // px reach of the cursor light
const PULL = 0.14; // how far a dot leans toward the cursor (0 = none)
const BASE_ALPHA = 0.11;
const PEAK = 0.45; // extra brightness at the cursor
const BASE_RGB = [242, 242, 242];

/** The --pop colour in effect on an element, or null if it isn't a plain hex. */
function popColor(el: Element): number[] | null {
  const v = getComputedStyle(el).getPropertyValue("--pop").trim();
  if (!/^#[0-9a-f]{6}$/i.test(v)) return null;
  const n = parseInt(v.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function GridDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: -9999, y: -9999 }; // where the cursor is
    const light = { x: -9999, y: -9999 }; // where the light is (eases toward it)
    let goal = BASE_RGB; // colour the light is heading for
    let host: Element | null = null; // element that colour came from
    const color = [...goal]; // colour of the light right now
    let frame = 0;
    let w = 0;
    let h = 0;

    const draw = () => {
      frame = 0;
      // Ease the light toward the cursor so it trails a little.
      const away = target.x < -999;
      if (away || light.x < -999 || still) {
        light.x = target.x;
        light.y = target.y;
      } else {
        light.x += (target.x - light.x) * 0.22;
        light.y += (target.y - light.y) * 0.22;
      }

      // Fade the light's colour toward the section it is over.
      let fading = false;
      for (let i = 0; i < 3; i++) {
        const gap = goal[i] - color[i];
        if (still || Math.abs(gap) < 1) color[i] = goal[i];
        else {
          color[i] += gap * 0.12;
          fading = true;
        }
      }

      ctx.clearRect(0, 0, w, h);
      const offY = -(window.scrollY % SPACING);
      const [ar, ag, ab] = color;
      const [br, bg, bb] = BASE_RGB;

      for (let y = offY; y < h + SPACING; y += SPACING) {
        for (let x = SPACING / 2; x < w + SPACING; x += SPACING) {
          const dx = light.x - x;
          const dy = light.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist >= RADIUS) {
            ctx.fillStyle = `rgba(${br},${bg},${bb},${BASE_ALPHA})`;
            ctx.fillRect(x - 1, y - 1, 2, 2);
            continue;
          }
          // Smooth circular fall-off: 1 at the cursor, 0 at the edge.
          const t = 1 - dist / RADIUS;
          const k = t * t * (3 - 2 * t);
          const pull = still ? 0 : k * PULL;
          const r = Math.round(br + (ar - br) * k);
          const g = Math.round(bg + (ag - bg) * k);
          const b = Math.round(bb + (ab - bb) * k);
          // Same size as every other dot; only brightness and position change.
          ctx.fillStyle = `rgba(${r},${g},${b},${BASE_ALPHA + k * PEAK})`;
          ctx.fillRect(x + dx * pull - 1, y + dy * pull - 1, 2, 2);
        }
      }

      // Keep animating until the light has caught up with the cursor.
      const moving = Math.abs(target.x - light.x) + Math.abs(target.y - light.y) > 0.5;
      if (!away && (moving || fading)) {
        frame = requestAnimationFrame(draw);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      const over = e.target instanceof Element ? e.target.closest("[data-cat], .pf-root") : null;
      if (over && over !== host) {
        host = over;
        goal = popColor(over) ?? BASE_RGB;
      }
      schedule();
    };
    const onLeave = () => {
      target.x = -9999;
      target.y = -9999;
      schedule();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}

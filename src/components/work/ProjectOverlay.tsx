"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/data/work";
import { Hero } from "./OverlayHeroes";
import { Body } from "./OverlayBodies";

const subscribeNoop = () => () => {};

/**
 * The case study, as a scrollable layer over the work index — there is no
 * separate case-study route.
 */
export default function ProjectOverlay({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [closing, setClosing] = useState(false);
  // Portals need the DOM, so render nothing until hydration. useSyncExternalStore
  // gives the server/client split without a setState-in-effect.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  // Stay mounted through the exit animation, then hand back to the parent.
  const dismiss = useCallback(() => {
    setClosing(true);
    window.setTimeout(onClose, 260);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismiss]);

  if (!mounted) return null;

  // Portalled to <body>: the work grid sits inside a z-10 stacking context, so
  // any z-index set in here would still be trapped beneath the fixed navbar.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} — case study`}
      className={`fixed inset-0 z-[200] overflow-y-auto ${
        closing ? "modal-out" : "modal-in"
      }`}
      style={{ background: "#0b0b0b" }}
    >
      {/* Sticky bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 md:px-10 h-16 bg-[#0b0b0b]/95 backdrop-blur-xl border-b border-white/[0.07]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-headline font-bold tracking-tight text-[#c8c8c8] truncate">
            {project.name}
          </span>
          <span className="hidden sm:inline font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a] border border-white/[0.1] px-2 py-0.5 shrink-0">
            {project.statusLabel}
          </span>
        </div>

        <div className="flex items-center gap-5">
          <button
            onClick={dismiss}
            aria-label="Close"
            className="shrink-0 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#9a9a9a] hover:text-white transition-colors border border-white/15 hover:border-white/40 px-3 h-9"
          >
            Close <span aria-hidden>✕</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-5 md:px-10 pb-24">
        <Hero project={project} />
        <Body project={project} />

        {/* Foot */}
        <div className="mt-20 pt-10 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-5">
          <p className="text-[#909090] font-light text-sm">
            Want something like this?
          </p>
          <div className="flex items-center gap-5">
            <button
              onClick={dismiss}
              className="hero-btn-secondary text-sm font-light text-[#909090]"
            >
              Back to work
            </button>
            <a
              href="/contact"
              className="hero-btn-primary inline-flex items-center gap-2 rounded-full bg-white text-black text-sm font-medium px-6 py-2.5 active:scale-95"
            >
              Let&rsquo;s talk <span aria-hidden>→</span>
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

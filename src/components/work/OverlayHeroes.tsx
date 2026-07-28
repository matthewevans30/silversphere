"use client";

import Image from "next/image";
import type { Project } from "@/data/work";

/**
 * Compact hero — deliberately no cover image. The screenshots start one scroll
 * down instead of a full screen being spent on a header.
 */
export function Hero({ project }: { project: Project }) {
  return (
    <div className="pt-10 pb-10 border-b border-white/[0.07]">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-7">
        <div className="max-w-5xl">
          {project.logo && (
            <Image
              src={project.logo}
              alt={project.name}
              style={{ height: `${36 * (project.logoScale ?? 1)}px` }}
              className="w-auto object-contain opacity-85 mb-5"
            />
          )}

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
              {project.kicker}
            </span>
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#909090] border border-white/[0.1] px-2 py-0.5">
              {project.statusLabel}
            </span>
          </div>

          <h2 className="font-headline font-black tracking-tighter uppercase metal-text text-3xl md:text-5xl mb-4">
            {project.name}
          </h2>
          <p className="text-[#9a9a9a] font-light leading-relaxed">
            {project.tagline}
          </p>
        </div>

        <div className="flex flex-col items-start gap-5 shrink-0">
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn-primary inline-flex items-center gap-2 rounded-full bg-white text-black text-sm font-medium px-6 py-2.5 active:scale-95"
            >
              Visit {project.urlLabel} <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

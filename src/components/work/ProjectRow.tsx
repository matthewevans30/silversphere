"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import type { Project } from "@/data/work";
import BrowserFrame from "./BrowserFrame";

const ACCENT = "#1a6878";

/**
 * Alternating full-bleed cards: odd rows run off the left edge of the viewport,
 * even rows off the right, each about two-thirds of the screen wide. The accent
 * rail sits on whichever edge the card is anchored to.
 */
export default function ProjectRow({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const fromRight = index % 2 === 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${visible ? "animate-fade-up" : "opacity-0"} relative group w-full lg:w-[95%] ${
        fromRight ? "lg:ml-auto" : "lg:mr-auto"
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        aria-label={`Expand ${project.name}`}
        className={`block relative border border-white/[0.08] bg-[#1a1a1a] transition-all duration-500 hover:border-white/[0.16] hover:bg-[#202020] cursor-pointer overflow-hidden ${
          fromRight ? "lg:rounded-l-2xl lg:border-r-0" : "lg:rounded-r-2xl lg:border-l-0"
        }`}
        style={{ boxShadow: "0 8px 60px rgba(0,0,0,0.7)" }}
      >
        {/* Accent rail — dim at rest, sweeping top-to-bottom on hover */}
        <div
          className={`absolute top-0 w-1 h-full z-20 ${
            fromRight ? "right-0" : "left-0"
          }`}
          style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
        />
        <div
          className={`absolute top-0 w-1 h-0 group-hover:h-full z-20 transition-all duration-700 ease-out ${
            fromRight ? "right-0" : "left-0"
          }`}
          style={{
            backgroundColor: ACCENT,
            boxShadow: `0 0 18px ${ACCENT}`,
          }}
        />

        <div
          // Left-anchored cards run off the viewport edge, so the copy is padded
          // in by 5vw+3rem — the reverse card below sits at 5vw and insets its
          // image a further 3rem, so this lands the two edges on the same line.
          className={`grid md:grid-cols-2 gap-10 md:gap-16 items-center p-6 md:py-12 ${
            fromRight
              ? "md:pl-12 md:pr-[max(calc(5vw+3rem),6rem)]"
              : "md:pr-12 md:pl-[max(calc(5vw+3rem),6rem)]"
          }`}
        >
          {/* Text */}
          <div className={fromRight ? "md:order-2" : "md:order-1"}>
            {project.logo ? (
              <Image
                src={project.logo}
                alt={project.name}
                style={{ height: `${32 * (project.logoScale ?? 1)}px` }}
                className="w-auto object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-500 mb-5"
              />
            ) : (
              <div className="mb-5 font-headline font-bold text-lg text-[#8a8a8a] group-hover:text-[#c8c8c8] transition-colors duration-500">
                {project.name}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
                {project.kicker}
              </span>
              <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a] border border-white/[0.08] px-2 py-0.5">
                {project.statusLabel}
              </span>
            </div>

            <h3 className="font-headline font-black tracking-tighter uppercase metal-text text-2xl md:text-4xl mb-4">
              {project.name}
            </h3>

            <p className="text-[#8a8a8a] font-light text-sm md:text-[15px] leading-relaxed mb-4">
              {project.tagline}
            </p>

            <p className="text-[#909090] font-light text-sm leading-relaxed mb-6 hidden md:block">
              {project.summary}
            </p>

            <div className="flex flex-wrap gap-2 mb-7">
              {project.stack.slice(0, 6).map((s) => (
                <span
                  key={s}
                  className="font-mono text-[11px] uppercase tracking-wider text-[#909090] border border-white/[0.07] px-2.5 py-1 transition-colors duration-500 group-hover:border-white/[0.12]"
                >
                  {s}
                </span>
              ))}
              {project.stack.length > 6 && (
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#8a8a8a] px-1 py-1">
                  +{project.stack.length - 6}
                </span>
              )}
            </div>

            <span className="inline-flex items-center gap-2 text-sm font-light transition-colors duration-300 text-[#8a8a8a] group-hover:text-[#7cd6c5]">
              Expand
              <span
                aria-hidden
                className="inline-block transition-transform duration-300 group-hover:scale-110"
              >
                ⤢
              </span>
            </span>
          </div>

          {/* Cover */}
          <div className={fromRight ? "md:order-1" : "md:order-2"}>
            <div className="transition-transform duration-700 ease-out group-hover:scale-[1.02]">
              <BrowserFrame
                shot={project.cover}
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

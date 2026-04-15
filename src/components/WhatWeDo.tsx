"use client";

import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";

const DotCube = dynamic(() => import("@/components/DotCube"), { ssr: false });
const HalftoneBg = dynamic(() => import("@/components/HalftoneBg"), { ssr: false });


const services = [
  {
    title: "AI Automations",
    body: "If you're doing the same thing twice, you probably shouldn't be. We find where your time is going and build workflows that handle it — so your team can focus on the work that actually needs a human.",
    link: "/contact",
  },
  {
    title: "Custom Web Development",
    body: "Clean, fast websites and web apps built around your business — not a template someone else already used. If what you have isn't working, we'll build something that does.",
    link: "/contact",
  },
  {
    title: "Deep Tech & Complex Integrations",
    body: "APIs, data pipelines, systems that don't talk to each other — the harder technical problems most agencies pass on. We get into it.",
    link: "/contact",
  },
];

export default function WhatWeDo() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id="what-we-do" className="relative z-10 bg-surface px-6 md:px-12 py-24 overflow-hidden">
      {/* Colored halftone background — flipped so cyan is on left */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <HalftoneBg
          colorA="#3b494b"
          colorB="#00363a"
          colorC="#007668"
          colorD="#00f0ff"
          colorAngle={135}
          opacity={0.25}
          dotMax={0.25}
        />
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header — full width, own row */}
        <div className="mb-16 text-center">
          <span
            className={`${visible ? "animate-fade-up" : "opacity-0"} block font-mono text-[10px] tracking-widest uppercase text-[#444]`}
          >
            Services
          </span>
          <h2
            className={`${visible ? "animate-fade-up" : "opacity-0"} font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-6`}
            style={{ animationDelay: visible ? "0.1s" : undefined }}
          >
            Intelligent tools for your business
          </h2>
          <p
            className={`${visible ? "animate-fade-up" : "opacity-0"} text-[#909090] font-light max-w-2xl leading-relaxed mx-auto`}
            style={{ animationDelay: visible ? "0.2s" : undefined }}
          >
            We work with small businesses and growing teams — bringing
            best-in-class AI and automation to the people who need it most,
            without the enterprise price tag or the overhead.
          </p>
        </div>

        {/* Two-column: graphic left, service list right */}
        <div className="grid md:grid-cols-2 gap-16 items-start">
          {/* Left — graphic placeholder */}
          <div
            className={`${visible ? "animate-fade-up" : "opacity-0"} hidden md:block`}
            style={{ animationDelay: visible ? "0.3s" : undefined }}
          >
              <DotCube className="w-full h-[600px]" showControls pulse={hovered} />
          </div>

          {/* Right — service list, all expanded, accent bar on right */}
          <div
            className={`${visible ? "animate-fade-up" : "opacity-0"} flex flex-col`}
            style={{ animationDelay: visible ? "0.35s" : undefined }}
          >
            {services.map((s, i) => {
              const isHovered = hovered === i;
              const accent = "#007668";
              return (
                <div
                  key={s.title}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-default border-t border-white/5 transition-all duration-300"
                  style={{
                    backgroundColor: isHovered ? "rgba(40,40,40,0.85)" : "transparent",
                  }}
                >
                  <div className="flex gap-4 py-6 px-5">
                    <div className="flex-1">
                      <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-2">
                        {s.title}
                      </h3>
                      <p className="text-[#777] text-sm font-light leading-relaxed">
                        {s.body}
                      </p>
                      <a
                        href={s.link}
                        className="inline-flex items-center gap-1 mt-3 text-sm font-light transition-colors"
                        style={{ color: isHovered ? accent : "#666" }}
                      >
                        Learn more <span aria-hidden>→</span>
                      </a>
                    </div>
                    {/* Accent bar — right side */}
                    <div
                      className="w-0.5 self-stretch shrink-0 transition-colors duration-300"
                      style={{ backgroundColor: isHovered ? accent : "transparent" }}
                    />
                  </div>
                </div>
              );
            })}
            {/* Bottom border */}
            <div className="border-t border-white/5" />
          </div>
        </div>
      </div>
    </section>
  );
}

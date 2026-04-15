"use client";

import { useRef, useState, useEffect } from "react";

const services = [
  {
    title: "AI Automations",
    body: "If you're doing the same thing twice, you probably shouldn't be. We find where your time is going and build workflows that handle it — so your team can focus on the work that actually needs a human.",
  },
  {
    title: "Custom Web Development",
    body: "Clean, fast websites and web apps built around your business — not a template someone else already used. If what you have isn't working, we'll build something that does.",
  },
  {
    title: "Deep Tech & Complex Integrations",
    body: "APIs, data pipelines, systems that don't talk to each other — the harder technical problems most agencies pass on. We get into it.",
  },
];

export default function WhatWeDo() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="what-we-do"
      className="relative z-10 px-6 md:px-12 py-24"
    >
      {/* Gradient overlay: transparent at top (dots show through) → solid surface */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, transparent 0%, #131313 30%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
          What We Do
        </span>

        <h2
          className={`${visible ? "animate-fade-up" : "opacity-0"} font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-6`}
        >
          We&rsquo;re focused on outcomes. Not tools.
        </h2>

        <p
          className={`${visible ? "animate-fade-up" : "opacity-0"} text-[#909090] font-light max-w-2xl mb-16 leading-relaxed`}
          style={{ animationDelay: visible ? "0.15s" : undefined }}
        >
          We work with small businesses and growing teams — bringing
          best-in-class AI and automation to the people who need it most,
          without the enterprise price tag or the overhead.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <div
              key={s.title}
              className={`${visible ? "animate-fade-up" : "opacity-0"} bg-surface-container border border-white/5 p-8 hover:border-white/10 transition-colors`}
              style={{ animationDelay: visible ? `${0.25 + i * 0.12}s` : undefined }}
            >
              <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-3">
                {s.title}
              </h3>
              <p className="text-[#777] text-sm font-light leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
        </div>

        <div
          className={`${visible ? "animate-fade-up" : "opacity-0"} mt-10`}
          style={{ animationDelay: visible ? "0.7s" : undefined }}
        >
          <a
            href="#services"
            className="hero-btn-secondary text-sm text-[#666] flex items-center gap-2 w-fit"
          >
            See the full breakdown <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

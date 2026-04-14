"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const DotGridColor = dynamic(() => import("@/components/DotGridColor"), {
  ssr: false,
});

export default function Hero() {
  const [textReady, setTextReady] = useState(false);

  const textClass = textReady ? "animate-fade-up" : "opacity-0";

  return (
    <section className="relative min-h-screen flex items-center px-6 md:px-12 overflow-hidden bg-black">
      {/* Colored halftone + sphere */}
      <div className="absolute inset-0 z-2">
        <DotGridColor onSweepComplete={() => setTextReady(true)} />
      </div>

      {/* Gradient veil behind text to lift it off the dot pattern */}
      <div
        className="absolute inset-0 z-3 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 55% 70% at 22% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 55%, transparent 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div
          className={`${textClass} flex items-center gap-3 mb-6`}
          style={{ animationDelay: textReady ? "0.15s" : undefined }}
        >
          <span className="w-12 h-px bg-[#787878]" />
          <span className="font-mono text-[10px] tracking-widest metal-text uppercase">
            Intelligent Automation Systems
          </span>
        </div>

        <h1
          className={`${textClass} text-5xl md:text-7xl font-black font-headline metal-text leading-[0.9] tracking-tighter uppercase mb-8 max-w-4xl`}
          style={{
            animationDelay: textReady ? "0.35s" : undefined,
            filter: [
              "drop-shadow(-1px 1px 0 #404040)",
              "drop-shadow(-2px 2px 0 #383838)",
            ].join(" "),
          }}
        >
          The intelligence behind your digital presence.
        </h1>

        <p
          className={`${textClass} text-[#909090] text-base max-w-xl font-light leading-relaxed mb-10`}
          style={{ animationDelay: textReady ? "0.6s" : undefined }}
        >
          Custom AI systems built around your operations — automating workflows,
          eliminating manual overhead, and scaling with your business.
        </p>

        <div
          className={`${textClass} flex items-center gap-5`}
          style={{ animationDelay: textReady ? "0.8s" : undefined }}
        >
          <a
            href="#solutions"
            className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-7 py-2.5 active:scale-95"
          >
            Our Solutions
          </a>
          <a
            href="#contact"
            className="hero-btn-secondary text-sm text-[#888] flex items-center gap-2"
          >
            Get in Touch <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

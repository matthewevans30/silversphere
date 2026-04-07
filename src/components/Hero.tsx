"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
// import bgHero from "@/assets/bg-hero-1.webp";
import bgLight from "@/assets/bg-light.webp";
import { useLightEffect } from "@/components/LightContext";

const DotGrid = dynamic(() => import("@/components/DotGrid"), { ssr: false });
// const TerrainGrid = dynamic(() => import("@/components/TerrainGrid"), { ssr: false });

export default function Hero() {
  const { lightActive } = useLightEffect();

  return (
    <section className="relative min-h-screen flex items-center px-6 md:px-12 overflow-hidden bg-black">
      {/* Background image — disabled for now
      <Image
        src={bgHero}
        alt=""
        fill
        priority
        className="object-cover pointer-events-none"
        style={{ zIndex: 0 }}
      />
      */}

      {/* Light overlay — visible on Consultation hover */}
      <Image
        src={bgLight}
        alt=""
        fill
        className={`object-cover pointer-events-none transition-opacity duration-500 ${
          lightActive ? "opacity-100" : "opacity-0"
        }`}
        style={{
          zIndex: 1,
          maskImage: "linear-gradient(to top, transparent 15%, black 25%)",
          WebkitMaskImage:
            "linear-gradient(to top, transparent 15%, black 25%)",
        }}
      />

      {/* Terrain grid — disabled for now
      <div className="absolute inset-0 z-2">
        <TerrainGrid />
      </div>
      */}

      <div className="absolute inset-0 z-2">
        <DotGrid />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-12 h-px bg-[#787878]" />
          <span className="font-mono text-[10px] tracking-widest metal-text uppercase">
            Intelligent Automation Systems
          </span>
        </div>
        <h1
          className="text-5xl md:text-7xl font-black font-headline metal-text leading-[0.9] tracking-tighter uppercase mb-8 max-w-4xl"
          style={{
            filter: [
              "drop-shadow(-1px 1px 0 #404040)",
              "drop-shadow(-2px 2px 0 #383838)",
            ].join(" "),
          }}
        >
          The intelligence behind your digital presence.
        </h1>
        <p className="text-[#909090] text-base max-w-xl font-light leading-relaxed mb-10">
          Custom AI systems built around your operations — automating workflows,
          eliminating manual overhead, and scaling with your business.
        </p>
        <div className="flex items-center gap-5">
          <a
            href="#solutions"
            className="rounded-full bg-white text-black text-sm font-medium px-7 py-2.5 hover:bg-[#e8e8e8] active:scale-95 transition-all duration-200"
          >
            Our Solutions
          </a>
          <a
            href="#contact"
            className="text-sm text-[#888] hover:text-white transition-colors duration-200 flex items-center gap-2"
          >
            Get in Touch <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

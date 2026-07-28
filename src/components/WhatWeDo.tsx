"use client";

import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import heroBg from "@/assets/bg-custom.jpg";

const DotCube = dynamic(() => import("@/components/DotCube"), { ssr: false });

const services = [
  {
    title: "Custom Web Development",
    body: "Custom websites and web apps built around your business. We discover exactly what you need, design it around your brand, and build it to look right and load fast. If what you have isn't working, we'll build something that does — and if it mostly works, we'll keep it running.",
    link: "/contact",
  },
  {
    title: "AI Automations & Workflows",
    body: "If you're doing the same thing twice, you most likely don't have to. We find where your time is going and build workflows that handle it, so your team can focus on the work that actually needs a human.",
    link: "/contact",
  },
  {
    title: "On-site Workshops & Training",
    body: "We come to your team and show you how to actually use these tools. Hands-on sessions built around your real workflows so your people leave knowing what to use, when, and how.",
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

  const accent = "#1a6878";

  return (
    <section
      ref={ref}
      id="what-we-do"
      className="relative z-10 bg-surface px-6 md:px-12 py-24 overflow-hidden"
    >
      <Image
        src={heroBg}
        alt=""
        fill
        className="object-cover opacity-10 pointer-events-none z-0"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header — centered */}
        <div className="mb-16 text-center">
          <span
            className={`${
              visible ? "animate-fade-up" : "opacity-0"
            } block font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]`}
          >
            Our Services
          </span>
          <h2
            className={`${
              visible ? "animate-fade-up" : "opacity-0"
            } font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-6`}
            style={{ animationDelay: visible ? "0.1s" : undefined }}
          >
            Intelligent tools for your business
          </h2>
          <p
            className={`${
              visible ? "animate-fade-up" : "opacity-0"
            } text-[#909090] font-light max-w-2xl leading-relaxed mx-auto`}
            style={{ animationDelay: visible ? "0.2s" : undefined }}
          >
            We work with small businesses and growing teams, bringing
            best-in-class AI and automation to the people who need it most.
          </p>
        </div>

        {/* Two-column: cube left, service list right */}
        <div className="grid md:grid-cols-2 gap-16 items-start">
          {/* Left — DotCube */}
          <div
            className={`${
              visible ? "animate-fade-up" : "opacity-0"
            } hidden md:block`}
            style={{ animationDelay: visible ? "0.3s" : undefined }}
          >
            <DotCube className="w-full h-[600px]" pulse={hovered} />
          </div>

          {/* Right — unified service block */}
          <div
            className={`${
              visible ? "animate-fade-up" : "opacity-0"
            } relative self-center`}
            style={{ animationDelay: visible ? "0.35s" : undefined }}
          >
            {/* Shared container */}
            <div className="relative bg-surface-container border border-white/5 overflow-hidden">
              {/* Continuous accent bar on right edge */}
              <div className="absolute top-0 right-0 w-0.5 h-full bg-white/5" />

              {/* Sliding highlight on the accent bar */}
              <div
                className="absolute right-0 w-0.5 transition-all duration-400 ease-out"
                style={{
                  top: hovered !== null ? `${(hovered / 3) * 100}%` : "0%",
                  height: "33.333%",
                  backgroundColor: hovered !== null ? accent : "transparent",
                  opacity: hovered !== null ? 1 : 0,
                }}
              />

              {services.map((s, i) => {
                const isHovered = hovered === i;
                const isLast = i === services.length - 1;
                return (
                  <div
                    key={s.title}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={(e) => {
                      if (e.currentTarget.contains(e.relatedTarget as Node))
                        return;
                      setHovered(null);
                    }}
                    className={`cursor-default transition-colors duration-300 ${
                      !isLast ? "border-b border-white/5" : ""
                    }`}
                    style={{
                      backgroundColor: isHovered
                        ? "rgba(42,42,42,0.9)"
                        : "transparent",
                    }}
                  >
                    <div className="py-6 px-6">
                      <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-2">
                        {s.title}
                      </h3>
                      <p className="text-[#909090] text-sm font-light leading-relaxed">
                        {s.body}
                      </p>
                      <a
                        href={s.link}
                        className="inline-flex items-center gap-1 mt-3 text-sm font-light transition-colors"
                        style={{ color: isHovered ? "#7cd6c5" : "#8a8a8a" }}
                      >
                        Learn more <span aria-hidden>→</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

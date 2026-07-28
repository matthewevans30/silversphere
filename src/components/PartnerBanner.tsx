"use client";

import { useRef, useState, useEffect } from "react";

import contemplayLogo from "@/assets/partners/ContemplayLogo.webp";
import courseSwapLogo from "@/assets/partners/CourseSwapLogo.png";
import tnrLogo from "@/assets/partners/TNRLogo.png";
import dibellaLogo from "@/assets/partners/DibellaLogo.webp";
import erhLogo from "@/assets/partners/erhLogo.png";

const partners = [
  { name: "ContemPlay", logo: contemplayLogo },
  { name: "CourseSwap", logo: courseSwapLogo },
  { name: "TruNorth Realty Group", logo: tnrLogo },
  { name: "DiBella Baking", logo: dibellaLogo },
  { name: "Elk Ridge Homes", logo: erhLogo },
];

export default function PartnerBanner() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative z-10 pt-8 pb-24 md:pt-12 md:pb-24"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <p
          className={`text-center text-[13px] tracking-widest text-[#808080] uppercase mb-10 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          Trusted by companies across Texas and beyond
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8 md:gap-x-16">
          {partners.map((partner, i) => (
            <div
              key={partner.name}
              className="relative h-8 md:h-10 w-auto transition-all duration-500 group"
              style={{
                filter: visible ? "opacity(0.75)" : "opacity(0)",
                transitionDelay: visible ? `${i * 150}ms` : "0ms",
              }}
              onTransitionEnd={(e) => {
                e.currentTarget.style.transitionDelay = "0ms";
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.filter = "opacity(1)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.filter = "opacity(0.55)")
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  typeof partner.logo === "string"
                    ? partner.logo
                    : partner.logo.src
                }
                alt={partner.name}
                className="h-full w-auto object-contain"
              />
            </div>
          ))}
        </div>

        {/* CTA into the work page */}
        <div
          className={`flex justify-center mt-12 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
          style={{ transitionDelay: visible ? "750ms" : "0ms" }}
        >
          <a
            href="/work"
            className="nav-cta font-headline uppercase tracking-[0.2em] text-xs px-7 py-3 rounded-full font-bold transition-all duration-200 active:scale-95 inline-flex items-center gap-2"
          >
            See our work <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

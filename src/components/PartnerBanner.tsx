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
      className="relative z-10 py-16 md:py-20 bg-black border-t border-white/[0.06]"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <p
          className={`text-center text-[13px] tracking-widest text-[#585858] uppercase mb-10 transition-all duration-700 ${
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
                filter: visible
                  ? "brightness(0) invert(1) opacity(0.45)"
                  : "brightness(0) invert(1) opacity(0)",
                transitionDelay: visible ? `${i * 150}ms` : "0ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.filter = "brightness(0) invert(1) opacity(0.9)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.filter =
                  "brightness(0) invert(1) opacity(0.45)")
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
      </div>
    </section>
  );
}

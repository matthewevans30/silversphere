"use client";

import { useState } from "react";
import { useLightEffect } from "@/components/LightContext";

const navLinks = [
  { label: "Solutions", href: "#solutions", active: true },
  { label: "Frameworks", href: "#frameworks" },
  { label: "AI Agents", href: "#ai-agents" },
  { label: "Archive", href: "#archive" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { setLightActive } = useLightEffect();

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#131313]/60 backdrop-blur-xl border-b border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
      <div className="flex justify-between items-center px-8 h-20 max-w-screen-2xl mx-auto">
        {/* Chrome gradient logo */}
        <div className="font-headline font-bold tracking-tighter text-xl bg-clip-text text-transparent bg-linear-to-b from-[#F8F8F8] to-outline">
          SILVER SPHERE
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex gap-12 font-headline uppercase tracking-[0.2em] text-sm">
          {navLinks.map((link) => (
            <a
              key={link.href}
              className={
                link.active
                  ? "text-primary-container border-b border-primary-container pb-1"
                  : "text-outline hover:text-[#F8F8F8] transition-colors"
              }
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-6">
          {/* CTA button */}
          <button
            onMouseEnter={() => setLightActive(true)}
            onMouseLeave={() => setLightActive(false)}
            className="hidden md:block font-headline uppercase tracking-[0.2em] text-xs px-6 py-2 bg-linear-to-b from-[#F8F8F8] to-outline text-on-primary font-bold hover:opacity-90 active:scale-95 duration-200"
          >
            Consultation
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex flex-col gap-1.5 p-2"
            aria-label="Toggle menu"
          >
            <span
              className={`block h-px w-6 bg-primary transition-all duration-200 ${
                mobileOpen ? "rotate-45 translate-y-[3.5px]" : ""
              }`}
            />
            <span
              className={`block h-px w-6 bg-primary transition-all duration-200 ${
                mobileOpen ? "-rotate-45 -translate-y-[3.5px]" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#131313]/95 backdrop-blur-xl border-t border-white/5">
          <div className="px-8 py-6 flex flex-col gap-5 font-headline uppercase tracking-[0.2em] text-sm">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={
                  link.active
                    ? "text-primary-container"
                    : "text-outline hover:text-[#F8F8F8] transition-colors"
                }
              >
                {link.label}
              </a>
            ))}
            <button className="font-headline uppercase tracking-[0.2em] text-xs px-6 py-2 bg-linear-to-b from-[#F8F8F8] to-outline text-on-primary font-bold w-fit mt-2">
              Consultation
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import logo from "@/assets/silversphereLogo.webp";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "What We Do", href: "/#what-we-do" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Events", href: "/events" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="animate-fade-down fixed top-0 w-full z-50 bg-[#131313]/60 backdrop-blur-xl border-b border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
      <div className="relative flex justify-between items-center px-8 h-20 max-w-screen-2xl mx-auto">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2">
          <Image src={logo} alt="Silver Sphere" width={44} height={44} className="opacity-90" />
          <span className="font-headline font-bold tracking-tighter text-xl text-[#F8F8F8]">
            SILVER SPHERE
          </span>
        </a>

        {/* Desktop nav */}
        {/* Absolutely centred: the logo block is wider than the CTA, so
            centring in the flex gap lands ~17px right of true centre. */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 gap-8 lg:gap-12 font-headline uppercase tracking-[0.2em] text-sm">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-outline hover:text-[#F8F8F8] transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:block">
          <a
            href="/contact"
            className="nav-cta font-headline uppercase tracking-[0.2em] text-xs px-6 py-2.5 rounded-full font-bold transition-all duration-200 active:scale-95"
          >
            Contact Us
          </a>
        </div>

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

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#131313]/95 backdrop-blur-xl border-t border-white/5">
          <div className="px-8 py-6 flex flex-col gap-5 font-headline uppercase tracking-[0.2em] text-sm">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-outline hover:text-[#F8F8F8] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/contact"
              className="nav-cta font-headline uppercase tracking-[0.2em] text-xs px-6 py-2.5 rounded-full font-bold w-fit mt-2"
            >
              Contact Us
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

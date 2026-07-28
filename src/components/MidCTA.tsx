"use client";

import { useRef, useState, useEffect } from "react";

export default function MidCTA() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const showBg = true;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="px-6 md:px-12 bg-black py-24 relative overflow-hidden"
    >
      <div className="relative z-10 max-w-5xl mx-auto">
        <div
          className={`${
            visible ? "animate-fade-up" : "opacity-0"
          } relative bg-[#151515] border border-white/[0.06] p-10 md:p-16`}
          style={{ boxShadow: "0 4px 40px rgba(0,0,0,0.6)" }}
        >
          {/* Corner brackets */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20" />

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Text */}
            <div>
              <h2 className="font-headline font-black tracking-tighter uppercase metal-text text-2xl md:text-3xl mb-2">
                Ready to get started?
              </h2>
              <p className="text-[#909090] font-light text-sm">
                Book a free 30-minute call and we&rsquo;ll figure out
                what&rsquo;s worth building.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-4 shrink-0">
              <a
                href="/contact"
                className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-7 py-2.5 active:scale-95"
              >
                Let&rsquo;s Talk
              </a>
              <a
                href="/events"
                className="hero-btn-secondary text-sm text-[#909090] flex items-center gap-2 whitespace-nowrap"
              >
                Free event <span aria-hidden>→</span>
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* Divider — slightly narrower than box */}
      <div className="max-w-4xl mx-auto border-t border-white/10 absolute bottom-0 left-1/2 -translate-x-1/2 w-[calc(100%-8rem)]" />
    </section>
  );
}

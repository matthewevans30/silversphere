"use client";

import { useRef, useState, useEffect } from "react";

export default function BottomCTA() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="px-6 md:px-12 py-24 bg-surface text-center border-t border-white/5"
    >
      <div className="max-w-2xl mx-auto">
        <h2
          className={`${visible ? "animate-fade-up" : "opacity-0"} font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mb-6`}
        >
          Ready to get some time back?
        </h2>

        <p
          className={`${visible ? "animate-fade-up" : "opacity-0"} text-[#909090] font-light mb-10 leading-relaxed`}
          style={{ animationDelay: visible ? "0.15s" : undefined }}
        >
          Book a free 30-minute call and we&rsquo;ll figure out what&rsquo;s
          worth building.
        </p>

        <div
          className={`${visible ? "animate-fade-up" : "opacity-0"} flex items-center justify-center gap-6 flex-wrap`}
          style={{ animationDelay: visible ? "0.3s" : undefined }}
        >
          <a
            href="/contact"
            className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-7 py-2.5 active:scale-95"
          >
            Let&rsquo;s Talk
          </a>
          <a
            href="/events"
            className="hero-btn-secondary text-sm text-[#9a9a9a] flex items-center gap-2"
          >
            Or come to a free event <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

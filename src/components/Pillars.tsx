"use client";

import { useRef, useState, useEffect } from "react";

const pillars = [
  {
    title: "Outcomes over apps",
    body: "We're not attached to any particular tool. We're attached to results. If something doesn't move the needle for your business, we won't build it.",
  },
  {
    title: "People over complexity",
    body: "Technology should make your team's job easier — not create a new one. Everything we build is designed to be used by real people, not just technical ones.",
  },
  {
    title: "Simple on purpose",
    body: "The best solution is usually the simplest one. We strip out the unnecessary stuff so you end up with something that actually gets used.",
  },
  {
    title: "Built to grow with you",
    body: "Your business will change. The systems we build are designed to adapt with it — not become a headache six months later.",
  },
];

export default function Pillars() {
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
    <section ref={ref} id="pillars" className="px-6 md:px-12 py-24 bg-surface">
      <div className="max-w-7xl mx-auto">
        <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
          How We Work
        </span>

        <h2
          className={`${visible ? "animate-fade-up" : "opacity-0"} font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-16`}
        >
          What drives how we work
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p, i) => (
            <div
              key={p.title}
              className={`${visible ? "animate-fade-up" : "opacity-0"} bg-surface-container-high border border-white/5 border-t-2 border-t-outline-variant/30 p-8 hover:border-t-outline-variant/60 transition-colors`}
              style={{ animationDelay: visible ? `${0.15 + i * 0.1}s` : undefined }}
            >
              <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-3">
                {p.title}
              </h3>
              <p className="text-[#909090] text-sm font-light leading-relaxed">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

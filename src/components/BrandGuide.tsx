"use client";

import {
  brandAssets,
  brandColors,
  brandEffects,
  brandGradients,
  brandPrinciples,
  brandTypography,
  brandVoice,
} from "@/lib/brand";

export default function BrandGuide() {
  return (
    <div className="min-h-screen bg-black text-[#e5e2e1] font-sans">
      <div className="max-w-5xl mx-auto px-8 py-20">
        {/* Header */}
        <div className="mb-20 border-b border-white/10 pb-12">
          <p className="font-mono text-[11px] tracking-widest text-[#849495] uppercase mb-4">
            Silver Sphere
          </p>
          <h1 className="font-headline font-black text-6xl tracking-tighter uppercase metal-text mb-4">
            Brand Guidelines
          </h1>
          <p className="text-[#606060] text-sm max-w-lg">
            Visual language for a premium AI automation agency. Built on
            restraint, depth, and industrial precision.
          </p>
        </div>

        {/* Principles */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Design Principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5">
            {brandPrinciples.map((p) => (
              <div key={p.title} className="bg-black p-6">
                <div className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-2">
                  {p.title}
                </div>
                <p className="text-[#8a8a8a] text-sm leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Colors */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Color System
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {brandColors.map((c) => (
              <div key={c.token}>
                <div
                  className="h-16 w-full mb-2 border border-white/5"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="text-[#9a9a9a] text-[11px] font-medium">
                  {c.name}
                </div>
                <div className="font-mono text-[11px] text-[#8a8a8a]">{c.hex}</div>
                <div className="text-[#333] text-[11px] mt-0.5">{c.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Gradients */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Gradients
          </h2>
          <div className="flex flex-col gap-4">
            {brandGradients.map((g) => (
              <div key={g.name} className="flex gap-6 items-center">
                <div
                  className="h-12 w-48 shrink-0 border border-white/5"
                  style={{ background: g.css }}
                />
                <div>
                  <div className="text-[#9a9a9a] text-sm font-medium mb-1">
                    {g.name}
                  </div>
                  <div className="text-[#8a8a8a] text-[11px]">{g.usage}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Typography
          </h2>
          <div className="flex flex-col gap-8">
            {brandTypography.map((t) => (
              <div
                key={t.role}
                className="border-t border-white/5 pt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <div>
                  <div className="text-[#9a9a9a] text-xs font-medium mb-1">
                    {t.role}
                  </div>
                  <div className="font-mono text-[11px] text-[#8a8a8a]">
                    {t.font}
                  </div>
                  <div className="font-mono text-[11px] text-[#333]">
                    Weight {t.weights}
                  </div>
                  <div className="text-[#333] text-[11px] mt-2">{t.usage}</div>
                </div>
                <div className="md:col-span-2 flex items-center">
                  <span className={`${t.className} text-[#c8c8c8]`}>
                    {t.sample}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Effects */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Effects & Components
          </h2>
          <div className="flex flex-col gap-px bg-white/5">
            {brandEffects.map((e) => (
              <div
                key={e.name}
                className="bg-black p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <div>
                  <div className="text-[#9a9a9a] text-sm font-medium mb-1">
                    {e.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#8a8a8a]">
                    {e.class}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-[#8a8a8a] text-sm leading-relaxed">
                    {e.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Patterns */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Patterns
          </h2>
          <div className="flex flex-col gap-8">
            <div>
              <div className="text-[#9a9a9a] text-sm font-medium mb-1">
                Quick-facts strip
              </div>
              <p className="text-[#8a8a8a] text-sm leading-relaxed mb-6">
                Inline row of key details separated by thin dots, framed with
                top/bottom hairline borders. For event pages, pricing summaries,
                or any compact metadata block. Keep to 3–5 items; promote the
                most important one with mono caps + teal accent.
              </p>
              <div className="border border-white/5 p-10 bg-black flex justify-center">
                <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 py-3 border-y border-white/10">
                  <span className="text-[#c8c8c8] text-sm font-light">
                    Saturday, May 16
                  </span>
                  <span className="text-[#333]">·</span>
                  <span className="text-[#c8c8c8] text-sm font-light">
                    10:00 – 11:30 AM seminar
                  </span>
                  <span className="text-[#333]">·</span>
                  <span className="text-[#c8c8c8] text-sm font-light">
                    The Woodlands, TX
                  </span>
                  <span className="text-[#333]">·</span>
                  <span className="font-mono text-[11px] tracking-widest uppercase text-[#7cd6c5]">
                    Free
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Assets */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Brand Assets
          </h2>
          <div className="flex flex-col gap-px bg-white/5">
            {brandAssets.map((asset) => (
              <div
                key={asset.name}
                className="bg-black p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <div>
                  <div className="text-[#9a9a9a] text-sm font-medium mb-1">
                    {asset.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#8a8a8a]">
                    {asset.path}
                  </div>
                </div>
                <p className="md:col-span-2 text-[#8a8a8a] text-sm leading-relaxed">
                  {asset.usage}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Voice */}
        <section className="mb-20">
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Voice
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5">
            {brandVoice.map((line) => (
              <div key={line} className="bg-black p-6">
                <p className="text-[#909090] text-sm leading-relaxed">{line}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Spacing / misc note */}
        <section>
          <h2 className="font-mono text-[11px] tracking-widest text-[#8a8a8a] uppercase mb-8">
            Usage Notes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[#8a8a8a] text-sm">
            <div>
              <div className="text-[#909090] font-medium mb-1">Buttons</div>
              <p>
                Primary (hero): white pill, black text, rounded-full. Hover:
                inset blue tint glow from bottom. Nav CTA: dark pill (#111),
                white border, hover: full white outer glow (0 0 28px
                rgba(255,255,255,0.08)). Secondary: text link with → arrow.
              </p>
            </div>
            <div>
              <div className="text-[#909090] font-medium mb-1">Navigation</div>
              <p>
                Links: Home, Services, Projects, Events. Uppercase,
                tracking-[0.2em], Space Grotesk. Hover: near-white with subtle
                white text-shadow glow. CTA: "Contact Us" → #contact.
              </p>
            </div>
            <div>
              <div className="text-[#909090] font-medium mb-1">System Labels</div>
              <p>
                CommitMono, 10px, widest tracking, uppercase, metal-text
                gradient. Preceded by a short horizontal rule in matching gray
                (#787878).
              </p>
            </div>
            <div>
              <div className="text-[#909090] font-medium mb-1">Backgrounds</div>
              <p>
                Hero: pure black with colored halftone canvas overlay (warm→cyan
                default palette). Rest of site: #131313. Dark radial veil behind
                hero text. Never use white or light backgrounds.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

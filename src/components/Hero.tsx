"use client";

export default function Hero({ textReady }: { textReady: boolean }) {
  const textClass = textReady ? "animate-fade-up" : "opacity-0";

  return (
    <section className="relative min-h-screen flex items-end md:items-center px-6 md:px-12 z-[25] pb-16 md:pb-0">
      {/* Content — pushed to bottom on mobile so sphere shows above */}
      <div className="relative w-full max-w-7xl mx-auto">
        <div
          className={`${textClass} flex items-center gap-3 mb-6`}
          style={{ animationDelay: textReady ? "0.1s" : undefined }}
        >
          <span className="w-12 h-px bg-[#787878]" />
          <span className="font-mono text-[13px] md:text-sm tracking-widest metal-text uppercase">
            Based in The Woodlands, Texas
          </span>
        </div>

        <h1
          className={`${textClass} text-5xl md:text-7xl font-black font-headline metal-text leading-[0.9] tracking-tighter uppercase mb-8 max-w-4xl`}
          style={{
            animationDelay: textReady ? "0.2s" : undefined,
            filter: [
              "drop-shadow(-1px 1px 0 #404040)",
              "drop-shadow(-2px 2px 0 #383838)",
            ].join(" "),
          }}
        >
          The intelligence behind your digital presence.
        </h1>

        <p
          className={`${textClass} text-[#909090] text-base max-w-xl font-light leading-relaxed mb-10`}
          style={{ animationDelay: textReady ? "0.3s" : undefined }}
        >
          We build automations around how your business actually runs. Spend
          less time on manual work and more time on the things that move the
          needle.
        </p>

        <div
          className={`${textClass} flex items-center gap-5`}
          style={{ animationDelay: textReady ? "0.4s" : undefined }}
        >
          <a
            href="/contact"
            className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-7 py-2.5 active:scale-95"
          >
            Book a Free Call
          </a>
          <a
            href="/work"
            className="hero-btn-secondary text-sm text-[#9a9a9a] flex items-center gap-2"
          >
            See our work <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState, useEffect } from "react";

export default function NewsletterSection({
  source = "home",
}: {
  source?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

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

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Something went wrong");
      }
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <section
      ref={ref}
      className="relative px-6 md:px-12 py-24 bg-black overflow-hidden"
    >
      <div className="relative max-w-3xl mx-auto">
        <div
          className={`${
            visible ? "animate-fade-up" : "opacity-0"
          } relative bg-[#151515] border border-white/[0.06] p-10 md:p-14 text-center`}
          style={{ boxShadow: "0 4px 40px rgba(0,0,0,0.6)" }}
        >
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20" />

          <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
            Newsletter
          </span>
          <h2 className="font-headline font-black tracking-tighter uppercase metal-text text-3xl md:text-4xl mt-3 mb-4">
            Practical AI, weekly
          </h2>
          <p className="text-[#909090] font-light mb-8 max-w-lg mx-auto">
            One short email a week — new tools, workflows, local events and
            what&rsquo;s worth paying attention to.
          </p>

          {status === "done" ? (
            <p className="text-[#7cd6c5] text-sm font-light">
              You&rsquo;re on the list. Check your inbox (and spam folder, just
              in case) for a welcome email.
            </p>
          ) : (
            <form
              onSubmit={onSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading"}
                className="form-input flex-1 rounded-sm"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-6 py-2.5 active:scale-95 disabled:opacity-60"
              >
                {status === "loading" ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
          )}

          {error && (
            <p className="text-[#ffb4ab] text-xs font-light mt-4">{error}</p>
          )}

          <p className="text-[#8a8a8a] text-xs font-light mt-6">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}

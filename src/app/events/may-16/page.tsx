"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bgHero from "@/assets/bg-custom.jpg";

const bullets = [
  "Where AI actually is right now — the big players and what's changed",
  "Plain-English basics: LLMs, MCP, and n8n — what they are and why they matter",
  "A live, working AI automation built in front of you",
  "A live workflow sketch for a volunteer's real business",
  "A workflow template to take home and use",
];

export default function May16Page() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: (formData.get("name") as string) ?? "",
      email: (formData.get("email") as string) ?? "",
      phone: (formData.get("phone") as string) || undefined,
      company: (formData.get("company") as string) || undefined,
      hopes: (formData.get("hopes") as string) || undefined,
      subscribe: formData.get("subscribe") === "on",
      eventId: "may-16-2026",
      source: pathname ?? "/events/may-16",
    };

    try {
      const res = await fetch("/api/event-signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Something went wrong");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="bg-surface min-h-screen pt-20 relative overflow-hidden">
        <Image
          src={bgHero}
          alt=""
          fill
          className="object-cover opacity-10 pointer-events-none"
          priority
        />

        <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-12 py-24">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
              Seminar · The Woodlands
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-4">
              Practical AI for Businesses &amp; Professionals
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-2xl mx-auto">
              90 minutes. No pitch, no tech lecture — just practical stuff you
              can actually use.
            </p>
          </div>

          {/* Event details grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-4 max-w-3xl mx-auto">
            {[
              { label: "Date", value: "Saturday, May 16, 2026" },
              { label: "Time", value: "10:00 – 11:30 AM" },
              { label: "Location", value: "The Woodlands, TX" },
              { label: "Cost", value: "Free" },
            ].map((d) => (
              <div key={d.label}>
                <div className="font-mono text-[10px] tracking-widest uppercase text-[#444] mb-1">
                  {d.label}
                </div>
                <div className="text-[#c8c8c8] text-sm font-light">
                  {d.value}
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-[#555] font-mono text-[10px] tracking-widest uppercase mb-14">
            90-min lecture · 30-min Q&amp;A · 30-min open floor
          </p>

          {/* Signup box */}
          <div className="relative max-w-2xl mx-auto">
            <div
              className="relative bg-[#151515] border border-white/[0.06] p-8 md:p-12"
              style={{ boxShadow: "0 4px 40px rgba(0,0,0,0.6)" }}
            >
              <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20" />

              {submitted ? (
                <div className="text-center py-8">
                  <h2 className="font-headline font-bold text-xl metal-text mb-3">
                    You&rsquo;re signed up
                  </h2>
                  <p className="text-[#909090] font-light">
                    Check your inbox for confirmation. I&rsquo;ll send venue
                    details and a calendar invite as we get closer.
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="font-headline font-bold text-xl metal-text mb-6 text-center">
                    Save your spot
                  </h2>
                  <form onSubmit={onSubmit} className="flex flex-col gap-5">
                    <div className="grid md:grid-cols-2 gap-5">
                      <input
                        name="name"
                        required
                        placeholder="Name"
                        className="form-input bg-[#0e0e0e] border-white/[0.06]"
                      />
                      <input
                        name="email"
                        type="email"
                        required
                        placeholder="Email"
                        className="form-input bg-[#0e0e0e] border-white/[0.06]"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-5">
                      <input
                        name="phone"
                        type="tel"
                        placeholder="Phone (optional)"
                        className="form-input bg-[#0e0e0e] border-white/[0.06]"
                      />
                      <input
                        name="company"
                        placeholder="Company or industry"
                        className="form-input bg-[#0e0e0e] border-white/[0.06]"
                      />
                    </div>
                    <textarea
                      name="hopes"
                      rows={3}
                      placeholder="Anything you're hoping to get out of this? (optional)"
                      className="form-input bg-[#0e0e0e] border-white/[0.06] resize-none"
                    />

                    <label className="flex items-center gap-3 cursor-pointer text-[#909090] font-light text-sm">
                      <input
                        type="checkbox"
                        name="subscribe"
                        defaultChecked
                        className="w-4 h-4 accent-[#007668]"
                      />
                      Also send me the weekly newsletter.
                    </label>

                    {error && (
                      <p className="text-[#ffb4ab] text-sm font-light">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-8 py-3 w-fit mx-auto active:scale-95 disabled:opacity-60"
                    >
                      {loading ? "Saving…" : "Save my spot"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* What you'll learn */}
          <div className="max-w-2xl mx-auto mt-20">
            <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-6 text-center">
              What you&rsquo;ll learn
            </h3>
            <ul className="space-y-3">
              {bullets.map((b) => (
                <li
                  key={b}
                  className="text-[#909090] text-sm font-light flex gap-3"
                >
                  <span className="text-[#1a6878] shrink-0">—</span>
                  {b}
                </li>
              ))}
            </ul>
            <p className="text-[#666] font-light text-sm italic mt-8 text-center">
              For business owners and professionals who&rsquo;ve used ChatGPT
              but feel like they&rsquo;re scratching the surface.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

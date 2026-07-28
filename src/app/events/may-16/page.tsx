"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bgHero from "@/assets/bg-custom.jpg";

const heardFromOptions = [
  "Word of mouth",
  "Flyer",
  "TikTok / Instagram",
  "Reddit",
  "Meetup.com",
  "Woodlands Online",
  "Email list",
  "Other",
];

const bullets = [
  "Why most professionals are only scratching the surface of what AI can actually do — and what's sitting on the other side of that gap",
  "The shift from AI as a writing tool to AI as an agent that takes action on your behalf",
  "Real tools that connect AI directly to your workflow: email, calendar, files, social media, and more",
  "A live demo of a working automation built and running in a production environment",
  "A live workflow sketch built around a real volunteer from the audience, in real time",
  "Key concepts explained in plain English: LLMs, MCP, N8N — no technical background required",
  "How to identify your own first workflow before you walk out the door",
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
      heardFrom: (formData.get("heardFrom") as string) || undefined,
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
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
              Seminar · The Woodlands
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-4">
              Practical AI for Businesses
              <br />
              &amp; Professionals
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-lg mx-auto">
              Learn the real workflows and automations that change AI from a
              tool to an agent working for you.
            </p>

            {/* Event quick-facts strip */}
            <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 py-3 border-y border-white/10">
              <span className="text-[#c8c8c8] text-sm font-light">
                Saturday, May 16
              </span>
              <span className="text-[#333]">·</span>
              <span className="text-[#c8c8c8] text-sm font-light">
                10:00 – 11:30 AM seminar
              </span>
              <span className="text-[#333]">·</span>
              <span className="text-[#c8c8c8] text-sm font-light">
                Q&amp;A until 12:30 PM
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
                    Check your inbox — we&rsquo;ve sent a confirmation with all
                    the event details and a calendar invite attached.
                    We&rsquo;ll follow up with reminders as we get closer.
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="font-headline font-bold text-xl metal-text mb-6 text-center">
                    Save Your Spot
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
                    <select
                      name="heardFrom"
                      defaultValue=""
                      className="form-input bg-[#0e0e0e] border-white/[0.06]"
                    >
                      <option value="" disabled>
                        How did you hear about us? (optional)
                      </option>
                      {heardFromOptions.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>

                    <label className="flex items-center gap-3 cursor-pointer text-[#909090] font-light text-sm">
                      <input
                        type="checkbox"
                        name="subscribe"
                        className="w-4 h-4 accent-[#1a6878]"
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

          {/* Details — framed block */}
          <div className="max-w-2xl mx-auto mt-16 border-y border-white/10 py-10 px-2">
            <p className="text-[#909090] font-light leading-relaxed text-sm mb-6">
              In this free 90-minute seminar, we will be covering the tools,
              techniques, and workflows that are now available to professionals
              through the recent advancements in AI. We will be discussing and
              demoing custom tool configurations, tailored skills, and automated
              workflows that go beyond just AI-generated email drafts. Apply
              these systems to your personal and professional life to save time,
              reduce overhead, and expand what you&rsquo;re capable of getting
              done in a day. There will be emphasis on human-in-the-loop
              approval to ensure quality and consistency in everything we
              implement.
            </p>

            <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mt-8 mb-4">
              What we&rsquo;ll cover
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

            <p className="text-[#909090] font-light text-sm italic mt-8">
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

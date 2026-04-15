"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const bullets = [
  "How small businesses are already using AI to save 5–10 hours a week",
  "Real examples of automations you can apply immediately",
  "What tools are worth using — and which ones are just hype",
  "How to evaluate whether AI makes sense for your business",
];

export default function EventsPage() {
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyDone, setNotifyDone] = useState(false);

  return (
    <>
      <Navbar />
      <main className="bg-surface min-h-screen pt-28">
        <div className="max-w-4xl mx-auto px-6 md:px-12 pb-24">
          {/* Page header */}
          <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
            Events
          </span>
          <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
            Free events in The Woodlands
          </h1>
          <p className="text-[#909090] font-light max-w-xl mb-16 leading-relaxed">
            We run free events for business owners who want to learn what AI can
            actually do for them. No hype. No sales pitch. Just practical stuff
            you can use.
          </p>

          {/* Event card */}
          <div className="bg-surface-container border border-white/5 p-8 md:p-12 mb-16">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#1a6878]">
              Upcoming
            </span>
            <h2 className="font-headline font-black text-3xl md:text-4xl metal-text mt-3 mb-8">
              What AI Can Actually Do For Your Business
            </h2>

            {/* Detail grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
              {[
                { label: "Date", value: "Friday, May 16, 2026" },
                { label: "Time", value: "6:00 PM" },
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

            <p className="text-[#909090] font-light leading-relaxed mb-6">
              In 90 minutes, we&rsquo;ll walk through real examples of how small
              businesses are using AI to save time and grow — without needing a
              tech background. You&rsquo;ll leave with specific ideas you can
              apply to your business the same week.
            </p>

            {/* What you'll learn */}
            <div className="mb-10">
              <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-4">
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
            </div>

            <a
              href="/contact?reason=event"
              className="hero-btn-primary inline-block rounded-full bg-white text-black text-sm font-medium px-8 py-3 active:scale-95"
            >
              Save Your Spot →
            </a>
          </div>

          {/* More Events Coming */}
          <div className="text-center py-16 border-t border-white/5">
            <h3 className="font-headline font-bold metal-text text-xl mb-3">
              More Events Coming
            </h3>
            <p className="text-[#909090] font-light mb-8">
              Want to know when the next one is? Drop your email below.
            </p>

            {notifyDone ? (
              <p className="text-[#7cd6c5] text-sm font-light">
                Thanks! We&rsquo;ll keep you posted.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotifyDone(true);
                }}
                className="flex gap-3 max-w-md mx-auto"
              >
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.value)}
                  className="form-input flex-1 rounded-sm"
                />
                <button
                  type="submit"
                  className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-6 py-2.5 active:scale-95"
                >
                  Notify Me
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

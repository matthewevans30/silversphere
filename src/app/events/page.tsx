"use client";

import { useState } from "react";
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

export default function EventsPage() {
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyDone, setNotifyDone] = useState(false);

  return (
    <>
      <Navbar />
      <main className="bg-black min-h-screen pt-20 relative overflow-hidden">
        {/* Background image */}
        <Image
          src={bgHero}
          alt=""
          fill
          className="object-cover opacity-10 pointer-events-none"
          priority
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24">
          {/* Page header — centered */}
          <div className="text-center mb-12">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
              Events
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
              Upcoming Events
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-2xl mx-auto">
              We run free events for business owners who want to learn what AI
              can actually do for them. Come to learn, network, and see
              first-hand how real automations are being used.
            </p>
          </div>

          {/* Event card — floating box */}
          <div className="relative max-w-4xl mx-auto">
            <div
              className="relative bg-[#151515] border border-white/[0.06] p-8 md:p-12"
              style={{
                boxShadow: "0 4px 40px rgba(0,0,0,0.6)",
              }}
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20" />
              <span className="font-mono text-[10px] tracking-widest uppercase text-[#1a6878]">
                Upcoming
              </span>
              <h2 className="font-headline font-black text-3xl md:text-4xl metal-text mt-3 mb-8">
                Practical AI for Businesses &amp; Professionals
              </h2>

              {/* Detail grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-4">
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

              <p className="text-[#555] font-mono text-[10px] tracking-widest uppercase mb-10">
                90-min lecture · 30-min Q&amp;A · 30-min open floor
              </p>

              <p className="text-[#909090] font-light leading-relaxed mb-6">
                Most people are using AI like a fancy search engine or chat bot.
                There&rsquo;s a real gap between what AI can do now and what
                most businesses are actually doing with it. This seminar is
                about closing that gap — showcasing the tools that save your
                business time and expand what you can do.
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

              <p className="text-[#666] font-light text-sm italic mb-8">
                For business owners and professionals who have used or are
                curious about AI. No technical experience required.
              </p>

              <a
                href="https://www.meetup.com/automating-your-business-processes-in-the-woodlands/events/314372491/"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-btn-primary inline-block rounded-full bg-white text-black text-sm font-medium px-8 py-3 active:scale-95"
              >
                Save Your Spot →
              </a>
            </div>
          </div>

          {/* More Events Coming */}
          <div className="text-center py-16 border-t border-white/5 mt-16 max-w-4xl mx-auto">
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

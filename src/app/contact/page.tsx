"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bgHero from "@/assets/e30b77a5-3bcb-4ded-8f93-776add6d8420.jpg";

const HalftoneBg = dynamic(() => import("@/components/HalftoneBg"), {
  ssr: false,
});

const reasons = [
  "AI Automation",
  "Web Development",
  "Deep Tech",
  "Not sure yet",
  "Attending an event",
];

const contactMethods = ["Email", "Phone", "Either"];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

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

        {/* Halftone background */}
        {/* <div className="absolute inset-0 z-0 pointer-events-none">
          <HalftoneBg
            colorA="#3b494b"
            colorB="#00363a"
            colorC="#007668"
            colorD="#00f0ff"
            colorAngle={135}
            opacity={0.2}
            dotMax={0.22}
          />
        </div> */}

        {/* Big gradient wash — top-left to bottom-right */}
        {/* <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background: [
              "radial-gradient(circle at 15% 20%, rgba(0,240,255,0.12) 0%, transparent 50%)",
              "radial-gradient(circle at 85% 80%, rgba(0,118,104,0.15) 0%, transparent 50%)",
              "radial-gradient(circle at 50% 50%, rgba(0,54,58,0.10) 0%, transparent 60%)",
            ].join(", "),
          }}
        /> */}

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24">
          {/* Header — centered */}
          <div className="text-center mb-12">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
              Contact
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
              Let&rsquo;s talk
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-lg mx-auto">
              Got a project in mind, or just want to see what&rsquo;s possible?
              Reach out — I&rsquo;ll get back to you within 24 hours.
            </p>
          </div>

          {/* Floating box */}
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

              {submitted ? (
                <div className="text-center py-8">
                  <h2 className="font-headline font-bold text-xl metal-text mb-3">
                    Message sent
                  </h2>
                  <p className="text-[#909090] font-light">
                    Thanks for reaching out. I&rsquo;ll be in touch within 24
                    hours.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="flex flex-col gap-5"
                >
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
                    <select
                      name="preferred_contact"
                      className="form-input bg-[#0e0e0e] border-white/[0.06]"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Preferred contact method
                      </option>
                      {contactMethods.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <select
                    name="reason"
                    className="form-input bg-[#0e0e0e] border-white/[0.06]"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      What are you interested in?
                    </option>
                    {reasons.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <textarea
                    name="message"
                    rows={5}
                    placeholder="Message"
                    className="form-input bg-[#0e0e0e] border-white/[0.06] resize-none"
                  />
                  <button
                    type="submit"
                    className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-8 py-3 w-fit mx-auto active:scale-95"
                  >
                    Send
                  </button>
                </form>
              )}
            </div>
          </div>

          <p className="mt-10 text-center text-[#555] text-sm font-light max-w-4xl mx-auto">
            Prefer to just book a call?{" "}
            <a
              href="#"
              className="text-[#7cd6c5] hover:text-[#a0e8da] transition-colors"
            >
              Schedule here →
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

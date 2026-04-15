"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const reasons = [
  "AI Automation",
  "Web Development",
  "Deep Tech",
  "Not sure yet",
  "Attending an event",
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <Navbar />
      <main className="bg-surface min-h-screen pt-28">
        <div className="max-w-2xl mx-auto px-6 md:px-12 py-16">
          <span className="font-mono text-[10px] tracking-widest uppercase text-[#444]">
            Contact
          </span>
          <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
            Let&rsquo;s talk
          </h1>
          <p className="text-[#909090] font-light mb-12 leading-relaxed">
            Got a project in mind, or just want to see what&rsquo;s possible?
            Reach out — I&rsquo;ll get back to you within 24 hours.
          </p>

          {submitted ? (
            <div className="bg-surface-container border border-white/5 p-12 text-center">
              <h2 className="font-headline font-bold text-xl metal-text mb-3">
                Message sent
              </h2>
              <p className="text-[#909090] font-light">
                Thanks for reaching out. I&rsquo;ll be in touch within 24 hours.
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
              <input
                name="name"
                required
                placeholder="Name"
                className="form-input"
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Email"
                className="form-input"
              />
              <select name="reason" className="form-input" defaultValue="">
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
                className="form-input resize-none"
              />
              <button
                type="submit"
                className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-8 py-3 w-fit active:scale-95"
              >
                Send
              </button>
            </form>
          )}

          <p className="mt-10 text-[#555] text-sm font-light">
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

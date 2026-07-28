"use client";

import { useState } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bgHero from "@/assets/bg-custom.jpg";

const reasons = [
  "Web / App Development",
  "Automated Workflows & AI",
  "On-site Workshop / Training",
  "Technical Consulting",
  "Site Maintenance / Takeover",
  "Attending an event",
  "Not sure yet",
];

const contactMethods = ["Email", "Phone", "Either"];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      preferred_contact:
        (formData.get("preferred_contact") as string) || undefined,
      reason: (formData.get("reason") as string) || undefined,
      message: (formData.get("message") as string) ?? "",
      subscribe: formData.get("subscribe") === "on",
      source: "/contact",
    };

    try {
      const res = await fetch("/api/contact", {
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

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24">
          <div className="text-center mb-12">
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
              Contact
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-5xl md:text-6xl mt-4 mb-4">
              Get In Touch
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-2xl mx-auto">
              Got a project in mind, or just want to see what&rsquo;s possible?
              <br />
              Reach out and we&rsquo;ll get back to you within 24 hours.
            </p>
            <p className="mt-6 text-[#909090] font-light text-sm">
              Or{" "}
              <a
                href="/calendar"
                className="text-[#7cd6c5] hover:text-[#a0e8da] transition-colors"
              >
                book a call directly →
              </a>
            </p>
          </div>

          <div className="relative max-w-4xl mx-auto">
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
                    Message sent.
                  </h2>
                  <p className="text-[#909090] font-light">
                    Thanks for reaching out. We&rsquo;ll be in touch shortly.
                  </p>
                </div>
              ) : (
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
                    required
                    placeholder="Message"
                    className="form-input bg-[#0e0e0e] border-white/[0.06] resize-none"
                  />

                  <label className="flex items-center gap-3 cursor-pointer text-[#909090] font-light text-sm">
                    <input
                      type="checkbox"
                      name="subscribe"
                      className="w-4 h-4 accent-[#007668]"
                    />
                    Send me the weekly newsletter — practical AI, once a week.
                  </label>

                  {error && (
                    <p className="text-[#ffb4ab] text-sm font-light">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="hero-btn-primary rounded-full bg-white text-black text-sm font-medium px-8 py-3 w-fit mx-auto active:scale-95 disabled:opacity-60"
                  >
                    {loading ? "Sending…" : "Send"}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* <p className="mt-10 text-center text-[#8a8a8a] text-sm font-light max-w-4xl mx-auto">
            Prefer to just book a call?{" "}
            <a
              href="#"
              className="text-[#7cd6c5] hover:text-[#a0e8da] transition-colors"
            >
              Schedule here →
            </a>
          </p> */}
        </div>
      </main>
      <Footer />
    </>
  );
}

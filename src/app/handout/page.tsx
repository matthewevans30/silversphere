"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bgHero from "@/assets/bg-custom.jpg";

const takeaways = [
  "The full workflows we built and demoed live, exported and ready to import",
  "Step-by-step notes on each automation — what it does, how it's wired, where to extend it",
  "The tool stack: LLMs, MCP, N8N, and the connectors we used",
  "A short checklist for identifying your first workflow this week",
];

export default function HandoutSignupPage() {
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
      name: (formData.get("name") as string) || undefined,
      email: (formData.get("email") as string) ?? "",
      subscribe: formData.get("subscribe") === "on",
      source: pathname ?? "/handout",
    };

    try {
      const res = await fetch("/api/handout", {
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
          <div className="text-center mb-12">
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
              Practical AI for Businesses &amp; Professionals · May 16
            </span>
            <h1 className="font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-5xl mt-4 mb-4">
              Your Seminar
              <br />
              Handout
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-lg mx-auto">
              Drop your email below and we&rsquo;ll send you a link to the
              full handout — every workflow, tool, and automation we covered
              today.
            </p>
          </div>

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
                    Check your inbox
                  </h2>
                  <p className="text-[#909090] font-light">
                    We just sent you a link to download the handout. If it
                    doesn&rsquo;t show up in a minute, peek at your spam folder
                    and mark us as safe so future notes don&rsquo;t get lost.
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="font-headline font-bold text-xl metal-text mb-6 text-center">
                    Send Me the PDF
                  </h2>
                  <form onSubmit={onSubmit} className="flex flex-col gap-5">
                    <input
                      name="name"
                      placeholder="Name (optional)"
                      className="form-input bg-[#0e0e0e] border-white/[0.06]"
                    />
                    <input
                      name="email"
                      type="email"
                      required
                      placeholder="Email"
                      className="form-input bg-[#0e0e0e] border-white/[0.06]"
                    />

                    <label className="flex items-center gap-3 cursor-pointer text-[#909090] font-light text-sm">
                      <input
                        type="checkbox"
                        name="subscribe"
                        defaultChecked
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
                      {loading ? "Sending…" : "Send me the handout"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          <div className="max-w-2xl mx-auto mt-16 border-y border-white/10 py-10 px-2">
            <h3 className="font-headline font-bold text-sm uppercase tracking-wide text-[#c8c8c8] mb-4">
              What&rsquo;s inside
            </h3>
            <ul className="space-y-3">
              {takeaways.map((t) => (
                <li
                  key={t}
                  className="text-[#909090] text-sm font-light flex gap-3"
                >
                  <span className="text-[#1a6878] shrink-0">—</span>
                  {t}
                </li>
              ))}
            </ul>

            <p className="text-[#909090] font-light text-sm italic mt-8">
              Thanks for spending your Saturday morning with us.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

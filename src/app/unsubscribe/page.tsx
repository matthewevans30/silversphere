"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function UnsubscribeInner() {
  const params = useSearchParams();
  const email = params.get("e") ?? "";
  const token = params.get("t") ?? "";

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!email || !token) {
      setStatus("error");
      setMessage("This unsubscribe link is missing required information.");
      return;
    }

    setStatus("loading");
    fetch("/api/unsubscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, token }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error ?? "Something went wrong");
        }
        setStatus("success");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Something went wrong");
      });
  }, [email, token]);

  return (
    <div className="relative max-w-xl mx-auto">
      <div
        className="relative bg-[#151515] border border-white/[0.06] p-8 md:p-12 text-center"
        style={{ boxShadow: "0 4px 40px rgba(0,0,0,0.6)" }}
      >
        <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20" />

        {status === "loading" || status === "idle" ? (
          <>
            <h1 className="font-headline font-bold text-xl metal-text mb-3">
              Unsubscribing…
            </h1>
            <p className="text-[#909090] font-light">
              One moment while we update your preferences.
            </p>
          </>
        ) : status === "success" ? (
          <>
            <h1 className="font-headline font-bold text-xl metal-text mb-3">
              You&rsquo;re unsubscribed.
            </h1>
            <p className="text-[#909090] font-light">
              We&rsquo;ve removed <span className="text-[#c8c8c8]">{email}</span>{" "}
              from our list. You won&rsquo;t get any more emails from us.
            </p>
            <p className="text-[#909090] font-light text-sm mt-6">
              Changed your mind? Just reply to any past email and we&rsquo;ll
              add you back.
            </p>
          </>
        ) : (
          <>
            <h1 className="font-headline font-bold text-xl metal-text mb-3">
              Something went wrong.
            </h1>
            <p className="text-[#909090] font-light">
              {message ?? "We couldn't process this unsubscribe request."} If
              this keeps happening, reply to any past email and we&rsquo;ll
              remove you manually.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <>
      <Navbar />
      <main className="bg-surface min-h-screen pt-20 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24">
          <Suspense fallback={null}>
            <UnsubscribeInner />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}

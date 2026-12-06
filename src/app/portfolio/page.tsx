import type { Metadata } from "next";
import {
  ContactStrip,
  PortfolioFooter,
  PortfolioHeader,
} from "@/components/portfolio/PortfolioChrome";
import PortfolioBody from "@/components/portfolio/PortfolioBody";
import { portfolio } from "@/data/portfolio";

const TITLE = "Portfolio | Matthew Evans";
const DESCRIPTION =
  "Full-stack and AI automation engineer. Production web apps and AI systems, plus years of XR, AR and game projects.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/portfolio",
    images: [{ url: "/og-v2.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-v2.jpg"],
  },
};

export default function PortfolioPage() {
  return (
    <>
      <PortfolioHeader />
      <main id="top" className="relative pt-16 overflow-x-clip" style={{ backgroundColor: "#0a0a0a" }}>
        {/* Deep Mineral glow behind the hero */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[900px]"
          style={{
            background:
              "radial-gradient(60% 55% at 15% 10%, rgba(0,118,104,0.28), transparent 70%), radial-gradient(45% 45% at 90% 30%, rgba(0,54,58,0.55), transparent 70%)",
          }}
        />

        <section className="relative px-6 md:px-12 pt-16 pb-16 md:pt-28 md:pb-24">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl flex flex-col gap-5">
              <span className="animate-fade-up font-mono text-[11px] tracking-widest uppercase text-secondary">
                Portfolio · Matthew Evans
              </span>
              <h1
                className="animate-fade-up font-headline font-bold tracking-tighter metal-text text-4xl sm:text-5xl md:text-[64px] leading-[1.05]"
                style={{ animationDelay: "0.1s" }}
              >
                Full-stack and AI automation engineer
              </h1>
              <p
                className="animate-fade-up text-lg text-[#a9b8b8] font-light leading-relaxed"
                style={{ animationDelay: "0.2s" }}
              >
                Production web apps and AI systems, plus years of XR, AR and game
                projects. A selection of projects is on this page.
              </p>
              <div className="animate-fade-up" style={{ animationDelay: "0.25s" }}>
                <ContactStrip />
              </div>
              <div
                className="animate-fade-up flex flex-wrap items-center gap-x-8 gap-y-4 mt-2"
                style={{ animationDelay: "0.3s" }}
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-headline font-bold text-5xl text-secondary">
                    {portfolio.length}
                  </span>
                  <span className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
                    Projects
                  </span>
                </div>
                <div className="flex gap-6 font-mono text-[11px] tracking-widest uppercase">
                  <a href="#featured" className="text-outline hover:text-[#F8F8F8] transition-colors">
                    Featured ↓
                  </a>
                  <a href="#all" className="text-outline hover:text-[#F8F8F8] transition-colors">
                    All projects ↓
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="relative">
          <PortfolioBody />
        </div>
      </main>
      <PortfolioFooter />
    </>
  );
}

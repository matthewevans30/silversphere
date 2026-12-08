import type { Metadata } from "next";
import { DM_Mono } from "next/font/google";
import {
  ContactStrip,
  PortfolioFooter,
  PortfolioHeader,
} from "@/components/portfolio/PortfolioChrome";
import PortfolioBody from "@/components/portfolio/PortfolioBody";
import HeroShapes from "@/components/portfolio/HeroShapes";
import { RiseText, ToolsRibbon } from "@/components/portfolio/PortfolioExtras";
import PortfolioRoot, { CountUp } from "@/components/portfolio/PortfolioRoot";
import "./portfolio.css";
import { portfolio } from "@/data/portfolio";

// Body font for this page (see portfolio.css). Only this page loads it.
const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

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
    <PortfolioRoot className={dmMono.variable}>
      <PortfolioHeader />
      <main id="top" className="relative pt-16 overflow-x-clip">
        <section className="relative px-6 md:px-12 pt-16 pb-16 md:pt-28 md:pb-24">
          <div className="relative max-w-7xl mx-auto">
            <HeroShapes />
            <div className="relative max-w-3xl flex flex-col gap-5">
              <span className="animate-fade-up pf-label">
                Portfolio · Matthew Evans
              </span>
              <h1
                className="animate-fade-up pf-head text-4xl sm:text-5xl md:text-[64px] leading-[1.05]"
                style={{ animationDelay: "0.1s" }}
              >
                <RiseText text="Full-stack and AI automation engineer" />
              </h1>
              <p
                className="animate-fade-up pf-body text-lg leading-relaxed"
                style={{ animationDelay: "0.2s" }}
              >
                Production web apps and AI systems, plus years of XR, AR and game
                projects. A selection of projects is on this page.
              </p>
              <div className="animate-fade-up" style={{ animationDelay: "0.25s" }}>
                <ContactStrip />
              </div>
              {/* Everything in this row sits on the big number's baseline. */}
              <div
                className="animate-fade-up flex flex-wrap items-baseline gap-x-8 gap-y-3 mt-2"
                style={{ animationDelay: "0.3s" }}
              >
                <div className="flex items-baseline gap-3">
                  <CountUp value={portfolio.length} className="pf-stat text-5xl" />
                  <span className="pf-navlink">Projects</span>
                </div>
                <a href="#featured" className="pf-navlink">
                  Featured ↓
                </a>
                <a href="#all" className="pf-navlink">
                  All projects ↓
                </a>
              </div>
            </div>
          </div>
        </section>

        <ToolsRibbon />

        <div className="relative">
          <PortfolioBody />
        </div>
      </main>
      <PortfolioFooter />
    </PortfolioRoot>
  );
}

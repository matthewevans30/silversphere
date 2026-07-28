import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MidCTA from "@/components/MidCTA";
import WorkGrid from "@/components/work/WorkGrid";
import { projects } from "@/data/work";
import bgHero from "@/assets/bg-custom.jpg";

const TITLE = "Our Work | Silver Sphere";
const DESCRIPTION =
  "Fast, well-built web platforms and brand sites, plus the systems running quietly behind them.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/work",
    images: [{ url: "/og-v2.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-v2.jpg"],
  },
};

export default function WorkPage() {
  return (
    <>
      <Navbar />
      <main className="pt-20">
        {/* One continuous textured field behind the header and every card */}
        <div className="relative" style={{ backgroundColor: "#0a0a0a" }}>
          {/* Fixed wrapper, not a fixed <Image> — `fill` forces position:absolute
              and Next forbids overriding it. */}
          <div className="fixed inset-0 z-0 pointer-events-none">
            <Image
              src={bgHero}
              alt=""
              fill
              priority
              className="object-cover opacity-[0.085]"
            />
          </div>

          {/* Header */}
          <section className="relative z-10 px-6 md:px-12 py-20 md:py-28">
            <div className="max-w-7xl mx-auto text-center">
              <span className="animate-fade-up block font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a]">
                Our Work
              </span>
              <h1
                className="animate-fade-up font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-6xl mt-4 mb-6"
                style={{ animationDelay: "0.1s" }}
              >
                Things we&rsquo;ve built
              </h1>
              <p
                className="animate-fade-up text-[#909090] font-light max-w-2xl leading-relaxed mx-auto"
                style={{ animationDelay: "0.2s" }}
              >
                Fast, well-built web platforms and brand sites, plus the systems
                running quietly behind them. Click any project for specific
                details.
              </p>
            </div>
          </section>

          {/* Project rows — full-bleed, so cards can run off the viewport edge */}
          <section className="relative z-10 pb-28">
            <WorkGrid projects={projects} />
          </section>
        </div>

        <MidCTA />
      </main>
      <Footer />
    </>
  );
}

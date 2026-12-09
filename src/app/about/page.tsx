import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MidCTA from "@/components/MidCTA";
import { projects } from "@/data/work";
import bgHero from "@/assets/bg-custom.jpg";
import portraitCropped from "@/assets/about/portrait-motion.webp";
import portraitFull from "@/assets/about/portrait-motion-uncropped.webp";
import AboutCube from "@/components/about/AboutCube";

const TITLE = "About | Silver Sphere";
const DESCRIPTION =
  "Silver Sphere is a software studio in The Woodlands, Texas, run by Matthew Evans. Custom web platforms, automations, and the systems running behind them.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/about",
    images: [{ url: "/og-v2.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-v2.jpg"],
  },
};

const principles = [
  {
    title: "Design and build in the same hands",
    body: "The person who designs it is the person who builds it, so nothing gets lost being handed between a design shop and a developer. It also means the design never promises something the build can't do.",
  },
  {
    title: "The boring parts matter most",
    body: "Load times, form validation, where a lead actually goes after someone hits submit. The unglamorous plumbing is usually the difference between a site that looks good and a site that earns.",
  },
  {
    title: "Right-sized technology",
    body: "Some clients need a platform across three codebases. Some need a Shopify store they can manage themselves. I'll tell you which one you are, even when it's the smaller number.",
  },
  {
    title: "I stay after launch",
    body: "Most of these clients have been with me for years, not weeks. Launch is the start of the engagement. New features, new pages, and keeping the thing running are the actual job.",
  },
];

const capabilities = [
  {
    label: "Web & Product",
    items: [
      "Marketing sites",
      "Web applications",
      "E-commerce",
      "Content management",
      "Performance & SEO",
    ],
  },
  {
    label: "Backend & Data",
    items: [
      "APIs & databases",
      "Authentication",
      "Lead pipelines",
      "Third-party integrations",
      "Admin & internal tools",
    ],
  },
  {
    label: "AI & Automation",
    items: [
      "LLM-powered features",
      "Workflow automation",
      "Semantic search",
      "Voice & transcription",
      "On-site team training",
    ],
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-20">
        {/* Hero — motion portrait sets the tone, copy carries the intro */}
        <section className="relative px-6 md:px-12 py-16 md:py-24 overflow-hidden bg-surface">
          <Image
            src={bgHero}
            alt=""
            fill
            priority
            className="object-cover opacity-10 pointer-events-none z-0"
          />
          <div className="relative z-10 max-w-6xl mx-auto grid md:grid-cols-[1.15fr_0.85fr] gap-12 md:gap-16 items-center">
            <div>
              <div className="animate-fade-up flex items-center gap-3 mb-6">
                <span className="w-12 h-px bg-[#787878]" />
                <span className="font-mono text-[11px] tracking-widest metal-text uppercase">
                  Based in The Woodlands, Texas
                </span>
              </div>
              <h1
                className="animate-fade-up font-headline font-black tracking-tighter uppercase metal-text text-4xl md:text-6xl leading-[0.95] mb-8"
                style={{ animationDelay: "0.1s" }}
              >
                Hi, I&rsquo;m Matthew
              </h1>
              <p
                className="animate-fade-up text-[#909090] font-light text-lg leading-relaxed mb-6"
                style={{ animationDelay: "0.2s" }}
              >
                I design and build websites, web applications, and the systems
                that run behind them. Silver Sphere is my studio, and when you
                hire it you work with me directly rather than through an account
                manager.
              </p>
              <p
                className="animate-fade-up text-[#8a8a8a] font-light leading-relaxed"
                style={{ animationDelay: "0.28s" }}
              >
                That ranges from a Shopify storefront for a family bakery to an
                AI platform that two national brands run inside their own
                websites. Same person on both.
              </p>

              <a
                href="https://www.linkedin.com/in/matthew-evans-dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="animate-fade-up hero-btn-secondary inline-flex items-center gap-2 mt-7 text-[15px] font-light text-[#909090] hover:text-[#F8F8F8] transition-colors"
                style={{ animationDelay: "0.36s" }}
              >
                Connect on LinkedIn
                <span aria-hidden>→</span>
              </a>
            </div>

            <div
              className="animate-fade-up relative"
              style={{ animationDelay: "0.35s" }}
            >
              {/* Art direction: the tighter crop reads better in a narrow
                  column, the full frame has room to breathe on desktop. A
                  <picture> means the browser fetches only the one it needs —
                  two <Image>s toggled with CSS would download both. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <picture>
                <source
                  media="(min-width: 768px)"
                  srcSet={portraitFull.src}
                  width={portraitFull.width}
                  height={portraitFull.height}
                />
                <img
                  src={portraitCropped.src}
                  width={portraitCropped.width}
                  height={portraitCropped.height}
                  alt="Matthew Evans"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-auto object-cover grayscale"
                />
              </picture>
              {/* Corner brackets, matching the treatment used site-wide */}
              <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-white/25" />
              <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-white/25" />
            </div>
          </div>
        </section>

        {/* Who you're working with — geometric counterpoint to the portrait above */}
        <section className="relative z-10 bg-black px-6 md:px-12 py-20 md:py-24 border-y border-white/[0.06]">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="relative order-2 md:order-1">
              <AboutCube />
            </div>

            <div className="order-1 md:order-2">
              <span className="block font-mono text-[12px] tracking-widest uppercase text-[#8a8a8a] mb-5">
                Who you&rsquo;re working with
              </span>
              <h2 className="font-headline font-black tracking-tighter uppercase metal-text text-3xl md:text-4xl mb-6">
                One person, start to finish
              </h2>
              <div className="flex flex-col gap-5 text-[#909090] font-light leading-relaxed">
                <p>
                  Most shops are good at one altitude. They&rsquo;ll build a nice
                  brochure site but can&rsquo;t stand up an API, or they&rsquo;ll
                  architect a platform and hand you something nobody on your team
                  can edit. I work at both ends on purpose, because most real
                  businesses need some of each.
                </p>
                <p>
                  I did the design on nearly every project on this site as well
                  as the build, which is why they hold together. And I&rsquo;m
                  still maintaining most of them years later.
                </p>
                <p>
                  I also spend time in the room with teams, running on-site
                  workshops on using AI tools inside the workflows they already
                  have rather than in the abstract.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What I do */}
        <section className="relative z-10 bg-surface px-6 md:px-12 py-20 md:py-24">
          <div className="max-w-6xl mx-auto">
            <div className="mb-12">
              <span className="block font-mono text-[12px] tracking-widest uppercase text-[#8a8a8a] mb-4">
                What I do
              </span>
              <h2 className="font-headline font-black tracking-tighter uppercase metal-text text-3xl md:text-4xl">
                The range
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {capabilities.map((c) => (
                <div
                  key={c.label}
                  className="bg-surface-container border border-white/[0.06] p-7"
                >
                  <span className="block font-mono text-[12px] tracking-widest uppercase text-[#8a8a8a] mb-4">
                    {c.label}
                  </span>
                  <ul className="flex flex-col gap-2.5">
                    {c.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-[#909090] font-light text-[16px]"
                      >
                        <span
                          aria-hidden
                          className="mt-2 w-1 h-1 shrink-0"
                          style={{ backgroundColor: "#1a6878" }}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="relative z-10 bg-black px-6 md:px-12 py-20 md:py-24 border-y border-white/[0.06]">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-14">
              <span className="block font-mono text-[12px] tracking-widest uppercase text-[#8a8a8a]">
                How I work
              </span>
              <h2 className="font-headline font-black tracking-tighter uppercase metal-text text-3xl md:text-4xl mt-4">
                What I hold to
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-px bg-white/[0.06] border border-white/[0.06]">
              {principles.map((p) => (
                <div
                  key={p.title}
                  className="bg-[#141414] p-8 md:p-10 transition-colors duration-300 hover:bg-[#181818]"
                >
                  <h3 className="font-headline font-bold text-[15px] uppercase tracking-wide text-[#c8c8c8] mb-3">
                    {p.title}
                  </h3>
                  <p className="text-[#909090] font-light text-[16px] leading-relaxed">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clients */}
        <section className="relative z-10 bg-surface px-6 md:px-12 py-20">
          <div className="max-w-6xl mx-auto text-center">
            <span className="block font-mono text-[12px] tracking-widest uppercase text-[#8a8a8a] mb-10">
              Who I build for
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-14 gap-y-8 mb-12">
              {projects
                .filter((p) => p.logo)
                .map((p) => (
                  <Link
                    key={p.slug}
                    href={`/work?project=${p.slug}`}
                    className="h-8 md:h-9 opacity-50 hover:opacity-100 transition-opacity duration-300"
                  >
                    <Image
                      src={p.logo!}
                      alt={p.name}
                      className="h-full w-auto object-contain"
                    />
                  </Link>
                ))}
            </div>
            <Link
              href="/work"
              className="hero-btn-primary inline-flex items-center gap-2 rounded-full bg-white text-black text-sm font-medium px-7 py-2.5 active:scale-95"
            >
              See the work <span aria-hidden>→</span>
            </Link>
          </div>
        </section>

        <MidCTA />
      </main>
      <Footer />
    </>
  );
}

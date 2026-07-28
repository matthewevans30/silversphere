import { promises as fs } from "node:fs";
import path from "node:path";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bgHero from "@/assets/bg-custom.jpg";

const HANDOUT_DIR = "AI_Automations_Takeaways";

async function listFiles(): Promise<string[]> {
  try {
    const dir = path.join(process.cwd(), "public", HANDOUT_DIR);
    const entries = await fs.readdir(dir);
    return entries.filter((e) => !e.startsWith(".")).sort();
  } catch {
    return [];
  }
}

function prettyName(filename: string): string {
  return filename.replace(/\.pdf$/i, "").replace(/\.md$/i, "");
}

export default async function HandoutPage() {
  const files = await listFiles();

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
              The Takeaways
            </h1>
            <p className="text-[#909090] font-light leading-relaxed max-w-lg mx-auto">
              Everything we covered, ready to download.
              <br />
              Start with <span className="text-[#c8c8c8]">Start Here! </span> if
              you&rsquo;re not sure where to begin.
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

              <div className="text-center mb-8">
                <a
                  href="/api/handout/zip"
                  className="hero-btn-primary inline-block rounded-full bg-white text-black text-sm font-medium px-8 py-3 active:scale-95"
                >
                  Download all (.zip)
                </a>
              </div>

              <div className="border-t border-white/[0.06] pt-6">
                <h2 className="font-mono text-[11px] tracking-widest uppercase text-[#909090] mb-4">
                  Or grab individual files
                </h2>
                {files.length === 0 ? (
                  <p className="text-[#909090] font-light text-sm">
                    Files are being uploaded — check back in a minute.
                  </p>
                ) : (
                  <ul className="flex flex-col">
                    {files.map((f) => (
                      <li key={f}>
                        <a
                          href={`/${HANDOUT_DIR}/${encodeURIComponent(f)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-4 py-3 border-b border-white/[0.05] text-[#c8c8c8] hover:text-white transition-colors group"
                        >
                          <span className="text-sm font-light">
                            {prettyName(f)}
                          </span>
                          <span className="font-mono text-[11px] tracking-widest uppercase text-[#909090] group-hover:text-[#7cd6c5] shrink-0">
                            Download →
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <p className="text-center text-[#909090] font-light text-sm italic mt-12 max-w-lg mx-auto">
            Questions while you&rsquo;re working through these? Just reply to
            the email — happy to help.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

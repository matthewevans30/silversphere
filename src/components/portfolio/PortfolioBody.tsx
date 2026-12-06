"use client";

import { useEffect, useRef, useState } from "react";
import {
  SECTIONS,
  featured,
  portfolio,
  type Category,
  type PortfolioProject,
} from "@/data/portfolio";
import MediaFrame from "./MediaFrame";

const byCategory = (c: Category) => portfolio.filter((p) => p.category === c);

/** Card aspect and column count per section, matched to the source clips. */
const SHAPE = {
  wide: { aspect: "aspect-[16/10]", grid: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3", max: "max-w-7xl" },
  square: { aspect: "aspect-[37/35]", grid: "grid-cols-2 lg:grid-cols-3", max: "max-w-6xl" },
  portrait: { aspect: "aspect-[9/16]", grid: "grid-cols-2 md:grid-cols-3", max: "max-w-5xl" },
} as const;

function CategorySection({
  section,
  onOpen,
}: {
  section: (typeof SECTIONS)[number];
  onOpen: (p: PortfolioProject) => void;
}) {
  const shape = SHAPE[section.shape];
  return (
    <section id={section.id} className="scroll-mt-24 px-6 md:px-12 pt-20 md:pt-28">
      <div className={`${shape.max} mx-auto`}>
        <div className="text-center">
          <h2 className="font-headline font-bold tracking-tighter metal-text text-4xl sm:text-5xl md:text-6xl leading-none">
            {section.heading}
          </h2>
          <div className="mt-5 md:mt-6 h-1 w-full rounded-full bg-linear-to-r from-[#007668]/0 via-secondary to-[#007668]/0" />
          <p className="mt-5 text-[#a9b8b8] font-light">Click any project for more information.</p>
        </div>

        <ul className={`mt-10 md:mt-14 grid ${shape.grid} gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14`}>
          {byCategory(section.category).map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => onOpen(p)}
                className="group w-full flex flex-col items-center gap-4"
              >
                <div
                  className={`relative w-full ${shape.aspect} overflow-hidden rounded-xl border border-[#007668]/30 bg-[#00363a]/20 shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-[border-color,transform] duration-300 group-hover:border-secondary/70 group-hover:-translate-y-1`}
                >
                  <MediaFrame
                    media={p.media}
                    fit="cover"
                    sizes="(min-width: 768px) 33vw, 50vw"
                  />
                </div>
                <span className="flex flex-col items-center gap-1.5">
                  {p.caption && <Caption>{p.caption}</Caption>}
                  <span className="font-headline font-medium text-center text-base md:text-xl leading-snug text-[#F8F8F8] group-hover:text-white">
                    {p.title}
                  </span>
                  <Label className="text-center">{p.label}</Label>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function PortfolioBody() {
  const [open, setOpen] = useState<PortfolioProject | null>(null);

  return (
    <>
      {/* ── Featured ─────────────────────────────────────────────────── */}
      <section id="featured" className="scroll-mt-28 px-6 md:px-12 pb-12">
        <div className="max-w-7xl mx-auto">
          <SectionHeading>Featured</SectionHeading>

          <div className="mt-12 md:mt-16 flex flex-col gap-16 md:gap-24">
            {featured.map((p, i) => (
              <article
                key={p.slug}
                className={`flex flex-col gap-6 md:gap-12 md:items-center ${
                  i % 2 ? "md:flex-row-reverse" : "md:flex-row"
                }`}
              >
                <div className="w-full md:w-[56%] shrink-0 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOpen(p)}
                    aria-label={`Open ${p.title}`}
                    className="group relative w-full aspect-[16/10] overflow-hidden rounded-2xl border border-[#007668]/40 bg-[#00363a]/20 shadow-[0_20px_60px_rgba(0,54,58,0.35)]"
                  >
                    <MediaFrame
                      media={p.media}
                      fit="contain"
                      sizes="(min-width: 768px) 56vw, 100vw"
                    />
                  </button>
                  {p.caption && <Caption>{p.caption}</Caption>}
                </div>

                <div className="flex flex-col gap-4 min-w-0 md:flex-1">
                  <Eyebrow>{p.category}</Eyebrow>
                  <h3 className="font-headline font-bold tracking-tight text-2xl md:text-[32px] leading-tight text-[#F8F8F8]">
                    {p.title}
                  </h3>
                  <Label>{p.label}</Label>
                  {p.description ? (
                    <p className="text-[#a9b8b8] font-light leading-relaxed line-clamp-6">
                      {p.description[0]}
                    </p>
                  ) : (
                    <CopyPlaceholder />
                  )}
                  {p.tags && <Tags tags={p.tags} />}
                  <button
                    type="button"
                    onClick={() => setOpen(p)}
                    className="mt-2 w-fit font-mono text-[11px] uppercase tracking-widest text-secondary hover:text-[#b7ece2] transition-colors"
                  >
                    View project <span aria-hidden>→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── All projects, one section per category ─────────────────── */}
      <section id="all" className="scroll-mt-28 px-6 md:px-12 pt-16">
        <div className="max-w-7xl mx-auto">
          <SectionHeading>All projects</SectionHeading>
          <p className="mt-5 text-[#909090] font-light">
            {portfolio.length} projects in {SECTIONS.length} groups. Click any
            project for the video and write-up.
          </p>
          <nav aria-label="Project sections" className="mt-8 flex flex-wrap gap-2.5">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full text-sm font-medium border border-[#007668]/60 text-[#cfe6e2] hover:border-secondary hover:text-white transition-colors"
              >
                {s.heading}
                <span className="text-[#7d9a98]">{byCategory(s.category).length}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {SECTIONS.map((s) => (
        <CategorySection key={s.id} section={s} onOpen={setOpen} />
      ))}
      <div className="pb-28" />

      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </>
  );
}

// ── Detail view ────────────────────────────────────────────────────────────

function ProjectDialog({
  project,
  onClose,
}: {
  project: PortfolioProject | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // Native <dialog>: top layer (above the fixed navbar), focus trap and Esc
  // come for free. We only add a scroll lock on the page behind it.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!project && d.open) {
      d.close();
    }
  }, [project]);

  const handleClose = () => {
    document.documentElement.style.overflow = "";
    onClose();
  };

  return (
    <dialog
      ref={ref}
      onClose={handleClose}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      aria-label={project?.title}
      className="m-auto w-[min(1000px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-[#007668]/40 bg-[#0b0f0f] p-0 text-on-surface backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      {project && (
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 md:px-7 h-14 bg-[#0b0f0f]/95 backdrop-blur border-b border-white/[0.07]">
            <Eyebrow>{project.category}</Eyebrow>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#9a9a9a] hover:text-white border border-white/15 hover:border-white/40 rounded-full px-4 h-9 transition-colors"
            >
              Close <span aria-hidden>✕</span>
            </button>
          </div>

          <DetailMedia project={project} />
          {project.caption && (
            <div className="px-5 md:px-7 pt-3">
              <Caption>{project.caption}</Caption>
            </div>
          )}

          <div className="px-5 md:px-7 pt-6 pb-8 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline font-bold tracking-tight text-2xl md:text-3xl text-[#F8F8F8]">
                {project.title}
              </h2>
              <Label>{project.label}</Label>
            </div>
            {project.description ? (
              project.description.map((para, i) => (
                <p key={i} className="text-[#a9b8b8] font-light leading-relaxed">
                  {para}
                </p>
              ))
            ) : (
              <CopyPlaceholder />
            )}
            {project.tags && <Tags tags={project.tags} />}
            {project.link && (
              <a
                href={project.link.href}
                {...(project.link.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="w-fit font-mono text-[11px] uppercase tracking-widest text-secondary hover:text-[#b7ece2] transition-colors"
              >
                {project.link.label} <span aria-hidden>→</span>
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

function DetailMedia({ project }: { project: PortfolioProject }) {
  if (project.youtube) {
    return (
      <div className="relative aspect-video bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${project.youtube}?rel=0`}
          title={`${project.title} video`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }
  if (project.media.kind === "video") {
    return (
      <div className="relative bg-black flex justify-center">
        <video
          src={project.media.src}
          poster={project.media.poster}
          autoPlay
          muted
          loop
          playsInline
          controls
          className="max-h-[60dvh] w-auto max-w-full"
        />
      </div>
    );
  }
  return (
    <div className="relative aspect-[16/10] bg-black">
      <MediaFrame media={project.media} fit="contain" sizes="1000px" />
    </div>
  );
}

// ── Bits ───────────────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-headline font-bold tracking-tight text-3xl md:text-[40px] text-[#F8F8F8]">
        {children}
      </h2>
      <div className="mt-3 h-1 w-[72px] rounded-full bg-linear-to-r from-secondary to-[#007668]" />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[11px] tracking-widest uppercase text-secondary">
      {children}
    </span>
  );
}

/** Who the project was for and when. */
function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`text-[13px] leading-snug text-[#7d9a98] ${className}`}>{children}</span>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] uppercase tracking-widest text-[#8a8a8a]">
      {children}
    </span>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <li
          key={t}
          className="text-[12px] px-2.5 py-1 rounded-full border border-[#007668]/60 text-[#cfe6e2]"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Marked on purpose: no write-up exists yet, so nothing is invented here. */
function CopyPlaceholder() {
  return (
    <p className="border border-dashed border-[#ffb4ab]/60 rounded-lg px-4 py-3 font-mono text-[12px] leading-relaxed text-[#ffb4ab]">
      PLACEHOLDER: write-up needed for this project.
    </p>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  SECTIONS,
  featured,
  portfolio,
  type Category,
  type PortfolioProject,
} from "@/data/portfolio";
import MediaFrame from "./MediaFrame";
import { SectionMark } from "./PortfolioExtras";

const byCategory = (c: Category) => portfolio.filter((p) => p.category === c);
/** Section id for a category; `data-cat` gives each section its own colour. */
const catId = (c: Category) => SECTIONS.find((s) => s.category === c)?.id;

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
    <section
      id={section.id}
      data-cat={section.id}
      className="scroll-mt-24 px-6 md:px-12 pt-20 md:pt-28"
    >
      <div className={`${shape.max} mx-auto`}>
        <div className="pf-reveal text-center">
          <h2 className="pf-head text-4xl sm:text-5xl md:text-6xl leading-none">
            <SectionMark id={section.id} />
            {section.heading}
          </h2>
          <div className="pf-rule-wide mt-5 md:mt-6 w-full" />
          <p className="pf-body mt-5">Click any project for more information.</p>
        </div>

        <ul className={`mt-10 md:mt-14 grid ${shape.grid} gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14`}>
          {byCategory(section.category).map((p) => (
            <li key={p.slug} className="pf-reveal">
              <button
                type="button"
                onClick={() => onOpen(p)}
                className="group w-full flex flex-col items-center gap-4"
              >
                <div
                  className={`pf-frame relative w-full ${shape.aspect} overflow-hidden group-hover:-translate-y-1`}
                >
                  <MediaFrame
                    media={p.media}
                    fit="cover"
                    sizes="(min-width: 768px) 33vw, 50vw"
                  />
                </div>
                <span className="flex flex-col items-center gap-1.5">
                  {p.caption && <Caption>{p.caption}</Caption>}
                  <span className="pf-head text-center text-base md:text-xl leading-snug">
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
                data-cat={catId(p.category)}
                className={`pf-reveal flex flex-col gap-6 md:gap-12 md:items-center ${
                  i % 2 ? "md:flex-row-reverse" : "md:flex-row"
                }`}
              >
                <div className="w-full md:w-[56%] shrink-0 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOpen(p)}
                    aria-label={`Open ${p.title}`}
                    className="pf-frame pf-frame-lg pf-tilt group relative w-full aspect-[16/10] overflow-hidden"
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
                  <span aria-hidden className="pf-num">
                    {String(i + 1).padStart(2, "0")}.
                  </span>
                  <Eyebrow>{p.category}</Eyebrow>
                  <h3 className="pf-head text-2xl md:text-[32px] leading-tight">
                    {p.title}
                  </h3>
                  <Label>{p.label}</Label>
                  {p.description ? (
                    <p className="pf-body leading-relaxed line-clamp-6">
                      {p.description[0]}
                    </p>
                  ) : (
                    <CopyPlaceholder />
                  )}
                  {p.tags && <Tags tags={p.tags} />}
                  <button
                    type="button"
                    onClick={() => setOpen(p)}
                    className="pf-link mt-2 w-fit"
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
          <p className="pf-body mt-5">
            {portfolio.length} projects in {SECTIONS.length} groups. Click any
            project for the video and write-up.
          </p>
          <nav aria-label="Project sections" className="mt-8 flex flex-wrap gap-2.5">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                data-cat={s.id}
                className="pf-pill pf-magnet inline-flex items-center gap-2 min-h-11 px-5 text-sm font-medium"
              >
                {s.heading}
                <span className="pf-pill-count">{byCategory(s.category).length}</span>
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
      data-cat={project ? catId(project.category) : undefined}
      className="pf-dialog m-auto w-[min(1000px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-y-auto p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      {project && (
        <div>
          <div className="pf-dialog-bar sticky top-0 z-10 flex items-center justify-between gap-4 px-5 md:px-7 h-14 backdrop-blur">
            <Eyebrow>{project.category}</Eyebrow>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="pf-pill pf-navlink inline-flex items-center gap-2 px-4 h-9"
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
              <h2 className="pf-head text-2xl md:text-3xl">
                {project.title}
              </h2>
              <Label>{project.label}</Label>
            </div>
            {project.description ? (
              project.description.map((para, i) => (
                <p key={i} className="pf-body leading-relaxed">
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
                className="pf-link w-fit"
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
  if (project.detailExtra && project.mediaSize && project.media.kind === "image") {
    // Two images side by side at the same height: each column's share of the
    // width is its aspect ratio. They stack on a phone.
    const pair = [{ ...project.media, ...project.mediaSize }, project.detailExtra];
    return (
      <div
        className="grid gap-px bg-black md:[grid-template-columns:var(--cols)]"
        style={{ "--cols": pair.map((m) => `${m.width / m.height}fr`).join(" ") } as React.CSSProperties}
      >
        {pair.map((m) => (
          <Image
            key={m.src}
            src={m.src}
            alt={m.alt}
            width={m.width}
            height={m.height}
            sizes="(min-width: 768px) 660px, 100vw"
            className="h-auto w-full"
          />
        ))}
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
      <h2 className="pf-head text-3xl md:text-[40px]">
        {children}
      </h2>
      <div className="pf-rule mt-3 w-[72px]" />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="pf-label">
      {children}
    </span>
  );
}

/** Who the project was for and when. */
function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`pf-muted text-[13px] leading-snug ${className}`}>{children}</span>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <span className="pf-caption">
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
          className="pf-tag text-[12px] px-2.5 py-1"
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

"use client";

import { useEffect, useRef, useState } from "react";
import type { Project, Deployment, Shot } from "@/data/work";
import BrowserFrame from "./BrowserFrame";

const ACCENT = "#1a6878";

/**
 * Screenshots carry a ~1.67% black margin either side, so text sitting beneath
 * one is indented to match the visible page rather than the file's edge.
 */
const SHOT_INSET = "1.67%";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="block font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a] mb-4">
      {children}
    </span>
  );
}

function WhatWeDid({ project }: { project: Project }) {
  return (
    <div>
      <SectionLabel>What we did</SectionLabel>
      <ul className="flex flex-col gap-3">
        {project.role.map((r) => (
          <li key={r} className="flex gap-3.5">
            <span
              aria-hidden
              className="mt-2 w-1 h-1 shrink-0"
              style={{ backgroundColor: ACCENT }}
            />
            <span className="text-[#8a8a8a] font-light text-[15px] leading-relaxed">
              {r}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BuiltWith({ project }: { project: Project }) {
  return (
    <div>
      <SectionLabel>Built with</SectionLabel>
      <div className="flex flex-wrap gap-2">
        {project.stack.map((s) => (
          <span
            key={s}
            className="font-mono text-[11px] uppercase tracking-wider text-[#909090] border border-white/[0.08] px-2.5 py-1.5"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A screenshot with its copy underneath, indented to line up with the image. */
function ShotBlock({
  shot,
  heading,
  body,
  detail,
  priority = false,
}: {
  shot?: Shot;
  heading?: string;
  body: string;
  detail?: string;
  priority?: boolean;
}) {
  return (
    <div>
      {shot && (
        <BrowserFrame
          shot={shot}
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 60vw"
        />
      )}
      <div
        className="mt-6"
        style={
          shot
            ? { paddingLeft: SHOT_INSET, paddingRight: SHOT_INSET }
            : undefined
        }
      >
        {heading && (
          <h3 className="font-headline font-black tracking-tighter uppercase metal-text text-xl md:text-2xl mb-3">
            {heading}
          </h3>
        )}
        <p className="text-[#8a8a8a] font-light leading-relaxed">{body}</p>
        {detail && (
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#8a8a8a] border-l border-white/[0.08] pl-4">
            {detail}
          </p>
        )}
      </div>
    </div>
  );
}

function DeploymentCard({ deployment }: { deployment: Deployment }) {
  return (
    <div className="bg-[#141414] border border-white/[0.07] p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div>
          <SectionLabel>Enterprise deployment</SectionLabel>
          <h4 className="font-headline font-black tracking-tighter uppercase metal-text text-2xl">
            {deployment.name}
          </h4>
        </div>
        <a
          href={deployment.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hero-btn-secondary font-mono text-[11px] tracking-wider text-[#909090] break-all"
        >
          {deployment.urlLabel} <span aria-hidden>↗</span>
        </a>
      </div>

      <p className="text-[#8a8a8a] font-light leading-relaxed max-w-3xl mb-7">
        {deployment.blurb}
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        {deployment.shots.map((s) => (
          <figure key={s.id}>
            <BrowserFrame shot={s} sizes="(max-width: 768px) 100vw, 45vw" />
            <figcaption
              className="mt-3 text-[#909090] font-light text-[13px] leading-relaxed"
              style={{ paddingLeft: SHOT_INSET }}
            >
              {s.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/** Scroll affordance for the pinned column — it isn't obvious it scrolls. */
function ScrollHint({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) {
  const [atEnd, setAtEnd] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const check = () => {
      const more = el.scrollHeight - el.scrollTop - el.clientHeight > 24;
      setAtEnd(!more);
    };
    check();
    el.addEventListener("scroll", check);
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [containerRef]);

  if (atEnd) return null;

  return (
    <div className="hidden lg:flex pointer-events-none sticky bottom-0 h-16 items-end justify-center">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(11,11,11,0) 0%, rgba(11,11,11,0.95) 75%)",
        }}
      />
      <span
        aria-hidden
        className="relative mb-1 font-mono text-[16px] leading-none text-[#7cd6c5] animate-bounce"
      >
        ⌄
      </span>
    </div>
  );
}

/**
 * The case-study body: images scroll on the right while the summary, "What we
 * did" and "Built with" stay pinned on the left, so the credentials never leave
 * the screen.
 */
export function Body({ project }: { project: Project }) {
  const asideRef = useRef<HTMLElement>(null);

  return (
    <>
      <div className="grid lg:grid-cols-[minmax(0,340px)_1fr] gap-10 lg:gap-16 mt-8">
        <aside
          ref={asideRef}
          className="lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto flex flex-col gap-9"
        >
          <p className="text-[#8a8a8a] font-light text-[15px] leading-relaxed">
            {project.summary}
          </p>
          <WhatWeDid project={project} />
          <BuiltWith project={project} />
          <ScrollHint containerRef={asideRef} />
        </aside>

        <div className="flex flex-col gap-14 min-w-0">
          {/* The card's cover leads, so the popup opens on the image they clicked */}
          <ShotBlock
            shot={project.cover}
            heading={project.coverHeading}
            body={project.cover.caption}
            priority
          />

          {project.beats.map((beat) => (
            <ShotBlock
              key={beat.heading}
              shot={beat.shot}
              heading={beat.heading}
              body={beat.body}
              detail={beat.detail}
            />
          ))}
        </div>
      </div>

      {project.deployments && (
        <div className="mt-20">
          <div className="mb-9 max-w-3xl">
            <SectionLabel>Running in the wild</SectionLabel>
            <h3 className="font-headline font-black tracking-tighter uppercase metal-text text-2xl md:text-4xl mb-4">
              Live inside their sites
            </h3>
            <p className="text-[#8a8a8a] font-light leading-relaxed">
              National brands running the platform on their own domains, under
              their own branding. It promotes their content to their readers,
              pulls people deeper into the work they publish, and sends them on
              to the pages the client wants them reading.
            </p>
          </div>
          <div className="flex flex-col gap-7">
            {project.deployments.map((d) => (
              <DeploymentCard key={d.name} deployment={d} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import type { Project } from "@/data/work";
import ProjectRow from "./ProjectRow";
import ProjectOverlay from "./ProjectOverlay";

const PROJECT_PARAM = "project";

/**
 * The work index. Clicking a card opens the full case study as a layer over the
 * page — there is no separate case-study route. The open project is reflected in
 * `?project=<slug>` via replaceState, so the page stays static and the URL is
 * still shareable.
 */
export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const project = openSlug
    ? projects.find((p) => p.slug === openSlug) ?? null
    : null;

  const syncUrl = useCallback((slug: string | null) => {
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set(PROJECT_PARAM, slug);
    else url.searchParams.delete(PROJECT_PARAM);
    window.history.replaceState(null, "", url.toString());
  }, []);

  // Honour a shared deep link.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get(PROJECT_PARAM);
    if (slug && projects.some((p) => p.slug === slug)) setOpenSlug(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock the page behind the overlay.
  useEffect(() => {
    if (!openSlug) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [openSlug]);

  const open = useCallback(
    (slug: string) => {
      setOpenSlug(slug);
      syncUrl(slug);
    },
    [syncUrl]
  );

  const close = useCallback(() => {
    setOpenSlug(null);
    syncUrl(null);
  }, [syncUrl]);

  return (
    <>
      <div className="w-full flex flex-col gap-10 md:gap-16">
        {projects.map((p, i) => (
          <ProjectRow
            key={p.slug}
            project={p}
            index={i}
            onOpen={() => open(p.slug)}
          />
        ))}
      </div>

      {project && (
        <ProjectOverlay project={project} onClose={close} />
      )}
    </>
  );
}

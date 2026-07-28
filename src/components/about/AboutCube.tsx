"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

// ssr:false isn't allowed from a Server Component, so the dynamic import lives
// in this thin client wrapper.
const DotCube = dynamic(() => import("@/components/DotCube"), { ssr: false });

const QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/**
 * Desktop only. The cube is a continuously animating canvas, which is a poor
 * trade on a phone: it burns battery for decoration and pushes the copy down
 * the page. Not rendered at all below the breakpoint rather than hidden with
 * CSS, so it never mounts.
 */
export default function AboutCube() {
  const isDesktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );

  if (!isDesktop) return null;

  return <DotCube className="w-full h-[420px] md:h-[560px]" />;
}

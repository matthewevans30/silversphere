"use client";

import dynamic from "next/dynamic";

// ssr:false isn't allowed from a Server Component, so the dynamic import lives
// in this thin client wrapper.
const DotCube = dynamic(() => import("@/components/DotCube"), { ssr: false });

export default function AboutCube() {
  return <DotCube className="w-full h-[420px] md:h-[560px]" />;
}

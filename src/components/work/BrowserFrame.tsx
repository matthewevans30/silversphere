import Image from "next/image";
import type { Shot } from "@/data/work";
import { workImageVersions } from "@/data/workImageVersions";

/**
 * Appends a content hash so a replaced screenshot gets a new URL. Without it the
 * path is unchanged and browsers keep serving the previously cached bytes.
 */
function versioned(src: string) {
  const v = workImageVersions[src];
  return v ? `${src}?v=${v}` : src;
}

/**
 * Presents a screenshot the way it actually appeared.
 *
 * Cropped screenshots get a synthetic chrome bar on top — its rounded top
 * corners meet the image's own rounded bottom corners, so the assembly reads as
 * one window. Shots captured with real chrome, and pre-rendered device mockups,
 * are left alone.
 */
export default function BrowserFrame({
  shot,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 60vw",
  className = "",
}: {
  shot: Shot;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const image = (
    <Image
      src={versioned(shot.src)}
      alt={shot.alt}
      width={shot.portrait ? 1100 : 2400}
      height={shot.portrait ? 2089 : 1291}
      sizes={sizes}
      priority={priority}
      className="block w-full h-auto"
    />
  );

  // Phone mockups are tall; left unconstrained they dwarf everything around them.
  if (shot.portrait) {
    return (
      <div className={`max-w-[220px] ${className}`}>{image}</div>
    );
  }

  if (shot.frame !== "browser") {
    return <div className={className}>{image}</div>;
  }

  // The screenshots carry a ~1.67% black margin either side (the window's own
  // rounded edge), so the bar is inset to line up with the visible page rather
  // than overhanging it.
  return (
    <div className={className}>
      <div
        className="flex items-center gap-2 h-9 px-3.5 rounded-t-lg bg-[#232323] border-b border-black/40"
        style={{ marginLeft: "1.67%", marginRight: "1.67%" }}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
        <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
        <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
        {shot.browserUrl && (
          <span className="ml-3 flex-1 truncate rounded bg-[#151515] px-3 py-1 font-mono text-[11px] text-[#909090]">
            {shot.browserUrl}
          </span>
        )}
      </div>
      {image}
    </div>
  );
}

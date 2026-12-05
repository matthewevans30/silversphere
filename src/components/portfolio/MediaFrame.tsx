import Image from "next/image";
import type { Media } from "@/data/portfolio";
import LoopVideo from "./LoopVideo";

/**
 * - "cover": fills the box, cropping as needed (grid cards).
 * - "contain": the whole frame is shown over a blurred copy of itself, so the
 *   small square and portrait source GIFs sit well in a wide box.
 */
export default function MediaFrame({
  media,
  fit,
  sizes,
}: {
  media: Media;
  fit: "cover" | "contain";
  sizes: string;
}) {
  if (media.kind === "none") return <MediaPlaceholder />;

  const still = media.kind === "video" ? media.poster : media.src;
  const alt = media.kind === "image" ? media.alt : "";
  const objectFit = fit === "cover" ? "object-cover" : "object-contain";

  return (
    <div className="absolute inset-0">
      {fit === "contain" && (
        <Image
          src={still}
          alt=""
          fill
          sizes="10vw"
          className="object-cover scale-110 blur-2xl opacity-50"
        />
      )}
      {media.kind === "video" ? (
        <LoopVideo
          src={media.src}
          poster={media.poster}
          className={`absolute inset-0 h-full w-full ${objectFit}`}
        />
      ) : (
        <Image src={media.src} alt={alt} fill sizes={sizes} className={objectFit} />
      )}
    </div>
  );
}

/** Marked on purpose: these slots need real footage before the page goes live. */
export function MediaPlaceholder() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#00363a]/30 border-2 border-dashed border-[#ffb4ab]/60">
      <span className="font-mono text-[11px] uppercase tracking-widest text-[#ffb4ab] text-center px-4">
        Placeholder · media needed
      </span>
    </div>
  );
}

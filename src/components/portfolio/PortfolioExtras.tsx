import type { CSSProperties } from "react";
import { portfolio } from "@/data/portfolio";

/**
 * Decorations for /portfolio. Each one is shown or animated by CSS while its
 * effect name is in data-fx (see the "Effects" part of portfolio.css), so
 * none of them need client-side code.
 */

/** Headline whose words rise from behind a clip, one after another ("words"). */
export function RiseText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="pf-word">
            <span style={{ animationDelay: `${0.15 + i * 0.07}s` }}>{w}</span>
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </>
  );
}

/** Small shape before a section title, in the section's colour ("shapes"). */
export function SectionMark({ id }: { id: string }) {
  const shape = {
    "ai-and-product": (
      <g stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
        {[0, 45, 90, 135].map((a) => (
          <line key={a} x1="16" y1="3" x2="16" y2="29" transform={`rotate(${a} 16 16)`} />
        ))}
      </g>
    ),
    "client-websites": <path d="M3 29 A26 26 0 0 1 29 3 L29 29 Z" fill="currentColor" />,
    unity: <circle cx="16" cy="16" r="13" fill="currentColor" />,
    "8th-wall": <path d="M16 4 L30 28 L2 28 Z" fill="currentColor" />,
    "meta-spark": <path d="M2 23 A14 14 0 0 1 30 23 Z" fill="currentColor" />,
  }[id];
  if (!shape) return null;
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="pf-mark mr-[0.3em] h-[0.62em] w-[0.62em] align-baseline">
      {shape}
    </svg>
  );
}

// Tags that name the same tool twice; the ribbon keeps the first spelling.
const SAME_TOOL: Record<string, string> = {
  Postgres: "PostgreSQL",
  "Neon Postgres": "PostgreSQL",
  "OpenAI API": "OpenAI",
  "Node / Express": "Node.js",
  Express: "Node.js",
  SCSS: "SASS",
};
const TOOLS = [
  ...new Set(portfolio.flatMap((p) => p.tags ?? []).map((t) => SAME_TOOL[t] ?? t)),
];

/** A slow ribbon of every tool tagged on a project ("marquee"). */
export function ToolsRibbon() {
  return (
    <div className="pf-marquee relative" aria-label="Tools used across these projects">
      <div className="pf-marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex" aria-hidden={copy === 1}>
            {TOOLS.map((t) => (
              <li key={t} className="pf-marquee-item">
                {t}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

// Dash lengths as a percentage of the border's length, longest (the tail) first.
const BEAM_DASHES = [13, 9, 5.5, 2.5];

/**
 * A comet of light that laps the border of its (position: relative) parent
 * ("beam"). The rect's length is normalised to 100, so each dash starts one
 * dash-length in and moves exactly one lap.
 */
export function Beam() {
  return (
    <svg aria-hidden className="pf-beam">
      {BEAM_DASHES.map((len) => (
        <rect
          key={len}
          pathLength={100}
          style={
            {
              strokeDasharray: `${len} ${100 - len}`,
              "--from": len,
              "--to": len - 100,
            } as CSSProperties
          }
        />
      ))}
    </svg>
  );
}

import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://silversphere.tech";

/** Public marketing pages only — internal tooling is excluded in robots.ts. */
const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/work", priority: 0.9 },
  { path: "/about", priority: 0.8 },
  { path: "/contact", priority: 0.8 },
  { path: "/events", priority: 0.6 },
  { path: "/seminar", priority: 0.5 },
  { path: "/portfolio", priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, priority }) => ({
    url: `${SITE}${path}`,
    changeFrequency: "monthly" as const,
    priority,
  }));
}

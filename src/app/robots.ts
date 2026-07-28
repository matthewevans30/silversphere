import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://silversphere.tech";

/**
 * Internal tooling and one-off utility routes. These are working pages — brand
 * references, the sphere/poster generators, event handouts, list management —
 * and shouldn't surface in search results alongside the real marketing pages.
 *
 * Each of these also sets `robots: { index: false }` in its own metadata, since
 * Disallow only stops crawling: a page linked from elsewhere can still be
 * indexed without being fetched. Belt and braces.
 */
const INTERNAL = [
  "/brand",
  "/logo",
  "/poster",
  "/halftone",
  "/calendar",
  "/subscribe",
  "/unsubscribe",
  "/handout",
  "/handout/files",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: INTERNAL,
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}

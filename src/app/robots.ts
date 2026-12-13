import type { MetadataRoute } from "next";
import { SITE } from "@/site";

// Rift Compare's list of bulk crawlers that send nobody (DECISIONS.md there,
// "Vercel cost"). Google, Bing, the AI answer engines, AhrefsBot and
// SemrushBot stay allowed.
// META AI IS ALLOWED (owner, 2026-12-13: "we need to get visitors from gemini, claude, muse, grok, etc. as well"). Meta's crawler
// (meta-externalagent) feeds Meta AI and its Muse agent, which already send us visitors (l.meta.ai in Vercel's referrers) while
// it was blocked here for cost since 2026-10. It is a heavy crawler, so where a site has a long tail of card pages it keeps
// off those (each fetch there is a billed render) and reads everything a buyer acts on: sealed, product, set and guide pages.
const BLOCKED_BOTS = [
  "Bytespider",
  "MJ12bot", "DotBot", "PetalBot", "DataForSeoBot", "BLEXBot", "Barkrowler", "serpstatbot", "SeekportBot", "ImagesiftBot", "Timpibot",
];
// No sitemap URL carries a query; the longest rule wins, so these beat "/*?".
// A shared link (utm_source=share, lib/share-link.ts) too: X and Reddit fetch its preview and obey robots.txt.
const QUERY_ALLOWS = ["/_next/", "/*opengraph-image", "/icon", "/apple-icon", "/*utm_source=share"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ["/", ...QUERY_ALLOWS], disallow: ["/api/", "/admin", "/search", "/*?"] },
      { userAgent: BLOCKED_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}

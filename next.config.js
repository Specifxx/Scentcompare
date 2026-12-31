/** @type {import('next').NextConfig} */
// Cost notes (DECISIONS.md "A fully static site"): every page is prerendered at
// the day's one [deploy] build from the committed data/, so a visit is a CDN
// file, never a function. The only function is eBay's account-deletion hook.
const { readHubRedirects } = require("./retired-hub-redirects");

module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Store photos are hotlinked from the stores' CDNs at the size we ask for;
  // Vercel image optimisation is billed per source image, so it stays off.
  images: { unoptimized: true },
  // Product pages and quick-view files outside the prebuilt top 500 render on their
  // first request (DECISIONS.md 2026-11-06), so those functions must carry the data
  // they read: data.ts and ratings.ts read data/public, PriceTable data/amazon-live.
  // Without it data.ts's loader falls back to empty and every such page is a 404.
  experimental: {
    outputFileTracingIncludes: {
      "/product/[slug]": ["./data/public/**", "./data/amazon-live/**"],
      "/q/[slug]": ["./data/public/**", "./data/amazon-live/**"],
      "/h/[slug]": ["./data/public/**"],
    },
  },
  // The shared account and alert service, on THIS site's own address (owner, 2026-11-19: sign-in never sends a visitor to another
  // site). Vercel proxies these three paths to the service; the browser's address bar never leaves this site. Only these paths.
  async rewrites() {
    return [
      // The Gold tools' daily files (lib/gold-file.ts): this public repo's own main branch, so a member's list is new every day although
      // the site is released once a week. The path stays this site's own.
      { source: "/api/gold/:market(US|UK|CA|AU|NZ|EU)", destination: "https://raw.githubusercontent.com/Specifxx/Scentcompare/main/data/gold/gold-:market.json" },
      { source: "/account-service/alerts/:path(confirm|manage|unsubscribe)", destination: "https://riftcompare.com/api/sister-alerts/:path" },
      { source: "/account-service/oauth/:provider(google|discord)", destination: "https://riftcompare.com/api/sister-premium/oauth/:provider" },
      { source: "/account-service/oauth/:provider(google|discord)/callback", destination: "https://riftcompare.com/api/auth/oauth/:provider/callback" },
    ];
  },
  // Brand, note, "smells like" and category /page/<n> URLs that were pages once and are not now (retired-hub-redirects.js):
  // a real 308 to their index at the edge, a handful of rules. Nothing else is redirected here.
  async redirects() {
    return [
      // The Vercel project aliases scentcompare.vercel.app and scentcompare-pi.vercel.app (the real one, AEO audit 18 Dec) 308 to https://scentcompare.app (2026-12-14, AEO research: Google listed
      // mtgcompare.vercel.app beside mtgcompare.app). Only the project's own alias: deployment URLs keep serving for the deploy
      // probes, and /api/* is left alone so a webhook or eBay POST is never sent through a redirect.
      { source: "/", has: [{ type: "host", value: "(?:scentcompare|scentcompare-pi)\\.vercel\\.app" }], destination: "https://scentcompare.app/", permanent: true },
      { source: "/:path((?!api/).+)", has: [{ type: "host", value: "(?:scentcompare|scentcompare-pi)\\.vercel\\.app" }], destination: "https://scentcompare.app/:path", permanent: true },
      ...readHubRedirects(),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // The quick view's JSON (one per product) is data for the pop-up, never a page to rank: robots.txt cannot hold it
      // back (no query to match), so the header does. The product page is the one URL for each product.
      { source: "/q/:slug*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/h/:slug*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

// Traffic gate (owner, 19 Dec 2026): ads and pop-ups by consistent daily visitors, read once at build (traffic-gate.cjs).
const { trafficGateEnv } = require("./traffic-gate.cjs");
const trafficGateBase = module.exports;
module.exports = async (...args) => {
  const base = typeof trafficGateBase === "function" ? await trafficGateBase(...args) : trafficGateBase;
  const env = await trafficGateEnv("scent");
  return { ...base, env: { ...(base.env || {}), ...env } };
};
// Tests and scripts that read the config's fields directly (redirects, headers) still find them.
if (typeof trafficGateBase === "object") Object.assign(module.exports, trafficGateBase);

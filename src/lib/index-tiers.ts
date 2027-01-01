// Which product pages ask to be indexed (and go in the sitemap). Family lesson
// (seo-split-pages, index tiers on MTG/Dex Compare): thin pages dilute a new
// domain, so a page earns its place by being worth landing on.
//   indexed: some region has 2+ stores AND someone can order it today
//   noindex, follow: everything sold out everywhere (the page stays for visitors)
//   sitemap (first tier, 2026-11-03): indexed AND widely stocked, i.e. 3+ stores in
//     one region or 2+ stores in two regions. Stores stock what sells, so this is the
//     demand proxy until Search Console has data. Products outside it stay indexable
//     and linked from their category and brand pages; only the sitemap leaves them
//     out. Widen it (inSitemap -> isIndexable) once Search Console shows it indexed.
import { SITE } from "@/site";
import { hypeOf, isHot } from "./hype";
import type { Product } from "./types";

export function isIndexable(f: Product): boolean {
  const orderable = Object.values(f.offers).some((o) => o?.some((x) => x.st !== "out"));
  const compared = Object.values(f.offers).some((o) => (o?.length ?? 0) >= SITE.minStoresPerRegion);
  return orderable && compared;
}

/**
 * Which indexable pages actually ask Google to index them (2026-11-19, after the November core update took the site to
 * near-zero impressions): the PREBUILT_PRODUCTS most widely stocked products, plus every product page Search Console
 * shows people finding (search-demand.json: a click or 10+ impressions in 56 days). 4,500 near-identical product pages
 * asked to be indexed and Google showed 1,020 of them; the rest stay live for visitors and linked, `noindex, follow`.
 * DECISIONS.md, 2026-11-19 "Index only the core and what search already finds".
 */
export function asksToBeIndexed(f: Product, core: ReadonlySet<string>, demand: ReadonlySet<string>): boolean {
  return isIndexable(f) && (core.has(f.slug) || demand.has(f.slug));
}

/** The first sitemap tier: indexable and stocked widely (DECISIONS.md 2026-11-03). */
export function inSitemap(f: Product): boolean {
  if (!isIndexable(f)) return false;
  const counts = Object.values(f.offers).map((o) => o?.length ?? 0);
  return counts.some((n) => n >= 3) || counts.filter((n) => n >= SITE.minStoresPerRegion).length >= 2;
}

/** How many product pages (and quick-view files) the daily build writes (DECISIONS.md 2026-11-06, "Build only the
 *  top product pages"). The rest render on their first visit and are kept until the next release. */
export const PREBUILT_PRODUCTS = 500;

/** The products prerendered at build: the most widely stocked in the sitemap tier. */
export function prebuiltProducts(all: Product[]): Product[] {
  const stores = (f: Product) => Object.values(f.offers).reduce((n, o) => n + (o?.length ?? 0), 0);
  // What is hot now first (owner, 2026-12-07; lib/hype-score.ts): a hot product that two stores sell is built, listed in the
  // sitemap and asks to be indexed ahead of a widely stocked one nobody is looking for.
  return all
    .filter((f) => inSitemap(f) || (isHot(f) && isIndexable(f)))
    .sort((a, b) => hypeOf(b) - hypeOf(a) || stores(b) - stores(a) || a.slug.localeCompare(b.slug))
    .slice(0, PREBUILT_PRODUCTS);
}

/** Product pages the sitemap lists (SEO audit 2026-11-07, DECISIONS.md "The sitemap lists a lean core"): the most
 *  widely stocked of the prebuilt pages. The rest stay indexable and linked from their category and brand pages; only
 *  the sitemap leaves them out, so a young domain's crawl goes to pages worth ranking. Widen once Search Console shows
 *  the core mostly indexed. */
export const SITEMAP_PRODUCTS = 300;

export function sitemapProducts(all: Product[]): Product[] {
  return prebuiltProducts(all).slice(0, SITEMAP_PRODUCTS);
}

/**
 * LESS IS MORE (owner, 2026-12-31: "lets cut down on stuff to make our SEO better - less is more"; DECISIONS.md). Of the 300 products the
 * sitemap listed, Google had shown 28 in 90 days. It is asked to read GOOGLE_PRODUCTS of them, the most widely stocked (not today's hype, which
 * reorders weekly), plus every product search already finds. The other indexed products and the "smells like" pages (40 listed, no clicks) say
 * noindex to Google by name only: they stay live, linked and open to Bing, ChatGPT and the others, and IndexNow still sends them.
 * To undo it: GOOGLE_CORE_ONLY = false.
 */
export const GOOGLE_CORE_ONLY: boolean = true;
export const GOOGLE_PRODUCTS = 150;
// "none" is Google's own word for noindex, nofollow, and it is written that way on purpose (2027-01-01): Brave, whose search answers for
// Claude, finds pages through its browser and drops any page whose <head> holds the letters "noindex", whoever they are addressed to
// (brave/web-discovery-project, "no-index check"). So never spell it out here. DECISIONS.md, 2027-01-01.
export const NOT_FOR_GOOGLE = { index: true, follow: true, googleBot: "none" };

export function googleProducts(all: Product[]): Product[] {
  if (!GOOGLE_CORE_ONLY) return sitemapProducts(all);
  const stores = (f: Product) => Object.values(f.offers).reduce((n, o) => n + (o?.length ?? 0), 0);
  return [...prebuiltProducts(all)].sort((a, b) => stores(b) - stores(a) || a.slug.localeCompare(b.slug)).slice(0, GOOGLE_PRODUCTS);
}

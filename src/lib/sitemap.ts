import { codeStoreIndexable, codeStorePages } from "./codes-page";
import { CATEGORIES, SITE } from "@/site";
import { getBrands, getHistory, getMeta, getProducts, smellsLikePages } from "@/lib/data";
import { GOOGLE_CORE_ONLY, googleProducts, sitemapProducts } from "@/lib/index-tiers";
import { GUIDES } from "@/lib/guides";
import { LIVE_POSTS } from "@/content/blog";
import { withoutOffSeasonSales } from "@/lib/sale-seasons";
import { offeredToGoogle } from "@/lib/sitemap-rules";
import { dayToDate } from "@/lib/history";

// A lean core (SEO audit 2026-11-07, src/lib/index-tiers.ts sitemapProducts): hubs, guides, the
// SITEMAP_PRODUCTS most widely stocked products and the brands that carry one of them. Every other
// indexable product, brand and hub page (/<category>/page/N) stays live and linked; it just isn't
// advertised here. Sold-out products stay reachable but noindex, and out of here.
// Split into an index of parts (SEO audit 2026-11-03: one 10,405-URL file): `pages`, then products in chunks of
// PRODUCTS_PER_FILE, widely stocked first. Served by the static routes /sitemap.xml and /sitemaps/<part>.xml.
export interface SitemapUrl {
  url: string;
  lastModified?: string;
  priority: number;
}
/** "Smells like" pages in the sitemap (the lean core, SEO audit 2026-11-07: under 600 URLs in all). */
export const SITEMAP_SMELLS_LIKE = 40;
export const PRODUCTS_PER_FILE = 5000;
/** Products on one category hub page (CatHub's PER_PAGE). */
export const HUB_PER_PAGE = 48;

const updated = () => getMeta()?.updatedAt ?? new Date().toISOString();
// Pages whose words do not change with the day's prices carry no lastmod: dating them "today" on every release is the
// re-dating to look fresh that Google's guidance calls search-engine-first (search-engine-first audit, 2026-11-19).
const PROSE_PAGES = new Set(["/about", "/disclosure", "/how-we-pick-stores", "/list-your-store", "/creators", "/widgets", "/contact", "/terms", "/privacy"]);
// A product is dated the day its lowest price last moved, a brand by its newest product; guides, posts, note and "smells like" pages
// carry no date (2026-12-25: every address said "today", which teaches Google to ignore the date).
const u = (p: string, priority: number): SitemapUrl => ({ url: `${SITE.url}${p}`, ...(PROSE_PAGES.has(p) ? {} : { lastModified: updated() }), priority });
const dated = (p: string, priority: number, day?: string): SitemapUrl => ({ url: `${SITE.url}${p}`, ...(day ? { lastModified: day } : {}), priority });
function lastMoved(eans: string[]): string | undefined {
  const history = getHistory();
  const days = eans.flatMap((e) => Object.values(history[e] ?? {}).map((s) => s?.at(-1)?.[0] ?? 0));
  const last = Math.max(0, ...days);
  return last ? dayToDate(last) : undefined;
}

// THE SHORT LIST since 2026-12-31 (owner: "less is more"; GOOGLE_CORE_ONLY in lib/index-tiers.ts).
const coreProducts = () => googleProducts(getProducts());
const productUrls = () => coreProducts().map((f) => dated(`/product/${f.slug}`, 0.7, lastMoved([f.ean])));

export function sitemapParts(): string[] {
  const n = Math.ceil(productUrls().length / PRODUCTS_PER_FILE); // none before the first import
  return ["pages", ...Array.from({ length: n }, (_, i) => `products-${i + 1}`)];
}

export function sitemapPart(part: string): SitemapUrl[] | null {
  if (part === "pages") return pageUrls(coreProducts(), !GOOGLE_CORE_ONLY);
  const m = /^products-(\d+)$/.exec(part);
  if (!m) return null;
  const i = Number(m[1]) - 1;
  const chunk = productUrls().slice(i * PRODUCTS_PER_FILE, (i + 1) * PRODUCTS_PER_FILE);
  return chunk.length ? chunk : null;
}

/** The pages as they were offered before the short list: IndexNow sends the other engines all of them. */
export const allPageUrls = () => pageUrls([...sitemapProducts(getProducts()), ...coreProducts()], true);

/** Every URL Google is offered, in index order (tests). */
export const allSitemapUrls = () => sitemapParts().flatMap((p) => sitemapPart(p) ?? []);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function urlsetXml(urls: SitemapUrl[]): string {
  const rows = urls.map((x) => `<url><loc>${esc(x.url)}</loc>${x.lastModified ? `<lastmod>${esc(x.lastModified)}</lastmod>` : ""}<priority>${x.priority}</priority></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const rows = sitemapParts().map((p) => `<sitemap><loc>${SITE.url}/sitemaps/${p}.xml</loc><lastmod>${esc(updated())}</lastmod></sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</sitemapindex>\n`;
}

function pageUrls(products: ReturnType<typeof coreProducts>, smellsLike: boolean): SitemapUrl[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    u("/", 1),
    ...CATEGORIES.map((c) => u(`/${c.key}`, 0.9)),
    u("/compare-perfume-prices", 0.8),
    u("/popular", 0.8),
    u("/deals", 0.8),
    u("/black-friday", 0.8),
    u("/cyber-monday", 0.8),
    ...withoutOffSeasonSales(["/boxing-day", "/january-sales"], today).map((p) => u(p, 0.7)),
    u("/basket", 0.5),
    u("/new", 0.7),
    u("/brands", 0.8),
    ...((core) => getBrands().filter((b) => b.products.some((f) => core.has(f.slug))))(new Set(products.map((f) => f.slug))).map((b) => dated(`/brands/${b.slug}`, 0.8, lastMoved(b.products.map((f) => f.ean)))),
    u("/notes", 0.7),
    // The note pages are not offered: 107 lists of the same bottles, and Google had sent none of them a visitor in 90 days (2026-12-25).
    // "Smells like, costs less" (lib/smells-like.ts): only references with 3+ alternatives have a page. The lean core
    // lists the SITEMAP_SMELLS_LIKE best-known; the rest stay indexable and linked from /smells-like and product pages.
    u("/smells-like", 0.7),
    ...(smellsLike ? smellsLikePages() : []).slice(0, SITEMAP_SMELLS_LIKE).map((x) => dated(`/smells-like/${x.ref.slug}`, 0.7)),
    u("/guides", 0.7),
    ...GUIDES.map((g) => dated(`/guides/${g.slug}`, 0.8)),
    u("/blog", 0.6),
    ...LIVE_POSTS.map((p) => dated(`/blog/${p.slug}`, 0.7)),
    u("/stores", 0.6),
    u("/codes", 0.7),
    ...codeStorePages().filter(codeStoreIndexable).map((p) => u(`/codes/${p.s.slug}`, 0.7)),
    u("/widgets", 0.4),
    u("/price-report", 0.6),
    u("/is-this-a-good-price", 0.6),
    u("/about", 0.3),
    u("/creators", 0.4),
    u("/contact", 0.2),
    u("/how-we-pick-stores", 0.3),
    u("/list-your-store", 0.3),
  ].filter((x) => offeredToGoogle(new URL(x.url).pathname, today));
}

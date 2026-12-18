// What ScentCompare lists (the low-traction cull, owner 2026-11-07: "any products that are not trendy, or very low traction or
// conversion, we probably want to get rid of", as Compare Empire's focus cull did). DECISIONS.md, 2026-11-07.
//
// The merge (lib/merge.ts) gives a product a page when two stores in one region list it, in stock or not. On 2026-11-07 that was
// 37,527 products; 14,674 had no region with two stores selling today, and Search Console had no data yet (the domain is days
// old). Stores stock what sells, so widely stocked is the demand proxy (the sitemap's first tier, inherited from KaeYoung):
// a product is listed when, counting stores that can sell it today, one region has three or more or two regions have two or more,
// or when Search Console shows people finding its page. ≈37,500 → 12,600.
//
// Applied by scripts/import.ts after the merge: products.json, the eBay pass, search, lists and the sitemap only see what is
// listed; history.json keeps every product, so one that qualifies again returns with its chart. A culled slug's URL 301s to its
// category (data/public/culled.json, lib/culled.ts). PURE (tests/focus.test.ts).
//
// Demand only (owner, 2026-12-09: "trim scentcompare … optimise it a bit so that its only targeting the demand"). On 9 Dec 14,159
// products were listed and almost all of them still passed the stocking rule above (three stores is ordinary for a perfume), so it
// no longer told demand from catalogue. Each daily release empties the page cache and crawlers re-render those pages one by one:
// ScentCompare was the dearest small site on Vercel (US$10.60 on 1-8 Dec, CPU 3.88 and ISR writes 3.53) for A$31 earned in four
// weeks. A product is now listed when people want it: Search Console shows it found, our own visitors viewed or clicked it
// (data/demand.json, 28 days), the shops' best-seller lists or the live seed call it hot (lib/hype-score.ts), or seven or more
// stores sell it today in one region (the stocked core, ≈1,000 more). ≈14,200 → ≈2,000. Every culled URL still 301s.
import type { Product } from "./types";

export const DEMAND_MIN_IMPRESSIONS = 10;

/** Product slugs with real search demand, from the `demand` branch's gsc-pages.json (paths like /product/<slug>). */
export function demandSlugs(pages: Record<string, number[]>): Set<string> {
  const out = new Set<string>();
  for (const [path, [clicks = 0, impressions = 0]] of Object.entries(pages)) {
    const m = /^\/product\/([^/]+)$/.exec(path);
    if (m && (clicks > 0 || impressions >= DEMAND_MIN_IMPRESSIONS)) out.add(decodeURIComponent(m[1]));
  }
  return out;
}

/** The stocked core (2026-12-09): this many stores selling today in one region lists a product with no other demand signal. */
export const CORE_STORES = 7;

/**
 * A product already in the stocked core stays until it falls under this many stores (review, 2026-12-09). Without it the core
 * flapped: over 4-8 Dec, 14 to 50 products a day crossed the line of seven in each direction (880 sit at six stores, 540 at
 * seven), so their URLs would have swung between a page and a 301 day by day. Kept at five, none of them left.
 */
export const CORE_KEEP_STORES = 5;

/** The most stores that can sell it today in any one region (a sold-out store does not count, a store listing twice counts once). */
export function storesSelling(p: Pick<Product, "offers">): number {
  return Math.max(0, ...Object.values(p.offers).map((o) => new Set((o ?? []).filter((x) => x.st !== "out").map((x) => x.s)).size));
}

/** Stocked core: CORE_STORES or more stores that can sell it today in one region. */
export function widelyStocked(p: Pick<Product, "offers">): boolean {
  return storesSelling(p) >= CORE_STORES;
}

/**
 * A demand reading that collapsed is a broken reading, not vanished demand (review, 2026-12-09): the Search Console branch
 * unreadable, or RiftCompare's demand API answering "partial" with a few rows, would otherwise 301 the very pages people
 * visit and buy from until the next good read. Under half of the last run's demand slugs: the last run's are kept as well.
 */
export function steadyDemand(today: ReadonlySet<string>, last: readonly string[]): { demand: Set<string>; carried: boolean } {
  const carried = last.length >= 20 && today.size < last.length / 2;
  return { demand: carried ? new Set([...today, ...last]) : new Set(today), carried };
}

/** Days a product stays listed after a demand reading last named it. */
export const DEMAND_KEEP_DAYS = 28;

/**
 * Demand is remembered, not re-read from scratch (live check, 2026-12-10): RiftCompare's demand API answers with about 160
 * clicked products and about a third of them change from one day to the next (48 left the 9 Dec reading, 22 came in, most
 * with a click that week), so a product people buy from was listed one day and redirected the next. Every slug a reading
 * names is kept for DEMAND_KEEP_DAYS after the last reading that named it. `seen`: slug → that day (state/focus.json).
 */
export function rememberDemand(today: ReadonlySet<string>, seen: Readonly<Record<string, string>>, day: string, keepDays = DEMAND_KEEP_DAYS) {
  const floor = new Date(Date.parse(`${day}T00:00:00Z`) - keepDays * 86_400_000).toISOString().slice(0, 10);
  const out: Record<string, string> = {};
  for (const [s, d] of Object.entries(seen)) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d > floor && d <= day) out[s] = d;
  for (const s of today) out[s] = day;
  const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
  return { demand: new Set(Object.keys(sorted)), seen: sorted };
}

/** Product slugs our own visitors viewed or clicked (data/demand.json, RiftCompare's /api/demand/sc: [28 days, 7 days]). */
export function ownDemandSlugs(file: { views?: Record<string, number[]>; clicks?: Record<string, number[]> } | null | undefined): Set<string> {
  const out = new Set<string>();
  for (const [path, [n = 0] = []] of Object.entries(file?.views ?? {})) {
    const m = /^\/product\/([^/?#]+)$/.exec(path);
    if (m && n > 0) out.add(decodeURIComponent(m[1]));
  }
  for (const [slug, [n = 0] = []] of Object.entries(file?.clicks ?? {})) if (n > 0) out.add(slug);
  return out;
}

/**
 * The stocked core no longer lists a product on its own (owner, 2026-12-18: "a big cull and focus on what people actually are
 * buying"). On 17 Dec 1,271 of the 2,338 listed products were there only because seven shops stock them, and not one of them had
 * a buy click or a view in 28 days (data/demand.json); every one of the 917 buy clicks went to a product our visitors or search
 * already named. The core is still worked out (and kept in state/focus.json) so it can be switched back with this one line.
 */
export const STOCKED_CORE_LISTS = false;

/**
 * Hot products with no demand of our own: the shops' best-seller lists name 600+ products, and on 17 Dec 642 hot-only products had
 * no buy click or view in 28 days. The hottest HOT_ONLY_MAX of them stay listed (the home shelf, /popular and the pop-up keep what
 * sells in the shops this week, and a new hit can earn its first clicks); a hot product people view or click is listed anyway.
 */
export const HOT_ONLY_MAX = 200;

/**
 * No thin section page: the demand cull alone left gift sets with 4 products, body with 9 and minis with 11 (17 Dec data). Each
 * section keeps at least CAT_FLOOR products, topped up with its hottest, then most stocked, culled products.
 */
export const CAT_FLOOR = 12;

/** The listed products, and every culled slug → its category key (its URL 301s there). `demand`: slugs with any demand signal. */
/** `hotEans`: hot barcodes, hottest first (only the first HOT_ONLY_MAX without demand are listed). */
/** `lastCore`: the slugs the last run listed as stocked core; they stay down to CORE_KEEP_STORES. `core`: today's, for the next run. */
export function focusCatalog(
  products: readonly Product[],
  demand: ReadonlySet<string>,
  hotEans: Iterable<string> = [],
  lastCore: ReadonlySet<string> = new Set(),
  { coreLists = STOCKED_CORE_LISTS, hotOnlyMax = HOT_ONLY_MAX, catFloor = CAT_FLOOR }: { coreLists?: boolean; hotOnlyMax?: number; catFloor?: number } = {},
) {
  const hotRank = new Map<string, number>();
  for (const e of hotEans) if (!hotRank.has(e)) hotRank.set(e, hotRank.size);
  const demanded = new Set(products.filter((p) => demand.has(p.slug)).map((p) => p.ean));
  const hot = new Set<string>();
  for (const e of hotRank.keys()) {
    if (demanded.has(e)) continue;
    if (hot.size >= hotOnlyMax) break;
    hot.add(e);
  }
  const listed: Product[] = [];
  const culled: Record<string, string> = {};
  const core: string[] = [];
  for (const p of products) {
    const n = storesSelling(p);
    const inCore = n >= CORE_STORES || (lastCore.has(p.slug) && n >= CORE_KEEP_STORES);
    if (inCore) core.push(p.slug);
    if ((coreLists && inCore) || demand.has(p.slug) || hot.has(p.ean)) listed.push(p);
    else culled[p.slug] = p.cat;
  }
  // The section floor (CAT_FLOOR): hottest first, then most stocked, then by slug, so the same products stay day to day.
  const perCat = new Map<string, number>();
  for (const p of listed) perCat.set(p.cat, (perCat.get(p.cat) ?? 0) + 1);
  const rank = (p: Product) => hotRank.get(p.ean) ?? Number.MAX_SAFE_INTEGER;
  const spare = products
    .filter((p) => p.slug in culled)
    .sort((a, b) => rank(a) - rank(b) || storesSelling(b) - storesSelling(a) || a.slug.localeCompare(b.slug));
  const topped = new Set<string>();
  for (const p of spare) {
    const n = perCat.get(p.cat) ?? 0;
    if (n >= catFloor) continue;
    perCat.set(p.cat, n + 1);
    topped.add(p.slug);
    delete culled[p.slug];
  }
  const keep = new Set(listed);
  return { listed: topped.size ? products.filter((p) => topped.has(p.slug) || keep.has(p)) : listed, culled, core: core.sort() };
}

/**
 * The 301 map, made sticky (2026-11-18, URL freeze: "an old URL never 404s"). focusCatalog only knows today's merged products,
 * so a product that fell out of the merge entirely (fewer than two stores anywhere) used to drop out of culled.json too, and its
 * page became a 404: Search Console counted 806 such product URLs on 18 Nov. Every product URL we ever published keeps a target:
 * today's culls, yesterday's map, yesterday's listed products that are gone today, and every slug the import ever gave
 * (state/slugs.json) with its category read from the slug's own words. A slug listed today leaves the map and is a live page again.
 */
export function stickyCulled(
  culled: Readonly<Record<string, string>>,
  listedSlugs: ReadonlySet<string>,
  prevCulled: Readonly<Record<string, string>>,
  prevProducts: readonly Pick<Product, "slug" | "cat">[],
  everSlugs: Iterable<string>,
  guessCat: (slug: string) => string,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of everSlugs) if (!listedSlugs.has(s)) out[s] = guessCat(s);
  for (const [s, c] of Object.entries(prevCulled)) if (!listedSlugs.has(s)) out[s] = c;
  for (const p of prevProducts) if (!listedSlugs.has(p.slug)) out[p.slug] = p.cat;
  for (const [s, c] of Object.entries(culled)) out[s] = c;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}

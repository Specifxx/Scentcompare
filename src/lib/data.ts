// The committed data under data/public, read at build and, for a product page
// outside the prebuilt top 500, once on its first visit (DECISIONS.md 2026-11-06);
// after that a visit is a static file from Vercel's CDN, never a database read.
import fs from "node:fs";
import type { InrewardsFile } from "./inrewards";
import path from "node:path";
import { CATEGORIES, REGIONS, SITE, type CatKey, type RegionCode } from "@/site";
import { productTitles, type PageTitle } from "./titles";
import { STORE_BY_ID } from "@/content/stores";
import { ebayRowShown } from "./ebay";
import { lowestOrderable } from "./history";
import type { EbayData, History, Meta, Offer, Product } from "./types";
import { unpackProducts } from "./products-file";
import { deliveryFor, MAX_SMALL_ORDER_FEE, type ShippingData } from "./shipping";
import type { PartnerPricesFile } from "./partner-feed";
import type { PromoData } from "./promos";
import { allNotes, NOTES, type NoteInfo, type NotesFile, type Pyramid } from "./notes";
import { MIN_OVERLAP, MIN_SAVING, MIN_SHARED, noteOverlapSets, noteWeights, sharedNotes, sizeMl, SMELLS_LIKE_MAX, SMELLS_LIKE_MIN } from "./smells-like";
import { slugify } from "./slug";
import { asksToBeIndexed, GOOGLE_CORE_ONLY, googleProducts, prebuiltProducts } from "./index-tiers";

// SC_DATA_DIR points local development and tests at a fixture; production
// always reads the committed files.
const DIR = path.resolve(process.cwd(), process.env.SC_DATA_DIR || "data/public");
const memo = new Map<string, unknown>();
function load<T>(file: string, fallback: T): T {
  if (memo.has(file)) return memo.get(file) as T;
  let v: T = fallback;
  try {
    v = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")) as T;
  } catch {}
  memo.set(file, v);
  return v;
}

/** Built once per build process and reused by every page: with tens of
 *  thousands of products, a per-page scan of the catalogue (or of the brand
 *  list) makes the daily build quadratic. */
function once<T>(key: string, build: () => T): T {
  if (!memo.has(key)) memo.set(key, build());
  return memo.get(key) as T;
}

export const getProducts = (): Product[] =>
  once("products", () => unpackProducts(load<Parameters<typeof unpackProducts>[0]>("products.json", null)).filter((f) => f.offers && Object.values(f.offers).some((o) => o?.length)));
export const getMeta = (): Meta | null => load<Meta | null>("meta.json", null);
export const getHistory = (): History => load<History>("history.json", {});
// Rows from before 2026-10-31 carry no postage (the search took any seller anywhere): not shown (lib/ebay.ts ebayRowShown).
let ebayShown: EbayData | null = null;
export const getEbay = (): EbayData => {
  if (ebayShown) return ebayShown;
  const out: EbayData = {};
  for (const [ean, by] of Object.entries(load<EbayData>("ebay.json", {}))) {
    const kept = Object.fromEntries(Object.entries(by).filter(([, pick]) => ebayRowShown(pick)));
    if (Object.keys(kept).length) out[ean] = kept;
  }
  return (ebayShown = out);
};
/** Weekly delivery quotes per store (scripts/shipping.ts; lib/shipping.ts). */
export const getPartnerPrices = (): PartnerPricesFile | null => load<PartnerPricesFile | null>("partners.json", null);
/** InRewards short links made by scripts/inrewards-links.ts (lib/inrewards.ts). */
export const getInrewards = (): InrewardsFile | null => load<InrewardsFile | null>("inrewards.json", null);
export const getShipping = (): ShippingData =>
  once("shipping", () => Object.fromEntries(Object.entries(load<ShippingData>("shipping.json", {})).filter(([, q]) => q.fee <= MAX_SMALL_ORDER_FEE)));

/** Multi-buys and free gifts each store's own cart applied (scripts/promos.ts; lib/promos.ts). */
export const getPromos = (): PromoData => load<PromoData>("promos.json", {});

export function getProduct(slug: string): Product | undefined {
  return once("bySlug", () => new Map(getProducts().map((f) => [f.slug, f]))).get(slug);
}

/** The product page's <title>, fitted to 60 characters and unique across every product page (lib/titles.ts,
 *  DECISIONS.md 2026-11-14 "Product titles fit 60"). Built once for the whole catalogue: uniqueness needs every title. */
export function productTitle(f: Product): PageTitle {
  return (
    once("titles", () =>
      productTitles(
        getProducts().map((x) => ({ slug: x.slug, name: x.name, brand: x.brand, size: x.size, stores: storeCount(x), ean: x.ean, first: x.first })),
        SITE.name,
      ),
    ).get(f.slug) ?? `${f.name} price`
  );
}

/** A fresh array each call: callers sort it. */
export function productsOfCat(cat: CatKey): Product[] {
  return [...(once("byCat", () => {
    const m = new Map<CatKey, Product[]>();
    for (const f of getProducts()) { const l = m.get(f.cat); if (l) l.push(f); else m.set(f.cat, [f]); }
    return m;
  }).get(cat) ?? [])];
}

export function productsOfBrand(b: string): Product[] {
  return [...(once("byBrand", () => {
    const m = new Map<string, Product[]>();
    for (const f of getProducts()) if (f.b) { const l = m.get(f.b); if (l) l.push(f); else m.set(f.b, [f]); }
    return m;
  }).get(b) ?? [])];
}

/**
 * The same product in other sizes and shades: same brand, same name once the
 * size, the shade in brackets and a shade number are taken out ("TIRTIR Mask
 * Fit Red Cushion 18g (21N Ivory)" and "… (23N Sand)"). Each has its own
 * barcode and page; this only links them. A mini or a refill names itself and
 * stays apart.
 */
export function familyKey(f: Product): string {
  let n = f.name.toLowerCase();
  if (f.brand) n = n.replace(f.brand.toLowerCase(), " ");
  return `${f.b}|${n
    .replace(/\([^()]*\)/g, " ")
    .replace(/\d+(?:[.,]\d+)?\s?(?:ml|g|fl\.?\s?oz|oz|sheets?|pcs|pads?|patches|ea)\b/g, " ")
    .replace(/#\s?[\w-]+/g, " ")
    .replace(/\bno\.?\s?\d+\w*/g, " ")
    .replace(/\s[-–]\s*\d+\w*(?:\s[\w']+){0,3}$/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()}`;
}

export function variantsOf(f: Product): Product[] {
  if (!f.b) return [];
  const fam = once("families", () => {
    const m = new Map<string, Product[]>();
    for (const x of getProducts()) {
      if (!x.b) continue;
      const k = familyKey(x);
      { const l = m.get(k); if (l) l.push(x); else m.set(k, [x]); }
    }
    return m;
  });
  return (fam.get(familyKey(f)) ?? []).filter((x) => x.ean !== f.ean);
}

/** What tells a variant apart on its chip: the shade or pack in brackets, else its size. */
export function variantLabel(f: Product): string {
  const inBrackets = [...f.name.matchAll(/\(([^()]*)\)/g)].map((m) => m[1].trim()).filter((x) => x && !/^\d+(?:[.,]\d+)?\s?(?:ml|g|oz|fl oz)$/i.test(x));
  const shade = inBrackets.join(" · ") || f.name.match(/(?:#\s?[\w-]+|\bNo\.?\s?\d+\w*)/i)?.[0] || "";
  return [shade, f.size].filter(Boolean).join(" · ") || f.name;
}

/** Regions where this product has at least one offer, in REGIONS order. */
export function regionsOf(f: Product): RegionCode[] {
  return REGIONS.map((r) => r.code).filter((c) => f.offers[c]?.length);
}

export interface Best {
  region: RegionCode;
  offer: Offer;
  stores: number;
}

export function bestIn(f: Product, region: RegionCode): Best | null {
  const offers = f.offers[region];
  const o = lowestOrderable(offers);
  return o ? { region, offer: o, stores: offers!.length } : null;
}

/** How many distinct stores carry the product anywhere. */
export function storeCount(f: Product): number {
  return new Set(Object.values(f.offers).flatMap((o) => (o ?? []).map((x) => x.s))).size;
}

/** The gap between the cheapest and the dearest orderable store in a region,
 *  as a share of the dearest: "save up to 31%". Only with 2+ orderable stores. */export function spreadIn(f: Product, region: RegionCode): number | null {
  const orderable = (f.offers[region] ?? []).filter((o) => o.st !== "out");
  if (orderable.length < 2) return null;
  const lo = Math.min(...orderable.map((o) => o.p));
  const hi = Math.max(...orderable.map((o) => o.p));
  return hi > 0 ? (hi - lo) / hi : null;
}

export const storeName = (id: string) => STORE_BY_ID[id]?.name ?? id;

/** Products sold in a region by enough stores, best savings first: the deals list. */
export function dealsIn(region: RegionCode, limit = 48, list: Product[] = getProducts()): { f: Product; spread: number; best: Best }[] {
  const out: { f: Product; spread: number; best: Best }[] = [];
  for (const f of list) {
    const s = spreadIn(f, region);
    const best = bestIn(f, region);
    if (s != null && s >= 0.1 && best && best.offer.st === "in") out.push({ f, spread: s, best });
  }
  return out.sort((a, b) => b.spread - a.spread || a.f.name.localeCompare(b.f.name)).slice(0, limit);
}

export function catCounts(): Record<CatKey, number> {
  const c = Object.fromEntries(CATEGORIES.map((l) => [l.key, 0])) as Record<CatKey, number>;
  for (const f of getProducts()) c[f.cat]++;
  return c;
}

/** Newest first-seen products (new launches and new stock). */
export function newest(limit = 24): Product[] {
  return getProducts().slice().sort((a, b) => b.first.localeCompare(a.first) || storeCount(b) - storeCount(a) || a.name.localeCompare(b.name)).slice(0, limit);
}

/** Most-stocked products: a stand-in for popularity until click data exists. */
export function popular(limit = 24, list: Product[] = getProducts()): Product[] {
  return list.slice().sort((a, b) => storeCount(b) - storeCount(a) || a.name.localeCompare(b.name)).slice(0, limit);
}

/** Products someone can order in this region today. */
export function orderableIn(region: RegionCode, list: Product[] = getProducts()): Product[] {
  return list.filter((f) => f.offers[region]?.some((o) => o.st !== "out"));
}

/** Most-stocked products in a region (a stand-in for popularity). */
export function popularIn(region: RegionCode, limit = 24, list: Product[] = getProducts()): Product[] {
  return orderableIn(region, list)
    .sort((a, b) => (b.offers[region]?.length ?? 0) - (a.offers[region]?.length ?? 0) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** Newest products orderable in a region. */
export function newestIn(region: RegionCode, limit = 24, list: Product[] = getProducts()): Product[] {
  return orderableIn(region, list)
    .sort((a, b) => b.first.localeCompare(a.first) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** The cheapest orderable products of a list in a region, cheapest first. */
export function cheapestIn(region: RegionCode, list: Product[], limit = 24): { f: Product; best: Best }[] {
  return list
    .flatMap((f) => {
      const best = bestIn(f, region);
      return best && best.stores >= 2 ? [{ f, best }] : [];
    })
    .sort((a, b) => a.best.offer.p - b.best.offer.p || a.f.name.localeCompare(b.f.name))
    .slice(0, limit);
}

/** Stores with at least one listed product, and how many. */
export function activeStores(): Record<string, number> {
  const c: Record<string, number> = {};
  for (const f of getProducts()) for (const o of Object.values(f.offers)) for (const x of o ?? []) c[x.s] = (c[x.s] ?? 0) + 1;
  return c;
}

export interface BrandInfo {
  slug: string;
  name: string;
  products: Product[];
}

/** A brand gets a page once this many of its products are compared. */
export const BRAND_PAGE_MIN = 3;

/** Every brand with a page, most products first. */
export function getBrands(): BrandInfo[] {
  return once("brands", buildBrands);
}

function buildBrands(): BrandInfo[] {
  const by = new Map<string, BrandInfo>();
  for (const f of getProducts()) {
    if (!f.b) continue;
    const b = by.get(f.b) ?? { slug: f.b, name: f.brand, products: [] };
    b.products.push(f);
    by.set(f.b, b);
  }
  return [...by.values()].filter((b) => b.products.length >= BRAND_PAGE_MIN).sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name));
}

export function getBrand(slug: string): BrandInfo | undefined {
  return once("brandBySlug", () => new Map(getBrands().map((b) => [b.slug, b]))).get(slug);
}

/** Brands with a page, by slug: product pages link only to these. */
export function brandPages(): Set<string> {
  return once("brandPages", () => new Set(getBrands().map((b) => b.slug)));
}



/** Chip labels for a family: two variants that read the same (an old and a new
 *  packaging, both 150 ml) are told apart by the end of their barcode. */
export function variantLabels(list: Product[]): Map<string, string> {
  const base = new Map(list.map((f) => [f.ean, variantLabel(f)]));
  const seen = new Map<string, number>();
  for (const l of base.values()) seen.set(l, (seen.get(l) ?? 0) + 1);
  return new Map(list.map((f) => [f.ean, seen.get(base.get(f.ean)!)! > 1 ? `${base.get(f.ean)} · …${f.ean.slice(-4)}` : base.get(f.ean)!]));
}

/** The cheapest store for one of this product with delivery added, among the
 *  orderable stores whose delivery we know; null when it is the same store as
 *  the cheapest item price, or nothing is known. `known` / `of` say how many
 *  stores the comparison covers. */
export function cheapestDelivered(f: Product, region: RegionCode): { offer: Offer; total: number; delivery: number; known: number; of: number } | null {
  const ship = getShipping();
  const orderable = (f.offers[region] ?? []).filter((o) => o.st !== "out");
  if (orderable.length < 2) return null;
  let best: { offer: Offer; total: number; delivery: number } | null = null;
  let known = 0;
  for (const o of orderable) {
    const d = deliveryFor(ship[o.s], o.p);
    if (d == null) continue;
    known++;
    if (!best || o.p + d < best.total) best = { offer: o, total: o.p + d, delivery: d };
  }
  const cheapest = orderable.reduce((a, b) => (b.p < a.p ? b : a));
  if (!best || best.offer.s === cheapest.s || known < 2) return null;
  return { ...best, known, of: orderable.length };
}

/**
 * The cheapest in-stock offer by delivered total (mobile fixes, 2026-12-02, BUG-05: the table sorts by total incl. shipping, so the
 * header and the BEST PRICE tag must name the same store the table puts first). DexCompare's rank rule (lib/shipping-rank.ts):
 * in-stock rows with known delivery by price + delivery, then in-stock rows with unknown delivery in price order. Null when
 * nothing is in stock. The item price is unchanged: only which store is cheapest moves.
 */
export function bestTotalIn(f: Product, region: RegionCode): Offer | null {
  const orderable = (f.offers[region] ?? []).filter((o) => o.st !== "out");
  if (!orderable.length) return null;
  const ship = getShipping();
  const known = orderable.filter((o) => deliveryFor(ship[o.s], o.p) != null);
  if (known.length) {
    known.sort((a, b) => a.p + deliveryFor(ship[a.s], a.p)! - (b.p + deliveryFor(ship[b.s], b.p)!));
    return known[0];
  }
  return orderable.reduce((a, b) => (b.p < a.p ? b : a));
}

/** One in-stock offer's delivered total (price + delivery), or null when its delivery is unknown. */
export function deliveredTotalOf(o: Offer, region: RegionCode): number | null {
  const d = deliveryFor(getShipping()[o.s], o.p);
  return d == null ? null : o.p + d;
}

// "Smells like" (lib/notes.ts, DECISIONS.md 2026-11-06): the notes stores list for each barcode.
export const getNotes = (): NotesFile => load<NotesFile>("notes.json", {});

/** A product's notes: its own barcode's, else those of another size of the same
 *  fragrance (same house, same name and concentration: familyKey), when every
 *  size that has notes agrees. undefined: no store lists them, and no panel shows. */
export function notesOf(f: Product): (Pyramid & { n: number }) | undefined {
  const all = getNotes();
  if (all[f.ean]) return all[f.ean];
  const sib = variantsOf(f).map((v) => all[v.ean]).filter(Boolean);
  if (!sib.length) return undefined;
  const key = (p: Pyramid) => allNotes(p).slice().sort().join(",");
  return sib.every((p) => key(p) === key(sib[0])) ? sib[0] : undefined;
}

/** A note gets its own page (/notes/<key>) once this many products list it. */
export const NOTE_PAGE_MIN = 8;

/** note key → the products whose notes name it (own barcode or a size's), most widely stocked first. */
function productsByNote(): Map<string, Product[]> {
  return once("byNote", () => {
    const m = new Map<string, Product[]>();
    for (const f of getProducts()) {
      const p = notesOf(f);
      if (!p) continue;
      for (const k of allNotes(p)) { const l = m.get(k); if (l) l.push(f); else m.set(k, [f]); }
    }
    for (const list of m.values()) list.sort((a, b) => storeCount(b) - storeCount(a) || a.name.localeCompare(b.name));
    return m;
  });
}

export function productsWithNote(key: string): Product[] {
  return [...(productsByNote().get(key) ?? [])];
}

/** Notes with a page, most common first. */
export function notePages(): { note: NoteInfo; count: number }[] {
  return once("notePages", () =>
    NOTES.map((note) => ({ note, count: productsByNote().get(note.key)?.length ?? 0 }))
      .filter((x) => x.count >= NOTE_PAGE_MIN)
      .sort((a, b) => b.count - a.count || a.note.name.localeCompare(b.note.name)),
  );
}

export function hasNotePage(key: string): boolean {
  return once("notePageSet", () => new Set(notePages().map((x) => x.note.key))).has(key);
}

// "Smells like X, costs less" (lib/smells-like.ts, DECISIONS.md 2026-11-08). A scent is one fragrance across its sizes
// (familyKey); its price is the lowest orderable price per ml over those sizes, per region.
export interface Scent {
  key: string;
  slug: string;
  /** the fragrance's name without its size */
  name: string;
  brand: string;
  /** the most widely stocked size: the tile we show */
  rep: Product;
  notes: Pyramid;
  stores: number;
  perMl: Partial<Record<RegionCode, number>>;
}

export interface SmellsLikeAlt {
  scent: Scent;
  overlap: number;
  shared: string[];
  /** per region where both are sold and this one is MIN_SAVING+ cheaper per ml: the saving, 0..1 */
  saving: Partial<Record<RegionCode, number>>;
}

/** How many of the most widely stocked scents are candidates for a "smells like" page. */
export const SMELLS_LIKE_REFS = 250;
const SCENT_CATS = new Set<string>(["women", "men", "unisex"]);
export const scentName = (f: Product) =>
  f.name
    .replace(/\(?\s*\d+(?:[.,]\d+)?\s?(?:ml|fl\.?\s?oz|oz)\b\s*\)?/gi, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\([^()]*$/, " ")
    .replace(/[\s,·/-]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
/** A scent's line, for telling two listings of one fragrance apart from two fragrances: no house, concentration or "spray". */
const scentCore = (s: Scent) =>
  s.name
    .toLowerCase()
    .replace(s.brand.toLowerCase(), " ")
    .replace(/\bby\s+[\w'& .-]+?(?=\s(?:eau|edp|edt|parfum|cologne|spray|for)\b|$)/g, " ")
    .replace(/\b(eau de (parfum|toilette|cologne)|edp|edt|parfum|cologne|spray|intense|for (women|men|him|her)|pour (homme|femme)|unisex|men|women)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const NOT_A_SPRAY = /\b(after ?shave|deodorant|body (lotion|mist|spray|wash)|shower|lotion|balm|hair mist|soap)\b/i;

function scents(): Scent[] {
  return once("scents", () => {
    const groups = new Map<string, Product[]>();
    for (const f of getProducts()) {
      if (!SCENT_CATS.has(f.cat) || !f.b || NOT_A_SPRAY.test(f.name)) continue;
      const k = familyKey(f);
      { const l = groups.get(k); if (l) l.push(f); else groups.set(k, [f]); }
    }
    const out: Scent[] = [];
    const used = new Set<string>();
    for (const [key, list] of groups) {
      const withNotes = list.map((f) => ({ f, n: notesOf(f) })).filter((x) => x.n && allNotes(x.n).length >= 4);
      if (!withNotes.length) continue;
      const rep = list.slice().sort((a, b) => storeCount(b) - storeCount(a) || a.slug.localeCompare(b.slug))[0];
      const perMl: Partial<Record<RegionCode, number>> = {};
      for (const r of REGIONS) {
        for (const f of list) {
          const ml = sizeMl(f.size);
          const o = lowestOrderable(f.offers[r.code]);
          if (!ml || !o) continue;
          const v = o.p / ml;
          if (perMl[r.code] == null || v < perMl[r.code]!) perMl[r.code] = v;
        }
      }
      if (!Object.keys(perMl).length) continue;
      let slug = slugify(`${rep.brand} ${scentName(rep).replace(new RegExp(`^${rep.brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`, "i"), "")}`);
      if (!slug || used.has(slug)) slug = `${slug}-${rep.ean.slice(-4)}`;
      used.add(slug);
      out.push({ key, slug, name: scentName(rep), brand: rep.brand, rep, notes: withNotes.sort((a, b) => storeCount(b.f) - storeCount(a.f))[0].n!, stores: new Set(list.flatMap((f) => Object.values(f.offers).flatMap((o) => (o ?? []).map((x) => x.s)))).size, perMl });
    }
    return out.sort((a, b) => b.stores - a.stores || a.slug.localeCompare(b.slug));
  });
}

// The scan behind the "smells like" pages. Note sets are built once, and a note → scents index lets each
// reference scan only the scents that share MIN_SHARED+ notes with it (in `all` order, so ties sort exactly as a
// full scan did). A product page needs one reference, not all 250 (smellsLikeForProduct). The old full scan was
// ~11 s of CPU per cold function instance on every product page (Vercel cost cap, DECISIONS.md 2026-11-14).
function smellsLikeCtx() {
  return once("smellsLikeCtx", () => {
    const all = scents();
    const w = noteWeights(all.map((s) => s.notes));
    const sets = all.map((x) => new Set(allNotes(x.notes)));
    const byNote = new Map<string, number[]>();
    sets.forEach((set, i) => {
      for (const k of set) {
        const l = byNote.get(k);
        if (l) l.push(i);
        else byNote.set(k, [i]);
      }
    });
    return { all, w, sets, byNote, hits: new Int32Array(all.length) };
  });
}

/** Reference `ri` (an index into scents(), under SMELLS_LIKE_REFS) → its page, or null under SMELLS_LIKE_MIN alternatives. */
function smellsLikeFor(ri: number): { ref: Scent; alts: SmellsLikeAlt[] } | null {
  const { all, w, sets, byNote, hits } = smellsLikeCtx();
  const ref = all[ri];
  const A = sets[ri];
  const touched: number[] = [];
  for (const k of A)
    for (const i of byNote.get(k) ?? []) {
      if (hits[i]++ === 0) touched.push(i);
    }
  const cands = touched.filter((i) => hits[i] >= MIN_SHARED).sort((a, b) => a - b);
  for (const i of touched) hits[i] = 0;
  const alts: SmellsLikeAlt[] = [];
  for (const ci of cands) {
    const c = all[ci];
    if (c.key === ref.key || c.rep.b === ref.rep.b) continue; // other houses only
    // the same shelf: a women's scent for a women's one, a men's for a men's, unisex either way
    if (c.rep.cat !== ref.rep.cat && c.rep.cat !== "unisex" && ref.rep.cat !== "unisex") continue;
    const saving: Partial<Record<RegionCode, number>> = {};
    let cheaper = false;
    for (const r of REGIONS) {
      const a = ref.perMl[r.code];
      const b = c.perMl[r.code];
      if (a && b && b <= a * (1 - MIN_SAVING)) {
        saving[r.code] = 1 - b / a;
        cheaper = true;
      }
    }
    if (!cheaper) continue;
    const overlap = noteOverlapSets(A, sets[ci], w);
    if (overlap < MIN_OVERLAP) continue;
    alts.push({ scent: c, overlap, shared: sharedNotes(ref.notes, c.notes), saving });
  }
  alts.sort((a, b) => b.overlap - a.overlap || b.scent.stores - a.scent.stores);
  const seen = new Set<string>();
  const uniq = alts.filter((a) => {
    const k = `${a.scent.rep.b}|${scentCore(a.scent)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return uniq.length >= SMELLS_LIKE_MIN ? { ref, alts: uniq.slice(0, 40) } : null;
}

/** Reference slug → its alternatives, for the SMELLS_LIKE_REFS most widely stocked scents with SMELLS_LIKE_MIN+ of them. */
function smellsLikeIndex(): Map<string, { ref: Scent; alts: SmellsLikeAlt[] }> {
  return once("smellsLike", () => {
    const m = new Map<string, { ref: Scent; alts: SmellsLikeAlt[] }>();
    const n = Math.min(SMELLS_LIKE_REFS, smellsLikeCtx().all.length);
    for (let ri = 0; ri < n; ri++) {
      const page = smellsLikeFor(ri);
      if (page) m.set(page.ref.slug, page);
    }
    return m;
  });
}

/** One region's alternatives: those cheaper per ml there, closest notes first, at most SMELLS_LIKE_MAX. */
export const altsIn = (alts: SmellsLikeAlt[], region: RegionCode) => alts.filter((a) => a.saving[region] != null).slice(0, SMELLS_LIKE_MAX);

/** Every "smells like" page, most widely stocked reference first. */
export const smellsLikePages = () => [...smellsLikeIndex().values()];
export const smellsLikeOf = (slug: string) => smellsLikeIndex().get(slug);
/** The "smells like" page whose reference is this product's scent, if any. */
export function smellsLikeForProduct(f: Product): string | null {
  const k = familyKey(f);
  const ri = smellsLikeCtx().all.slice(0, SMELLS_LIKE_REFS).findIndex((x) => x.key === k);
  return ri < 0 ? null : (smellsLikeFor(ri)?.ref.slug ?? null);
}

// The product pages that ask to be indexed (lib/index-tiers.ts asksToBeIndexed): the prebuilt core plus the slugs
// Search Console shows people finding, which the daily import writes to search-demand.json.
let indexCore: { core: Set<string>; google: Set<string>; demand: Set<string> } | null = null;
function indexSets() {
  if (!indexCore) {
    let demand: string[] = [];
    try {
      demand = JSON.parse(fs.readFileSync(path.join(DIR, "search-demand.json"), "utf8")) as string[];
    } catch {
      demand = [];
    }
    indexCore = {
      core: new Set(prebuiltProducts(getProducts()).map((p) => p.slug)),
      google: new Set((GOOGLE_CORE_ONLY ? googleProducts(getProducts()) : prebuiltProducts(getProducts())).map((p) => p.slug)),
      demand: new Set(demand) };
  }
  return indexCore;
}
export function productIndexed(f: Product): boolean {
  const { core, demand } = indexSets();
  return asksToBeIndexed(f, core, demand);
}
/** Of those, the ones Google is asked to read (GOOGLE_PRODUCTS, lib/index-tiers.ts, 2026-12-31). */
export function productForGoogle(f: Product): boolean {
  const { google, demand } = indexSets();
  return asksToBeIndexed(f, google, demand);
}

/** Today's discount codes per store (scripts/codes.ts, lib/codes.ts); empty before the first run. */
export function getCodes(): import("./codes").CodesFile {
  return load<import("./codes").CodesFile>("codes.json", { updatedAt: "", stores: {} });
}

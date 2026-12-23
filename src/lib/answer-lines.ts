// The first line under the heading of the pages that list prices (AI answers, 2026-12-22): a real price, the store, the
// country and the day of our last check. ChatGPT opens these pages more than any other here, and free ChatGPT
// answers from a page's title and about its first 200 characters, which held no price and no date. Store prices only: eBay,
// Amazon and the partners are never the store. The product is the most wanted one, never the lowest number on the page.
// `productLine` is the product page's own.
import type { RegionCode } from "@/site";
import { altsIn, bestIn, bestTotalIn, familyKey, spreadIn, storeName, type Scent, type SmellsLikeAlt } from "./data";
import { money, niceDate } from "./format";
import type { HotChart } from "./hot100";
import { regionStats, typicalPrice } from "./price-report";
import type { Offer, Product } from "./types";

const STORES: Record<RegionCode, string> = {
  US: "US stores", UK: "UK stores", CA: "Canadian stores", AU: "Australian stores", NZ: "New Zealand stores", EU: "European stores",
};

/** The next store asks at most a fifth more; a price far under every other store's is the likeliest to be wrong. */
const BACKED_UP = 1.2;

/**
 * The store to name for a product in a region: the cheapest in-stock one by item price AND by delivered total (the tile and
 * the product page say the same store), with a second store near its price. Null when any of that fails.
 */
export function backedBest(f: Product, region: RegionCode): Offer | null {
  const best = bestIn(f, region)?.offer;
  if (!best || bestTotalIn(f, region)?.s !== best.s) return null;
  const next = Math.min(...(f.offers[region] ?? []).filter((o) => o.st === "in" && o.s !== best.s).map((o) => o.p));
  return next <= best.p * BACKED_UP ? best : null;
}

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** The product's name with the house said once: "Lancôme Lancome Idole" (a store's own spelling after ours) is "Lancôme Idole". */
export function nameOnce(f: Pick<Product, "name" | "brand">): string {
  const rest = f.brand && f.name.startsWith(`${f.brand} `) ? f.name.slice(f.brand.length + 1) : "";
  return fold(rest).startsWith(`${fold(f.brand)} `) ? `${f.brand} ${rest.slice(f.brand.length + 1)}` : f.name;
}

/** "Cheapest Creed Aventus (50ml) in US stores on 21 December 2026: US$284.00 at Fragrance Market." `list` is most wanted first. */
export function wantedLine(list: readonly Product[], region: RegionCode, checkedAt: string | undefined): string | null {
  if (!checkedAt) return null;
  for (const f of list) {
    const best = backedBest(f, region);
    if (best) return `Cheapest ${nameOnce(f)} in ${STORES[region]} on ${niceDate(checkedAt)}: ${money(best.p, region)} at ${storeName(best.s)}.`;
  }
  return null;
}

const priced = (f: Product, o: Offer, region: RegionCode) => `${nameOnce(f)}, ${money(o.p, region)} at ${storeName(o.s)}`;

/**
 * "Lowest prices in US stores on 22 December 2026: <bottle>, US$22.89 at <store>; <the next one>.", for a page that lists many, `list` in
 * its own order. Each price is that bottle's own lowest; when only one bottle passes, `wantedLine` says so without the plural.
 */
export function pricesLine(list: readonly Product[], region: RegionCode, checkedAt: string | undefined, max = 2): string | null {
  if (!checkedAt) return null;
  const said = new Map<string, string>();
  for (const f of list) {
    const scent = familyKey(f); // another size of a bottle already named says nothing new
    const best = said.has(scent) ? null : backedBest(f, region);
    if (best) said.set(scent, priced(f, best, region));
    if (said.size === max) break;
  }
  return said.size > 1 ? `Lowest prices in ${STORES[region]} on ${niceDate(checkedAt)}: ${[...said.values()].join("; ")}.` : wantedLine(list, region, checkedAt);
}

/** A price guide says its table's own first rows; one no other store comes within half again of is likelier a mistake than a bargain. */
const GUIDE_BACKED_UP = 1.5;

/**
 * "Cheapest of the 30 most-stocked in US stores on 22 December 2026: <the table's first row>; <its second>.", by item price as the
 * table ranks them (components/PriceList.tsx). When nothing backs the first row up, the cheapest bottle with a second store near its price.
 */
export function cheapestLine(list: readonly Product[], region: RegionCode, checkedAt: string | undefined, max = 2): string | null {
  if (!checkedAt) return null;
  const rows = list.flatMap((f) => { const b = bestIn(f, region); return b ? [{ f, o: b.offer }] : []; }).sort((a, b) => a.o.p - b.o.p);
  const said: string[] = [];
  for (const { f, o } of rows.slice(0, max)) {
    const next = Math.min(...(f.offers[region] ?? []).filter((x) => x.st === "in" && x.s !== o.s).map((x) => x.p));
    if (o.st !== "in" || next > o.p * GUIDE_BACKED_UP) break;
    said.push(priced(f, o, region));
  }
  if (!said.length || rows.length < 2) return wantedLine(rows.map((x) => x.f), region, checkedAt);
  return `Cheapest of the ${rows.length} most-stocked in ${STORES[region]} on ${niceDate(checkedAt)}: ${said.join("; ")}.`;
}

/** A typical price needs this many bottles in stock to mean something. */
const MIN_FOR_HALF = 5;

/** How many of a list are in stock in a region, and what a typical one costs at its cheapest store: half of them cost that or less. */
export function levelIn(list: readonly Product[], region: RegionCode): { n: number; half: number } | null {
  const lows = list.flatMap((f) => { const o = bestIn(f, region)?.offer; return o?.st === "in" ? [o.p] : []; }).sort((a, b) => a - b);
  return lows.length < MIN_FOR_HALF ? null : { n: lows.length, half: lows[Math.ceil(lows.length / 2) - 1] };
}

type Brand = { name: string; products: readonly Product[] };

/** "Typical lowest price in US stores on 22 December 2026: Lattafa US$19.50, Versace US$59.99, …", in the page's own order. */
export function brandsLine(brands: readonly Brand[], region: RegionCode, checkedAt: string | undefined, max = 5): string | null {
  const said = brands.flatMap((b) => { const l = levelIn(b.products, region); return l ? [`${b.name} ${money(l.half, region)}`] : []; }).slice(0, max);
  return checkedAt && said.length ? `Typical lowest price in ${STORES[region]} on ${niceDate(checkedAt)}: ${said.join(", ")}.` : null;
}

/** A brand's own page: "Half of the 32 Lattafa fragrances in US stores cost US$19.50 or less on …", then its most wanted one. `list` is most wanted first. */
export function brandLine(brand: Brand, list: readonly Product[], region: RegionCode, checkedAt: string | undefined): string | null {
  const l = levelIn(brand.products, region);
  if (!l || !checkedAt) return wantedLine(list, region, checkedAt);
  const half = `Half of the ${l.n} ${brand.name} fragrances in ${STORES[region]} cost ${money(l.half, region)} or less on ${niceDate(checkedAt)}.`;
  for (const f of list) {
    const best = backedBest(f, region);
    if (best) return `${half} ${nameOnce(f)} is ${money(best.p, region)} at ${storeName(best.s)}.`;
  }
  return half;
}

/**
 * "Closest cheaper match by notes in US stores on 22 December 2026: <bottle>, US$24.89 at <store>, 93% less per ml than Creed Aventus
 * (100ml) at US$344.99.": the page's own first card whose price a second store backs up, of its first three (further down is no close match).
 */
export function smellsLikeLine(ref: Scent, alts: SmellsLikeAlt[], region: RegionCode, checkedAt: string | undefined, among = 3): string | null {
  const own = bestIn(ref.rep, region)?.offer;
  if (!checkedAt || own?.st !== "in") return null;
  for (const [i, a] of altsIn(alts, region).slice(0, among).entries()) {
    const best = backedBest(a.scent.rep, region);
    if (!best) continue;
    return `${i ? "A close, cheaper" : "Closest cheaper"} match by notes in ${STORES[region]} on ${niceDate(checkedAt)}: ${priced(a.scent.rep, best, region)}, ${Math.round(a.saving[region]! * 100)}% less per ml than ${nameOnce(ref.rep)} at ${money(own.p, region)}.`;
  }
  return null;
}

/** The Hot 100's first two rows: "Up most in US stores in the week to 22 December 2026: <bottle>, US$61.99 to US$89.99; …" */
export function riserLine(chart: HotChart | null, region: RegionCode, max = 2): string | null {
  const said = (chart?.rows ?? []).slice(0, max).map((x) => `${nameOnce(x.f)}, ${money(x.before, region)} to ${money(x.after, region)}`);
  return said.length ? `Up most in ${STORES[region]} in the week to ${niceDate(chart!.through)}: ${said.join("; ")}.` : null;
}

/** The price report: what a typical bottle costs, and how far its cheapest store is under its dearest. */
export function reportLine(products: readonly Product[], region: RegionCode, checkedAt: string | undefined): string | null {
  const [women, men] = (["women", "men"] as const).map((c) => typicalPrice(products.filter((f) => f.cat === c), region));
  const gap = regionStats([...products], region).medianGap;
  if (!checkedAt || women == null || men == null || gap == null) return null;
  return `The cheapest price in ${STORES[region]} on ${niceDate(checkedAt)} is typically ${money(women, region)} for a women's perfume and ${money(men, region)} for a men's cologne, ${Math.round(gap * 100)}% under the dearest store's.`;
}

/** "Top deals in US stores on 27 December 2026: <product>, US$59.99 at <store>, 31% under the dearest store; <the next one>." */
export function dealsLine(deals: readonly Product[], region: RegionCode, checkedAt: string | undefined, max = 2): string | null {
  if (!checkedAt) return null;
  const said = deals
    .flatMap((f) => {
      const best = backedBest(f, region);
      return best ? [`${nameOnce(f)}, ${money(best.p, region)} at ${storeName(best.s)}, ${Math.round(100 * (spreadIn(f, region) ?? 0))}% under the dearest store`] : [];
    })
    .slice(0, max);
  return said.length ? `Top deal${said.length > 1 ? "s" : ""} in ${STORES[region]} on ${niceDate(checkedAt)}: ${said.join("; ")}.` : null;
}

/**
 * A product page's line: the day, the price and the store before the name, which the heading right above already says. Said first, with the
 * size, the barcode and the other sizes between them, the name put the price past those 200 characters. The page sets `price` in bold.
 * `total` is what one item costs with delivery, when we know it: the store is then the cheapest by that total, as the table ranks it, and
 * another store's item price can be lower, so the line says which of the two it means.
 */
export function productLine(f: Pick<Product, "name">, region: RegionCode, best: Offer, total: number | null, stores: number, checkedAt: string | undefined): { before: string; price: string; after: string } {
  const delivered = total == null ? "" : total === best.p ? " with free delivery" : ` (${money(total, region)} with delivery)`;
  return {
    before: checkedAt ? `As of ${niceDate(checkedAt)}: ` : "",
    price: money(best.p, region),
    after: ` at ${storeName(best.s)}${delivered} is the cheapest ${total == null ? "in-stock price" : "delivered price we found"} in ${STORES[region]} for ${f.name}, ${stores} store${stores === 1 ? "" : "s"} compared.`,
  };
}

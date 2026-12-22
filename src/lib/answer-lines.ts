// The first line under the heading of the home, section and seasonal sale pages (AI answers, 2026-12-22): a real price, the
// store, the country and the day of our last check. ChatGPT opens these pages more than any other here, and free ChatGPT
// answers from a page's title and about its first 200 characters, which held no price and no date. Store prices only: eBay,
// Amazon and the partners are never the store. The product is the most wanted one, never the lowest number on the page.
// `productLine` is the product page's own.
import type { RegionCode } from "@/site";
import { bestIn, bestTotalIn, spreadIn, storeName } from "./data";
import { money, niceDate } from "./format";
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

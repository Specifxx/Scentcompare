// What the Gold tools read on THIS site (lib/gold-file.ts): the listed bottles, each store's row today, and how a product is
// linked. Independent stores only (eBay, Amazon and the partners' feeds live in other files), in the region's own currency. Server-only.
import type { RegionCode } from "@/site";
import { STORE_BY_ID } from "@/content/stores";
import { getProducts } from "./data";
import type { GoldProduct } from "./gold-file";
import { ACTIVE_REGIONS } from "./regions";

export type GoldMarket = RegionCode;
export interface GoldOffer {
  source: string;
  market: GoldMarket;
  cents: number;
  inStock: boolean;
}
export const GOLD_MARKETS: readonly GoldMarket[] = ACTIVE_REGIONS.map((r) => r.code);
export const GOLD_CURRENCY = Object.fromEntries(ACTIVE_REGIONS.map((r) => [r.code, r.currency])) as Record<GoldMarket, string>;
/** A sample or a body wash is not what the tools are for. */
export const GOLD_KIND_MIN = 1500;
const slugOf = new Map<string, string>();
export const GOLD_HREF = (id: string) => `/product/${slugOf.get(id) ?? id}`;
export const goldStoreName = (key: string) => STORE_BY_ID[key]?.name ?? key;

export function goldProducts(): GoldProduct[] {
  return getProducts().map((p) => {
    slugOf.set(p.ean, p.slug);
    return {
      id: p.ean,
      name: p.name,
      image: p.img,
      set: p.brand || null,
      offers: GOLD_MARKETS.flatMap((m) => (p.offers[m] ?? []).filter((o) => STORE_BY_ID[o.s]).map((o) => ({ source: o.s, market: m, cents: o.p, inStock: o.st === "in" }))),
    };
  });
}

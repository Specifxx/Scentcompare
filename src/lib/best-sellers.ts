// What our own visitors buy (owner, 2026-12-18: "focus on what people actually are buying"), read at BUILD time only from
// data/demand.json (RiftCompare's /api/demand/sc: buy clicks per product slug, [28 days, 7 days]; the daily import pulls it).
// Orders the ad rails and the takeover pop-up: most clicked first, then what the shops call hot, then the most stocked.
// Never used to order prices, pick "the cheapest" or decide what is listed (that is lib/focus.ts).
import fs from "node:fs";
import path from "node:path";
import type { RegionCode } from "@/site";
import { getProducts, orderableIn } from "./data";
import { hypeOf } from "./hype";
import type { Product } from "./types";

const FILE = path.resolve(process.cwd(), process.env.SC_DATA_DIR || "data/public", "..", "demand.json");
let cache: Map<string, number> | null = null;

/** Buy clicks per product slug over 28 days (zero when the file is missing). */
export function clicksBySlug(file = FILE): Map<string, number> {
  if (cache && file === FILE) return cache;
  const out = new Map<string, number>();
  try {
    const d = JSON.parse(fs.readFileSync(file, "utf8")) as { clicks?: Record<string, number[]> };
    for (const [s, [n = 0] = []] of Object.entries(d.clicks ?? {})) if (n > 0) out.set(s, n);
  } catch {
    /* no demand file: every product has 0 clicks and the order falls back to hype and stores */
  }
  if (file === FILE) cache = out;
  return out;
}

/** Orderable products in a region, best sellers first. PURE given `clicks`. */
export function rankBestSellers(list: readonly Product[], region: RegionCode, clicks: ReadonlyMap<string, number>, hype: (f: Product) => number): Product[] {
  const stores = (f: Product) => f.offers[region]?.length ?? 0;
  return [...list].sort(
    (a, b) => (clicks.get(b.slug) ?? 0) - (clicks.get(a.slug) ?? 0) || hype(b) - hype(a) || stores(b) - stores(a) || a.name.localeCompare(b.name),
  );
}

export function bestSellersIn(region: RegionCode, limit = 24, list: Product[] = getProducts()): Product[] {
  return rankBestSellers(orderableIn(region, list), region, clicksBySlug(), hypeOf).slice(0, limit);
}

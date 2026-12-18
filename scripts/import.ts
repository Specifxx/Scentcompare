// The daily import (import.yml): every store → data/public/products.json,
// meta.json and history.json. Two stores at a time (Shopify 429s a runner that
// pages many shops at once). A store that fails keeps nothing from this run and
// shows in meta.json, where the ops monitor reads it.
import { loadDenylist, withoutDenied } from "@/lib/denylist";
import { execFileSync } from "node:child_process";
import { demandSlugs, focusCatalog, ownDemandSlugs, rememberDemand, STOCKED_CORE_LISTS, steadyDemand, stickyCulled } from "@/lib/focus";
import { categoryOf } from "@/lib/title";
import fs from "node:fs";
import path from "node:path";
import { STORES, type Store } from "@/content/stores";
import { REGION_BY_CODE } from "@/site";
import { dropMirrors, mergeListings, type MergeState } from "@/lib/merge";
import { recordHistory } from "@/lib/history";
import { readShopify, shopifyOwnCurrency, PRODUCT_LOOKUPS_PER_RUN, FRAGRANCE_WORDS, type BarcodeCache, type ReadResult } from "@/lib/import/shopify";
import { readWoo } from "@/lib/import/woocommerce";
import { listingsFromState, type PagesFile } from "@/lib/import/pages";
import { packProducts, unpackProducts } from "@/lib/products-file";
import type { History, Listing, Meta, StoreRun } from "@/lib/types";
import { CARRY_HOURS, stampReads } from "@/lib/import/carry";
import { readBestSellers } from "@/lib/import/bestsellers";
import { hypeScores, isHotScore, mergeHype, type HypeFile } from "@/lib/hype-score";
import { HYPE_SEEDS } from "@/content/hype-seed";
import { buildNotes, type NotesFile } from "@/lib/notes";

const DATA = path.join(process.cwd(), "data");
const read = <T>(p: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA, p), "utf8")) as T;
  } catch {
    return fallback;
  }
};
const write = (p: string, v: unknown, pretty = false) => {
  fs.mkdirSync(path.dirname(path.join(DATA, p)), { recursive: true });
  fs.writeFileSync(path.join(DATA, p), JSON.stringify(v, null, pretty ? 1 : 0) + "\n");
};

const budget = { lookups: PRODUCT_LOOKUPS_PER_RUN };

async function readStore(store: Store, cache: BarcodeCache): Promise<ReadResult> {
  if (store.platform === "woocommerce") return readWoo(store, cache, budget);
  if (store.platform === "pages") return pagesFromState(store);
  const want = REGION_BY_CODE[store.region].currency;
  const own = await shopifyOwnCurrency(store);
  if (own && own !== want) throw new Error(`prices in ${own}, region needs ${want}`);
  return readShopify(store, cache, budget);
}

/** A pages store was read by the import workflow's page jobs (scripts/read-pages.ts) into
 *  data/state/pages/<id>.json: today's listings are its fresh readings. */
function pagesFromState(store: Store): ReadResult {
  const file = read<PagesFile | null>(`state/pages/${store.id}.json`, null);
  if (!file) throw new Error("not read yet (no page state)");
  const today = new Date().toISOString().slice(0, 10);
  let listings = listingsFromState(store, file.pages, today);
  if (store.mixed) listings = listings.filter((l) => FRAGRANCE_WORDS.test(l.title));
  const refused: Record<string, number> = {};
  if (file.run?.stopped) refused[file.run.stopped] = 1;
  return { listings, seen: Object.keys(file.pages).length, refused, noEan: Object.values(file.pages).filter((p) => !p.p.length).length };
}

/** Search Console page demand from this repo's `demand` branch (RiftCompare's sister-demand job); none when unreadable. */
function readDemand(): Set<string> {
  try {
    execFileSync("git", ["fetch", "--quiet", "--depth=1", "origin", "demand"], { stdio: "ignore", timeout: 60_000 });
    const raw = execFileSync("git", ["show", "FETCH_HEAD:gsc-pages.json"], { encoding: "utf8", timeout: 30_000 });
    const s = demandSlugs((JSON.parse(raw) as { pages?: Record<string, number[]> }).pages ?? {});
    console.log(`focus: ${s.size} product pages with search demand`);
    return s;
  } catch {
    console.log("focus: no demand branch, the stocking rule alone decides");
    return new Set();
  }
}

async function main() {
  const only = process.env.STORES?.split(",").filter(Boolean);
  const stores = withoutDenied(only ? STORES.filter((s) => only.includes(s.id)) : STORES, await loadDenylist());
  const cache = read<BarcodeCache>("state/barcodes.json", {});
  const state: MergeState = { slugs: read("state/slugs.json", {}), first: read("state/first-seen.json", {}) };
  const prevMeta = read<Meta | null>("public/meta.json", null);
  const prevProducts = unpackProducts(read<Parameters<typeof unpackProducts>[0]>("public/products.json", null));

  const runs: Record<string, StoreRun> = {};
  const listings: Listing[] = [];
  const queue = stores.slice();
  async function worker() {
    for (let s = queue.shift(); s; s = queue.shift()) {
      const t0 = Date.now();
      try {
        const r = await readStore(s, cache);
        for (const l of r.listings) listings.push(l); // a loop: a store with 100k+ variants overflows a spread (Maximum call stack size exceeded, 2026-11-18)
        runs[s.id] = { ok: true, listings: r.seen, matched: r.listings.length, refused: r.refused, noEan: r.noEan, ms: Date.now() - t0 };
        console.log(`✓ ${s.id}: ${r.seen} products, ${r.listings.length} variants with a barcode, ${r.noEan} without`);
      } catch (e) {
        runs[s.id] = { ok: false, error: (e as Error).message.slice(0, 200), listings: 0, matched: 0, refused: {}, noEan: 0, ms: Date.now() - t0 };
        console.log(`✗ ${s.id}: ${(e as Error).message}`);
      }
    }
  }
  await Promise.all([worker(), worker()]);

  // What is hot now (lib/hype-score.ts): each store's own best-seller list, matched through today's reads. Never fatal.
  let hypeRead: Awaited<ReturnType<typeof readBestSellers>> = {};
  try {
    hypeRead = await readBestSellers(stores, listings, new Date().toISOString().slice(0, 10));
  } catch (e) {
    console.log(`hype: skipped (${(e as Error).message})`);
  }

  // A store that failed today keeps yesterday's offers (marked as they were),
  // so one timeout does not drop a product under the two-store rule. Its
  // listings come back from the previous products file.
  // Only while its last good read is under CARRY_HOURS old (lib/import/carry.ts): after that its old prices leave the site.
  const { carry: failed, expired } = stampReads(runs, prevMeta, new Date());
  for (const id of expired) console.log(`✗ ${id}: not read for over ${CARRY_HOURS} hours; its old offers are dropped`);
  if (failed.size) {
    for (const f of prevProducts) {
      for (const [region, offers] of Object.entries(f.offers)) {
        for (const o of offers ?? []) {
          if (failed.has(o.s)) listings.push({ store: o.s, region: region as Listing["region"], title: f.name, vendor: f.brand, kind: f.cat, ean: f.ean, cents: o.p, st: o.st, url: o.u, img: f.img });
        }
      }
    }
  }

  const mirrored = dropMirrors(listings, STORES.map((s) => s.id));
  for (const [id, of] of Object.entries(mirrored.mirrors)) {
    if (runs[id]) runs[id].mirrorOf = of;
    console.log(`= ${id} carries the same stock as ${of}: counted once`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const merged = mergeListings(mirrored.listings, state, today);
  // Refuse to publish an empty catalogue over a good one. Compared before the cull, against the last run's merged count.
  const prevMerged = prevMeta?.merged ?? prevProducts.length;
  if (prevMerged > 50 && merged.length < prevMerged * 0.5) {
    console.error(`Products fell from ${prevMerged} to ${merged.length}; not publishing.`);
    process.exit(1);
  }
  // The demand cull (lib/focus.ts, owner 2026-12-09): listed only when people find it in search, our visitors viewed or clicked
  // it, the shops call it hot, or the stocked core (7+ stores in one region) carries it.
  const demand = readDemand();
  const own = ownDemandSlugs(read<Parameters<typeof ownDemandSlugs>[0]>("demand.json", null));
  const hype = mergeHype(read<HypeFile | null>("public/hype.json", null), hypeRead, today);
  const scores = hypeScores(merged, hype, HYPE_SEEDS, today);
  // Hottest first (lib/focus.ts HOT_ONLY_MAX keeps the first 200 with no demand of our own): more shops' lists, then more points.
  const hotEans = merged
    .filter((f) => isHotScore(scores.get(f.ean)))
    .sort((a, b) => (scores.get(b.ean)?.stores ?? 0) - (scores.get(a.ean)?.stores ?? 0) || (scores.get(b.ean)?.points ?? 0) - (scores.get(a.ean)?.points ?? 0) || a.ean.localeCompare(b.ean))
    .map((f) => f.ean);
  // state/focus.json: what the last run listed as stocked core (it stays down to CORE_KEEP_STORES, so the line of seven does
  // not flap) and its demand slugs (kept as well when today's reading collapsed: a broken read must not 301 the pages that earn).
  const last = read<{ core?: string[]; demand?: string[]; seen?: Record<string, string> }>("state/focus.json", {});
  // Remembered demand (rememberDemand): the demand API names a different 160 products each day, so a slug stays 28 days after
  // the last reading that named it. A state file from before `seen` existed seeds it with the last run's demand slugs.
  const seenBefore = last.seen ?? Object.fromEntries((last.demand ?? []).map((s) => [s, today]));
  const remembered = rememberDemand(new Set([...demand, ...own]), seenBefore, today);
  const steady = steadyDemand(remembered.demand, last.demand ?? []);
  if (steady.carried) console.log(`::warning::focus: today's demand reading (${demand.size + own.size}) is under half of the last run's (${last.demand?.length}); the last run's demand is kept too.`);
  const { listed: products, culled, core } = focusCatalog(merged, steady.demand, hotEans, new Set(last.core ?? []));
  console.log(`focus: ${products.length} of ${merged.length} products listed (search ${demand.size}, own visitors ${own.size}, remembered demand ${remembered.demand.size}, hot ${hotEans.length}, stocked core ${core.length} (lists: ${STOCKED_CORE_LISTS}))`);
  // History keeps every merged product, so a product that is listed again returns with its chart.
  const history = recordHistory(read<History>("public/history.json", {}), merged, today);

  // "Smells like" (lib/notes.ts): today's readings by barcode; a barcode no store described today keeps yesterday's.
  const notes = buildNotes(mirrored.listings, products.map((f) => f.ean), read<NotesFile>("public/notes.json", {}));

  const meta: Meta = { updatedAt: new Date().toISOString(), products: products.length, merged: merged.length, stores: runs, ebay: prevMeta?.ebay };
  write("public/products.json", packProducts(products));
  // Sticky (lib/focus.ts stickyCulled): every product URL ever published keeps a 301 target, never a 404.
  const listedSlugs = new Set(products.map((f) => f.slug));
  const culledMap = stickyCulled(culled, listedSlugs, read<Record<string, string>>("public/culled.json", {}), prevProducts, Object.values(state.slugs), (s) => categoryOf(s.replace(/-/g, " ")));
  write("public/culled.json", culledMap);
  // Which listed product pages Search Console shows people finding: they keep asking to be indexed (lib/index-tiers.ts).
  write("public/search-demand.json", [...demand].filter((s) => listedSlugs.has(s)).sort(), true);
  write("public/history.json", history);
  write("public/hype.json", hype);
  console.log(`hype: ${Object.keys(hypeRead).length} stores' best-seller lists read today, ${Object.keys(hype.lists).length} in use`);
  write("public/notes.json", notes);
  write("public/meta.json", meta, true);
  write("state/barcodes.json", cache);
  write("state/slugs.json", state.slugs, true);
  write("state/focus.json", { core, demand: [...steady.demand].filter((s) => listedSlugs.has(s)).sort(), seen: remembered.seen });
  write("state/first-seen.json", state.first, true);
  console.log(`\n${products.length} products from ${listings.length} listings (${Object.values(runs).filter((r) => !r.ok).length} store(s) failed, ${PRODUCT_LOOKUPS_PER_RUN - budget.lookups} barcode lookups, ${Object.keys(notes).length} with notes).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

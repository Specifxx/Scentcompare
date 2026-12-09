// The low-traction cull (lib/focus.ts, owner 2026-11-07): which products are listed, and where a culled URL goes.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CORE_STORES, demandSlugs, focusCatalog, ownDemandSlugs, widelyStocked } from "../src/lib/focus";
import type { Offer, Product } from "../src/lib/types";

const o = (s: string, st: Offer["st"] = "in"): Offer => ({ s, p: 1000, st, u: "https://x" });
const P = (slug: string, offers: Product["offers"]) => ({ ean: slug, slug, name: slug, brand: "B", b: "b", cat: "women", size: null, img: null, first: "2026-11-01", offers }) as unknown as Product;

const stores = (n: number, st: Offer["st"] = "in") => Array.from({ length: n }, (_, i) => o(`s${i}`, st));

test("stocked core: seven stores selling today in one region (owner 2026-12-09: demand only)", () => {
  assert.equal(CORE_STORES, 7);
  assert.equal(widelyStocked({ offers: { US: stores(7) } }), true);
  assert.equal(widelyStocked({ offers: { US: stores(6), UK: stores(6), AU: stores(6) } }), false, "regions are not added up");
  assert.equal(widelyStocked({ offers: { US: [...stores(6), o("s9", "out")] } }), false, "a sold-out store does not count");
  assert.equal(widelyStocked({ offers: { US: [...stores(6), o("s0")] } }), false, "one store listing twice counts once");
});

test("only demand keeps a page: search, our visitors, hot, or the stocked core; the rest is culled to its category", () => {
  const { listed, culled } = focusCatalog(
    [P("core", { US: stores(7) }), P("thin", { US: stores(6) }), P("searched", { US: [o("a")] }), P("hot", { US: stores(2) })],
    new Set(["searched"]),
    new Set(["hot"]),
  );
  assert.deepEqual(listed.map((p) => p.slug), ["core", "searched", "hot"]);
  assert.deepEqual(culled, { thin: "women" });
  assert.deepEqual([...demandSlugs({ "/product/a": [1, 1, 3], "/product/b": [0, 10, 5], "/product/c": [0, 9, 5], "/women": [9, 99, 1] })].sort(), ["a", "b"]);
});

test("our own visitors' views and buy clicks count as demand; zero counts and other paths do not", () => {
  const s = ownDemandSlugs({ views: { "/product/a": [3, 1], "/product/z": [0, 0], "/women": [50, 9], "/product/b%C3%A9": [1, 0] }, clicks: { c: [2, 0], d: [0, 0] } });
  assert.deepEqual([...s].sort(), ["a", "bé", "c"]);
  assert.equal(ownDemandSlugs(null).size, 0);
});

test("the import applies it, the half-size guard reads the merged count, and a culled page 301s", () => {
  const imp = fs.readFileSync("scripts/import.ts", "utf8");
  assert.match(imp, /const demand = readDemand\(\);/);
  assert.match(imp, /focusCatalog\(merged, new Set\(\[\.\.\.demand, \.\.\.own\]\), hotEans\)/);
  assert.match(imp, /ownDemandSlugs\(read<.+>\("demand\.json", null\)\)/);
  assert.match(imp, /prevMeta\?\.merged \?\? prevProducts\.length/);
  assert.match(imp, /\}\), merged, today\);/);
  assert.match(fs.readFileSync("src/app/product/[slug]/page.tsx", "utf8"), /culledTarget\(params\.slug\)/);
});

test("the 301 map is sticky: a product that leaves the merge keeps a target, a relisted one leaves the map", async () => {
  const { stickyCulled } = await import("../src/lib/focus");
  const map = stickyCulled({ today: "men" }, new Set(["back"]), { old: "women", back: "women" }, [{ slug: "gone", cat: "unisex" }], ["ever-eau-de-parfum", "back"], () => "guess");
  assert.deepEqual(map, { "ever-eau-de-parfum": "guess", gone: "unisex", old: "women", today: "men" });
  const imp = fs.readFileSync("scripts/import.ts", "utf8");
  assert.match(imp, /stickyCulled\(culled, listedSlugs, read<Record<string, string>>\("public\/culled\.json", \{\}\), prevProducts, Object\.values\(state\.slugs\)/);
});

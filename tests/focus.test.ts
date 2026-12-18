// The low-traction cull (lib/focus.ts, owner 2026-11-07): which products are listed, and where a culled URL goes.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { CAT_FLOOR, CORE_KEEP_STORES, CORE_STORES, demandSlugs, focusCatalog, HOT_ONLY_MAX, STOCKED_CORE_LISTS, ownDemandSlugs, rememberDemand, steadyDemand, widelyStocked } from "../src/lib/focus";
import { retireHubs } from "../src/lib/retired-hubs";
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

test("only demand keeps a page: search, our visitors, or hot; the stocked core alone no longer does (owner 2026-12-18)", () => {
  const { listed, culled, core } = focusCatalog(
    [P("core", { US: stores(7) }), P("thin", { US: stores(6) }), P("searched", { US: [o("a")] }), P("hot", { US: stores(2) })],
    new Set(["searched"]),
    ["hot"],
    new Set(),
    { catFloor: 0 },
  );
  assert.deepEqual(listed.map((p) => p.slug), ["searched", "hot"]);
  assert.deepEqual(culled, { core: "women", thin: "women" });
  assert.deepEqual(core, ["core"], "the core is still worked out, for the switch back");
  assert.equal(STOCKED_CORE_LISTS, false);
  assert.deepEqual([...demandSlugs({ "/product/a": [1, 1, 3], "/product/b": [0, 10, 5], "/product/c": [0, 9, 5], "/women": [9, 99, 1] })].sort(), ["a", "b"]);
});

test("hot products with no demand of our own: only the hottest HOT_ONLY_MAX are listed; a demanded hot one does not use a place", () => {
  assert.equal(HOT_ONLY_MAX, 200);
  const day = [P("h1", { US: stores(2) }), P("h2", { US: stores(2) }), P("h3", { US: stores(2) }), P("seen", { US: stores(2) })];
  const { listed, culled } = focusCatalog(day, new Set(["seen"]), ["seen", "h2", "h1", "h3"], new Set(), { hotOnlyMax: 2, catFloor: 0 });
  assert.deepEqual(listed.map((p) => p.slug), ["h1", "h2", "seen"]);
  assert.deepEqual(Object.keys(culled), ["h3"]);
});

test("no thin section: a section under CAT_FLOOR is topped up with its hottest, then most stocked, culled products", () => {
  assert.equal(CAT_FLOOR, 12);
  const S = (slug: string, n: number, cat: string) => ({ ...P(slug, { US: stores(n) }), cat }) as Product;
  const day = [S("w1", 2, "women"), S("s-few", 2, "sets"), S("s-many", 6, "sets"), S("s-hot", 1, "sets"), S("s-x", 1, "sets")];
  const { listed, culled } = focusCatalog(day, new Set(["w1"]), ["s-hot"], new Set(), { hotOnlyMax: 0, catFloor: 3 });
  assert.deepEqual(listed.map((p) => p.slug), ["w1", "s-few", "s-many", "s-hot"]);
  assert.deepEqual(culled, { "s-x": "sets" });
});

test("our own visitors' views and buy clicks count as demand; zero counts and other paths do not", () => {
  const s = ownDemandSlugs({ views: { "/product/a": [3, 1], "/product/z": [0, 0], "/women": [50, 9], "/product/b%C3%A9": [1, 0] }, clicks: { c: [2, 0], d: [0, 0] } });
  assert.deepEqual([...s].sort(), ["a", "bé", "c"]);
  assert.equal(ownDemandSlugs(null).size, 0);
});

test("the import applies it, the half-size guard reads the merged count, and a culled page 301s", () => {
  const imp = fs.readFileSync("scripts/import.ts", "utf8");
  assert.match(imp, /const demand = readDemand\(\);/);
  assert.match(imp, /rememberDemand\(new Set\(\[\.\.\.demand, \.\.\.own\]\), seenBefore, today\)/);
  assert.match(imp, /steadyDemand\(remembered\.demand, last\.demand \?\? \[\]\)/);
  // The cull reads today's clicks: the demand file is pulled before the store import.
  const wf = fs.readFileSync(".github/workflows/import.yml", "utf8");
  assert.ok(wf.indexOf("name: Home page demand") < wf.indexOf("name: Stores\n"));
  assert.match(imp, /focusCatalog\(merged, steady\.demand, hotEans, new Set\(last\.core \?\? \[\]\)\)/);
  assert.match(imp, /write\("state\/focus\.json", \{ core, demand: /);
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

test("the stocked core does not flap (when switched back on): a product in it yesterday stays down to five stores, a new one still needs seven", () => {
  assert.equal(CORE_KEEP_STORES, 5);
  const day = [P("was6", { US: stores(6) }), P("was5", { US: stores(5) }), P("was4", { US: stores(4) }), P("new6", { US: stores(6) }), P("seven", { US: stores(7) })];
  const { listed, culled, core } = focusCatalog(day, new Set(), [], new Set(["was6", "was5", "was4"]), { coreLists: true, catFloor: 0 });
  assert.deepEqual(listed.map((p) => p.slug), ["was6", "was5", "seven"]);
  assert.deepEqual(Object.keys(culled), ["was4", "new6"]);
  assert.deepEqual(core, ["seven", "was5", "was6"], "what the next run keeps");
  assert.deepEqual(focusCatalog([P("d", { US: stores(1) })], new Set(["d"])).core, [], "a page kept by demand alone is not core");
});

test("a collapsed demand reading keeps the last run's demand; an ordinary day replaces it", () => {
  const last = Array.from({ length: 200 }, (_, i) => `p${i}`);
  const broken = steadyDemand(new Set(["p1", "x"]), last);
  assert.equal(broken.carried, true);
  assert.equal(broken.demand.size, 201);
  const ok = steadyDemand(new Set(last.slice(0, 150)), last);
  assert.equal(ok.carried, false);
  assert.equal(ok.demand.size, 150);
  assert.equal(steadyDemand(new Set(), ["a", "b"]).carried, false, "too few to judge (the first runs)");
});

test("a culled product URL is redirected by the layout, which is what sets the status (the page streams)", () => {
  const layout = fs.readFileSync("src/app/product/[slug]/layout.tsx", "utf8");
  assert.ok(layout.indexOf("permanentRedirect(to)") > 0 && layout.indexOf("permanentRedirect(to)") < layout.indexOf("notFound();"), "redirect before the 404");
});

test("hub pages that vanish keep a redirect: retired = ever published and not live now; one that returns leaves", () => {
  const h = (brands: string[], n = 3) => ({ brands, notes: ["rose"], smells: ["s1"], catPages: { women: n } });
  const d1 = retireHubs(null, h(["chanel", "dior", "kenzo"], 87));
  assert.deepEqual(d1.retired.brands, []);
  const d2 = retireHubs(d1, { ...h(["dior"], 15), notes: [], smells: ["s2"] });
  assert.deepEqual(d2.retired.brands, ["chanel", "kenzo"]);
  assert.deepEqual(d2.retired.notes, ["rose"]);
  assert.deepEqual(d2.retired.smells, ["s1"]);
  assert.equal(d2.retired.catPages.women, 87, "the highest page ever published");
  const d3 = retireHubs(d2, h(["dior", "chanel"], 16));
  assert.deepEqual(d3.retired.brands, ["kenzo"], "a brand that is back is a page again; one still gone stays retired");
  assert.equal(d3.retired.catPages.women, 87);
  // next.config.js serves them: a few rules with many slugs each, a real Location, and never a rule over a live page.
  const { hubRedirects, MAX_SOURCE } = createRequire(import.meta.url)("../retired-hub-redirects.js");
  const rules = hubRedirects(d2) as { source: string; destination: string; permanent: boolean }[];
  assert.deepEqual(rules, [
    { source: "/brands/:slug(chanel|kenzo)", destination: "/brands", permanent: true },
    { source: "/notes/:slug(rose)", destination: "/notes", permanent: true },
    { source: "/smells-like/:slug(s1)", destination: "/smells-like", permanent: true },
    { source: `/women/page/:n(${Array.from({ length: 72 }, (_, i) => i + 16).join("|")})`, destination: "/women", permanent: true },
  ]);
  assert.deepEqual(hubRedirects({ live: h(["chanel"]), retired: { ...h(["chanel", "bad slug", "ok"]), notes: [], smells: [] } }).map((r: { source: string }) => r.source), ["/brands/:slug(ok)"]);
  const many = hubRedirects({ live: h([]), retired: { ...h(Array.from({ length: 600 }, (_, i) => `brand-number-${i}`)), notes: [], smells: [] } });
  assert.ok(many.length > 1 && many.length < 10 && many.every((r: { source: string }) => r.source.length <= MAX_SOURCE + 40), "chunked into a few rules");
  assert.deepEqual(hubRedirects(null), []);
  assert.match(fs.readFileSync("next.config.js", "utf8"), /async redirects\(\) \{[\s\S]*?\.\.\.readHubRedirects\(\),\s+\];/);
  const wf = fs.readFileSync(".github/workflows/import.yml", "utf8");
  assert.ok(wf.indexOf("hub-pages.ts before") < wf.indexOf("scripts/import.ts") && wf.indexOf("scripts/import.ts") < wf.indexOf("hub-pages.ts after"));
});

test("the ops monitor fails on an old URL that is a 404 or a redirect without its Location", async () => {
  const { judgeOldUrls } = await import("../scripts/ops-monitor");
  assert.equal(judgeOldUrls([["/product/a", 308, "/women"], ["/brands/b", 308, "/brands"], ["/product/c", 200, null]]).status, "ok");
  assert.match(judgeOldUrls([["/product/a", 404, null]]).detail, /\/product\/a: HTTP 404/);
  assert.equal(judgeOldUrls([["/product/a", 308, null]]).status, "fail");
  assert.match(judgeOldUrls([["/product/a", 308, null]]).detail, /no Location/);
  assert.equal(judgeOldUrls([]).status, "ok");
});

test("demand is remembered for 28 days after the last reading that named a product", () => {
  // The demand API names a different 160 products each day: a product clicked on the 9th and missing on the 10th stays listed.
  const day1 = rememberDemand(new Set(["a", "b"]), {}, "2026-12-09");
  assert.deepEqual(day1.seen, { a: "2026-12-09", b: "2026-12-09" });
  const day2 = rememberDemand(new Set(["b", "c"]), day1.seen, "2026-12-10");
  assert.deepEqual([...day2.demand], ["a", "b", "c"]);
  assert.deepEqual(day2.seen, { a: "2026-12-09", b: "2026-12-10", c: "2026-12-10" });
  // 28 days after its last reading a slug is forgotten; a bad date in the state file is dropped, never kept for ever.
  const later = rememberDemand(new Set(), { ...day2.seen, x: "soon", y: "2027-03-01" }, "2027-01-06");
  assert.deepEqual(later.seen, { b: "2026-12-10", c: "2026-12-10" });
  assert.deepEqual(rememberDemand(new Set(), later.seen, "2027-01-07").seen, {});
});

// The first line of the home, section and sale pages (lib/answer-lines.ts): price, store, country and day, and only a
// price a second store backs up.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  backedBest, brandLine, brandsLine, cheapestLine, dealsLine, levelIn, nameOnce, pricesLine, productLine, reportLine, riserLine, smellsLikeLine, wantedLine,
} from "../src/lib/answer-lines";
import { getShipping, type Scent, type SmellsLikeAlt } from "../src/lib/data";
import type { HotChart } from "../src/lib/hot100";
import { deliveryFor } from "../src/lib/shipping";
import type { Offer, Product } from "../src/lib/types";

const DAY = "2026-12-21T19:02:11.000Z";
const offer = (s: string, p: number, st: Offer["st"] = "in"): Offer => ({ s, p, st, u: `https://${s}.example/p` });
const product = (name: string, us: Offer[], brand = ""): Product =>
  ({ ean: "0", slug: "x", name, brand, b: "", cat: "men", size: null, img: null, offers: { US: us } }) as unknown as Product;

test("the line says the product, the country, the day, the price and the store", () => {
  const f = product("Creed Aventus (50ml)", [offer("store-b", 29900), offer("store-a", 28400)]);
  assert.equal(wantedLine([f], "US", DAY), "Cheapest Creed Aventus (50ml) in US stores on 21 December 2026: US$284.00 at store-a.");
  assert.equal(wantedLine([f], "US", undefined), null, "no day, no line");
  assert.equal(wantedLine([f], "UK", DAY), null, "not sold there");
});

test("the most wanted product a second store backs up is the one named", () => {
  const alone = product("One store only", [offer("a", 1000)]);
  const soldOut = product("The second store is sold out", [offer("a", 1000), offer("b", 1100, "out")]);
  const farUnder = product("Half of every other store's price", [offer("a", 1000), offer("b", 2100), offer("c", 2200)]);
  const good = product("Backed up", [offer("a", 1000), offer("b", 1200)]);
  for (const f of [alone, soldOut, farUnder]) assert.equal(backedBest(f, "US"), null, f.name);
  assert.match(wantedLine([alone, soldOut, farUnder, good], "US", DAY) ?? "", /^Cheapest Backed up in US stores/);
  assert.equal(wantedLine([alone, soldOut, farUnder], "US", DAY), null);
});

test("a store that is only cheapest before delivery is not named: the product page puts another one first", () => {
  const known = Object.entries(getShipping()).find(([, q]) => deliveryFor(q, 1050) != null)![0];
  assert.equal(backedBest(product("Two answers", [offer("delivery-unknown", 1000), offer(known, 1050)]), "US"), null);
});

test("a house is said once, whatever accents the store's title lost", () => {
  assert.equal(nameOnce({ name: "Lancôme Lancome Idole Eau de Parfum 100ml", brand: "Lancôme" }), "Lancôme Idole Eau de Parfum 100ml");
  assert.equal(nameOnce({ name: "Estée Lauder Estee Lauder Pleasures 50ml", brand: "Estée Lauder" }), "Estée Lauder Pleasures 50ml");
  assert.equal(nameOnce({ name: "Versace Bright Crystal edt 90ml", brand: "Versace" }), "Versace Bright Crystal edt 90ml");
  assert.equal(nameOnce({ name: "Creed Aventus (50ml)", brand: "" }), "Creed Aventus (50ml)");
});

test("a sale page opens with two deals and how far each is under the dearest store", () => {
  const a = product("Montblanc Explorer 100ml", [offer("a", 7900), offer("b", 8999), offer("c", 11000)]);
  const b = product("Versace Eros 100ml", [offer("a", 6000), offer("b", 6500), offer("c", 10000)]);
  const c = product("A third deal", [offer("a", 5000), offer("b", 5100), offer("c", 9000)]);
  const lone = product("Backed by nobody", [offer("a", 2000), offer("b", 9000)]);
  assert.equal(
    dealsLine([lone, a, b, c], "US", DAY),
    "Top deals in US stores on 21 December 2026: Montblanc Explorer 100ml, US$79.00 at a, 28% under the dearest store; Versace Eros 100ml, US$60.00 at a, 40% under the dearest store.",
  );
  assert.match(dealsLine([a], "US", DAY) ?? "", /^Top deal in US stores/);
  assert.equal(dealsLine([lone], "US", DAY), null);
});

test("a product page says the day, the price and the store before the name its heading already says", () => {
  const name = "Viktor & Rolf Spicebomb Extreme Eau de Parfum (90ml)";
  const said = (region: "US" | "NZ", total: number | null, n: number, day?: string) => {
    const l = productLine(product(name, []), region, offer("store-a", 8400), total, n, day);
    return `${l.before}${l.price}${l.after}`;
  };
  assert.equal(said("US", null, 12, DAY), `As of 21 December 2026: US$84.00 at store-a is the cheapest in-stock price in US stores for ${name}, 12 stores compared.`);
  // The store is the cheapest once delivery is counted, and another's item price can be lower: the line says which it means.
  assert.equal(said("US", 8999, 12, DAY), `As of 21 December 2026: US$84.00 at store-a (US$89.99 with delivery) is the cheapest delivered price we found in US stores for ${name}, 12 stores compared.`);
  assert.equal(said("US", 8400, 2, DAY), `As of 21 December 2026: US$84.00 at store-a with free delivery is the cheapest delivered price we found in US stores for ${name}, 2 stores compared.`);
  assert.match(said("NZ", null, 1), /^NZ\$84\.00 at store-a .* in New Zealand stores for .*, 1 store compared\.$/); // no day read, none said
  // Only the size and the barcode stand between the heading and the line: the other sizes can be sixty.
  const page = readFileSync("src/app/product/[slug]/page.tsx", "utf8");
  const at = (x: string) => page.indexOf(x);
  assert.ok(at("<h1") < at("{line.before}") && at("{line.before}") < at("Other sizes and shades"));
});

test("a list names its first two bottles, one size of each, and says it in the singular when only one has a price to name", () => {
  const a = product("Creed Aventus (100ml)", [offer("a", 34499), offer("b", 35500)]);
  const otherSize = product("Creed Aventus (50ml)", [offer("a", 28400), offer("b", 29900)]);
  const lone = product("Backed by nobody 100ml", [offer("a", 2000), offer("b", 9000)]);
  const b = product("Tom Ford Oud Wood 50ml", [offer("b", 12737), offer("a", 13000)]);
  assert.equal(
    pricesLine([a, otherSize, lone, b], "US", DAY),
    "Lowest prices in US stores on 21 December 2026: Creed Aventus (100ml), US$344.99 at a; Tom Ford Oud Wood 50ml, US$127.37 at b.",
  );
  assert.equal(pricesLine([lone, a, otherSize], "US", DAY), "Cheapest Creed Aventus (100ml) in US stores on 21 December 2026: US$344.99 at a.");
  assert.equal(pricesLine([lone], "US", DAY), null);
  assert.equal(pricesLine([a, b], "US", undefined), null, "no day, no line");
});

test("a price guide opens with its own table's first rows, never with one no other store comes near", () => {
  const dear = product("Dear 100ml", [offer("a", 9000), offer("b", 9100)]);
  const cheap = product("Cheap 100ml", [offer("a", 1349), offer("b", 1900)]);
  const next = product("Next 100ml", [offer("b", 1625), offer("a", 1700)]);
  assert.equal(
    cheapestLine([dear, next, cheap], "US", DAY),
    "Cheapest of the 3 most-stocked in US stores on 21 December 2026: Cheap 100ml, US$13.49 at a; Next 100ml, US$16.25 at b.",
  );
  const odd = product("A tenth of every other store's price", [offer("a", 200), offer("b", 2100)]);
  assert.equal(cheapestLine([dear, next, odd], "US", DAY), "Cheapest Next 100ml in US stores on 21 December 2026: US$16.25 at b.", "it is not called the cheapest of the table");
  assert.equal(cheapestLine([odd], "US", DAY), null);
});

test("a brand's typical price needs five bottles in stock; with fewer its page names one bottle", () => {
  const prices = [1900, 2500, 1600, 3000, 1800, 2100];
  const products = prices.map((p, i) => product(`Lattafa ${"ABCDEF"[i]} 100ml`, [offer("a", p), offer("b", p + 100)], "Lattafa"));
  const lattafa = { name: "Lattafa", products };
  const small = { name: "Small House", products: products.slice(0, 4) };
  assert.deepEqual(levelIn(products, "US"), { n: 6, half: 1900 }, "half of them cost this or less");
  assert.equal(levelIn(small.products, "US"), null);
  assert.equal(levelIn(products, "UK"), null, "not sold there");
  assert.equal(brandsLine([small, lattafa], "US", DAY), "Typical lowest price in US stores on 21 December 2026: Lattafa US$19.00.");
  assert.equal(brandsLine([small], "US", DAY), null);
  assert.equal(
    brandLine(lattafa, products, "US", DAY),
    "Half of the 6 Lattafa fragrances in US stores cost US$19.00 or less on 21 December 2026. Lattafa A 100ml is US$19.00 at a.",
  );
  assert.equal(brandLine(small, small.products, "US", DAY), "Cheapest Lattafa A 100ml in US stores on 21 December 2026: US$19.00 at a.");
});

test("a smells-like page names a bottle among its first three cards, and says when it is not the closest", () => {
  const scent = (rep: Product) => ({ rep, name: rep.name, brand: rep.brand }) as unknown as Scent;
  const alt = (rep: Product, saving: number) => ({ scent: scent(rep), overlap: 0.5, shared: [], saving: { US: saving } }) as unknown as SmellsLikeAlt;
  const ref = scent(product("Creed Aventus (100ml)", [offer("a", 34499), offer("b", 39900)]));
  const club = alt(product("Club De Nuit 105ml", [offer("a", 2489), offer("b", 2600)]), 0.93);
  const lone = (n: number) => alt(product(`Backed by nobody ${n}`, [offer("a", 1000), offer("b", 9000)]), 0.9);
  assert.equal(
    smellsLikeLine(ref, [club], "US", DAY),
    "Closest cheaper match by notes in US stores on 21 December 2026: Club De Nuit 105ml, US$24.89 at a, 93% less per ml than Creed Aventus (100ml) at US$344.99.",
  );
  assert.match(smellsLikeLine(ref, [lone(1), club], "US", DAY) ?? "", /^A close, cheaper match by notes in US stores .*: Club De Nuit 105ml/);
  assert.equal(smellsLikeLine(ref, [lone(1), lone(2), lone(3), club], "US", DAY), null, "the fourth card is no close match");
  assert.equal(smellsLikeLine(ref, [lone(1), club], "US", DAY, 1), null, "the index's example is the closest one or none");
  assert.equal(smellsLikeLine(scent(product("Sold out", [offer("a", 1000, "out")])), [club], "US", DAY), null);
});

test("the Hot 100 opens with its own first two rises, the price report with its two typical prices", () => {
  const f = product("Cartier La Panthère (100ml)", []), g = product("Xerjoff Erba Pura (50ml)", []);
  const chart = { through: "2026-12-21", from: "2026-12-14", rows: [{ f, before: 9900, after: 14499 }, { f: g, before: 9198, after: 12263 }, { f, before: 1, after: 2 }] } as unknown as HotChart;
  assert.equal(
    riserLine(chart, "US"),
    "Up most in US stores in the week to 21 December 2026: Cartier La Panthère (100ml), US$99.00 to US$144.99; Xerjoff Erba Pura (50ml), US$91.98 to US$122.63.",
  );
  assert.equal(riserLine(null, "US"), null);
  const men = product("Men 100ml", [offer("a", 6000), offer("b", 12000)]);
  const women = { ...product("Women 100ml", [offer("a", 7000), offer("b", 14000)]), cat: "women" } as Product;
  assert.equal(
    reportLine([men, women], "US", DAY),
    "The cheapest price in US stores on 21 December 2026 is typically US$70.00 for a women's perfume and US$60.00 for a men's cologne, 50% under the dearest store's.",
  );
  assert.equal(reportLine([men], "US", DAY), null, "both figures or no line");
});

test("the list pages open with their line, before anything they say about themselves", () => {
  const pages: [path: string, line: string, about: string][] = [
    ["brands/page.tsx", "brandsLine(", "the most stocked first"],
    ["brands/[slug]/page.tsx", "brandLine(", "compared by barcode"],
    ["guides/[slug]/page.tsx", "cheapestLine(", "only the store&apos;s price differs"],
    ["smells-like/page.tsx", "say={example}", "Pick a bestseller"],
    ["smells-like/[slug]/page.tsx", "smellsLikeLine(", "Real perfumes from other houses"],
    ["notes/[note]/page.tsx", "say={(code) => pricesLine(", "in their notes, the most widely stocked first"],
    ["deals/page.tsx", "say={(code) => dealsLine(", "All in stock and at least 10%"],
    ["black-friday/page.tsx", "say={(code) => dealsLine(", "Black Friday is {longDate(bf)}"],
    ["cyber-monday/page.tsx", "say={(code) => dealsLine(", "Cyber Monday is {longDate("],
    ["popular/page.tsx", "say={(code) => pricesLine(", "Ranked by how many"],
    ["compare-perfume-prices/page.tsx", "say={(code) => pricesLine(", "matched by barcode"],
    ["hot-100/page.tsx", "say={(code) => riserLine(", "Ranked by how much"],
    ["price-report/page.tsx", "say={(code) => reportLine(", "Free to quote with a link"],
    ["blog/[slug]/page.tsx", "say={(code) => leads[code]}", "{p.description}</span>"],
  ];
  for (const [path, line, about] of pages) {
    const page = readFileSync(`src/app/${path}`, "utf8");
    const at = page.lastIndexOf(line);
    assert.ok(at > 0 && page.indexOf(about, at) > at, path);
  }
});

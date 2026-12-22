// The first line of the home, section and sale pages (lib/answer-lines.ts): price, store, country and day, and only a
// price a second store backs up.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { backedBest, dealsLine, nameOnce, productLine, wantedLine } from "../src/lib/answer-lines";
import { getShipping } from "../src/lib/data";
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

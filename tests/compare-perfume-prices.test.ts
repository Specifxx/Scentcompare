// Compare perfume prices landing page (SEO, 2026-12-02): the head page lists real
// counts from the site's own data, cheapest-first proof lists, and a FAQ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { allSitemapUrls } from "../src/lib/sitemap";
import { DESCRIPTION_MAX, TITLE_MAX, fitDescription, fitTitle } from "../src/lib/seo";
import { SITE } from "../src/site";
import { activeStores, bestIn, catCounts, dealsIn, getBrands, getProducts, orderableIn, productsOfCat } from "../src/lib/data";
import { popularNow } from "../src/lib/ratings";

const read = (p: string) => readFileSync(p, "utf8");
const PAGE = "src/app/compare-perfume-prices/page.tsx";

test("compare perfume prices: in the sitemap, title and description fit", () => {
  const urls = allSitemapUrls().map((x) => x.url);
  assert.ok(urls.includes(`${SITE.url}/compare-perfume-prices`), "head page is in the sitemap");
  assert.equal(new Set(urls).size, urls.length, "no URL twice");
  assert.ok(urls.length < 600, `${urls.length} URLs`);
  const src = read(PAGE);
  const title = src.match(/title: "([^"]+)"/)![1];
  assert.equal(fitTitle(title), title, "title fits with the site suffix");
  assert.ok(`${title} | ${SITE.name}`.length <= TITLE_MAX, title);
  assert.match(title, /^Compare perfume prices/);
  const desc = src.match(/description:\s*\n?\s*"([^"]+)"/)![1];
  assert.ok(desc.length <= DESCRIPTION_MAX, `${desc.length}: ${desc}`);
  assert.equal(fitDescription(desc), desc);
  assert.ok(src.includes('alternates: { canonical: "/compare-perfume-prices" }'), "canonical is the page itself");
  assert.ok(src.includes("<Crumbs"), "breadcrumbs on the page");
  assert.ok(src.includes("faqLd(FAQ)"), "FAQPage JSON-LD for the printed FAQ");
});

test("compare perfume prices: counts come from the site's own data", () => {
  // Floors follow the demand trim of 2026-12-09 (owner: only products with demand are listed; 14,159 became about 2,000) and the cull to what people buy of 2026-12-18 (about 2,338 became 645).
  // The old floors (10,000 products, 1,000 men's, 100 a house) kept CI red on main from that day.
  const all = getProducts();
  assert.ok(all.length >= 500, `products with offers: ${all.length}`);
  const brands = getBrands();
  assert.ok(brands.length >= 50, `brands: ${brands.length}`);
  assert.ok(Object.keys(activeStores()).length >= 50, `stores: ${Object.keys(activeStores()).length}`);
  const counts = catCounts();
  assert.equal(Object.values(counts).reduce((n, c) => n + c, 0), all.length, "section counts add up to the catalogue");
  assert.ok(counts.men >= 150, `men's colognes: ${counts.men}`);
  // The by-house section lists only houses with real depth.
  assert.ok(brands.slice(0, 12).every((b) => b.products.length >= 10), "top 12 houses each have 10+ products");
  assert.ok(productsOfCat("men").length === counts.men, "men's section matches its count");
});

test("compare perfume prices: proof lists are cheapest first, dearest first, or most popular first", () => {
  for (const region of ["US", "UK", "CA", "AU", "NZ", "EU"] as const) {
    const inStock = orderableIn(region);
    assert.ok(inStock.length >= 300, `${region} in stock: ${inStock.length}`);
    const pop = popularNow(region, 8);
    assert.equal(pop.length, 8, `${region} popular`);
    assert.ok(pop.every((f) => inStock.includes(f)), `${region} popular is in stock`);
    const deals = dealsIn(region, 8);
    assert.ok(deals.length >= 4, `${region} deals: ${deals.length}`);
    const spreads = deals.map((d) => d.spread);
    assert.deepEqual([...spreads].sort((a, b) => b - a), spreads, `${region} biggest savings first`);
    const pricey = inStock
      .map((f) => ({ f, b: bestIn(f, region) }))
      .filter((x) => x.b)
      .sort((a, b) => b.b!.offer.p - a.b!.offer.p)
      .slice(0, 8);
    const prices = pricey.map((x) => x.b!.offer.p);
    assert.deepEqual([...prices].sort((a, b) => b - a), prices, `${region} highest-priced first`);
    assert.ok(pricey[0].b!.offer.p >= 10000, `${region} priciest is a real dear bottle: ${pricey[0].b!.offer.p}`);
  }
});

test("compare perfume prices: FAQ answers the cologne question and the page links its sections", () => {
  const src = read(PAGE);
  assert.ok(src.includes("How do I compare cologne prices?"), "cologne variant is a section, not a second page");
  assert.ok(src.includes('href="/men"'), "cologne section links to /men");
  assert.ok(src.includes('href={`/brands/${b.slug}`}'), "by-house section links to brand pages");
  assert.ok(!src.includes("compare-cologne-prices"), "no second cologne page");
  for (const q of ["Where is the cheapest place to buy perfume?", "Are the fragrances genuine?", "Do the prices include shipping?", "Which countries do you compare?"]) {
    assert.ok(src.includes(q), q);
  }
});

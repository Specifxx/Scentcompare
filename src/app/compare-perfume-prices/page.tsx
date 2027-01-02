import { InlineAds } from "@/components/InlineAds";
import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, REGIONS, type RegionCode } from "@/site";
import { activeStores, bestIn, catCounts, dealsIn, getBrands, getMeta, getProducts, orderableIn, productsOfCat, type Best } from "@/lib/data";
import { pricesLine } from "@/lib/answer-lines";
import { popularNow } from "@/lib/ratings";
import { AnswerLine } from "@/components/AnswerLine";
import { TileGrid } from "@/components/ProductTile";
import { PageHead, Section } from "@/components/Section";
import { Crumbs, JsonLd, faqLd } from "@/lib/seo";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Compare perfume prices",
  description:
    "Compare perfume prices across real fragrance stores in the US, UK, Canada, Australia, New Zealand and Europe, matched by barcode, bottle size by bottle size.",
  alternates: { canonical: "/compare-perfume-prices" },
};

const FAQ: [string, string][] = [
  [
    "Where is the cheapest place to buy perfume?",
    "It depends on the bottle and where you live: a different fragrance store is cheapest for different scents, and prices move every week. We compare every store's own price for the same barcode, bottle size by bottle size, every day, and show the cheapest in-stock store first for your country.",
  ],
  [
    "How do I compare cologne prices?",
    "Men's cologne is compared the same way, in the Men's cologne section: every store's own price for the same barcode and bottle size, cheapest in-stock store first for your country. Aftershaves are in the same section.",
  ],
  [
    "Are the fragrances genuine?",
    "We only list real fragrance stores selling new, boxed bottles, never open marketplaces where fakes hide. A listing is matched only by the barcode on the box, so testers, unboxed bottles, decants, samples, dupes and damaged stock are left out.",
  ],
  [
    "Do the prices include shipping?",
    "No. They are each store's listed item price in its own currency, never converted. Shipping and free-delivery thresholds differ by store, so check the checkout before you buy.",
  ],
  [
    "Which countries do you compare?",
    "The United States, the United Kingdom, Canada, Australia, New Zealand and Europe. Each country compares only the stores that sell there in its own currency.",
  ],
  [
    "Why does the cheapest store change?",
    "Stores reprice and sell out through the week, so the cheapest in-stock store for a bottle changes. Prices are re-read every day, and each product keeps its price history, so you can tell a real deal from a usual price.",
  ],
];

/** Highest best price first, in-stock only: the dearest end of what is compared. */
function priciestIn(region: RegionCode, limit = 8): Product[] {
  return orderableIn(region)
    .map((f) => ({ f, b: bestIn(f, region) }))
    .filter((x): x is { f: Product; b: Best } => x.b !== null)
    .sort((a, b) => b.b.offer.p - a.b.offer.p || a.f.name.localeCompare(b.f.name))
    .slice(0, limit)
    .map((x) => x.f);
}

export default function ComparePerfumePrices() {
  const all = getProducts();
  const total = all.length;
  const brands = getBrands();
  const stores = Object.keys(activeStores()).length;
  const counts = catCounts();
  const topBrands = brands.slice(0, 12);
  const menCount = counts.men;
  const men = productsOfCat("men");
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Crumbs items={[{ name: "Compare perfume prices", path: "/compare-perfume-prices" }]} />
      <PageHead region
        eyebrow="Compare prices"
        title="Compare perfume prices"
        sub={
          <>
            {/* Two of the most popular bottles and their prices today (AI answers, 2026-12-23; lib/answer-lines.ts). */}
            <AnswerLine say={(code) => pricesLine(popularNow(code, 8), code, getMeta()?.updatedAt)} />
            We compare {total.toLocaleString("en-US")} perfumes and colognes from {brands.length.toLocaleString("en-US")} houses across{" "}
            {stores.toLocaleString("en-US")} fragrance stores in the US, UK, Canada, Australia, New Zealand and Europe every day, matched by barcode.
          </>
        }
      />
      {REGIONS.map((r) => {
        const inStock = orderableIn(r.code);
        const regionStores = new Set(
          inStock.flatMap((f) => (f.offers[r.code] ?? []).filter((o) => o.st !== "out").map((o) => o.s)),
        ).size;
        const pop = popularNow(r.code, 8);
        const deals = dealsIn(r.code, 8).map((d) => d.f);
        const pricey = priciestIn(r.code, 8);
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            <Section title={`Most popular ${r.phrase}`} sub={`${inStock.length.toLocaleString("en-US")} products in stock ${r.phrase} at ${regionStores} stores.`}>
              <TileGrid products={pop} region={r.code} />
            </Section>
            {deals.length > 0 && (
              <Section title={`Biggest savings ${r.phrase}`} sub="Largest gap between the cheapest and the dearest in-stock store.">
                <TileGrid products={deals} region={r.code} />
              </Section>
            )}
            {pricey.length > 0 && (
              <Section title={`Highest-priced in stock ${r.phrase}`} sub="The dearest end of what is compared, cheapest store first on each bottle.">
                <TileGrid products={pricey} region={r.code} />
              </Section>
            )}
          </div>
        );
      })}
      <Section title="Compare by section">
        <ul className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => counts[c.key] > 0).map((c) => (
            <li key={c.key}>
              <Link prefetch={false} href={`/${c.key}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium transition hover:border-soft">
                {c.name} <span className="text-xs text-soft">{counts[c.key].toLocaleString("en-US")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Compare cologne prices" sub={`${menCount.toLocaleString("en-US")} men's colognes and aftershaves, compared the same way as everything else on this page.`}>
        <p className="max-w-3xl text-[15px] leading-relaxed text-soft">
          Men&apos;s cologne lives in its own section, so it is never buried under women&apos;s perfume:{" "}
          <Link prefetch={false} href="/men" className="font-medium text-ink underline-offset-4 hover:underline">
            compare men&apos;s cologne prices
          </Link>{" "}
          by barcode and bottle size, cheapest in-stock store first for your country. The men&apos;s scents shoppers open most in the US
          include{" "}
          {popularNow("US", 4, men).map((f, i, arr) => (
            <span key={f.slug}>
              <Link prefetch={false} href={`/product/${f.slug}`} className="font-medium text-ink underline-offset-4 hover:underline">
                {f.name}
              </Link>
              {i < arr.length - 2 ? ", " : i === arr.length - 2 ? " and " : ""}
            </span>
          ))}
          .
        </p>
      </Section>
      <Section title="Compare by house" sub="The houses with the deepest catalogues on ScentCompare; every one has its own brand page with every bottle compared.">
        <ul className="flex flex-wrap gap-2">
          {topBrands.map((b) => (
            <li key={b.slug}>
              <Link prefetch={false} href={`/brands/${b.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium transition hover:border-soft">
                {b.name} <span className="text-xs text-soft">{b.products.length.toLocaleString("en-US")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <section className="mt-12 max-w-3xl md:mt-16">
        <h2 data-reveal className="h-display mb-4 text-2xl sm:text-3xl">Questions</h2>
        <div data-reveal="stagger" className="space-y-5">
          {FAQ.map(([q, a]) => (
            <div key={q}>
              <h3 className="font-semibold">{q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-soft">{a}</p>
            </div>
          ))}
        </div>
      </section>
      <InlineAds page="compare-perfume-prices" />
      <JsonLd data={faqLd(FAQ)} />
    </div>
  );
}

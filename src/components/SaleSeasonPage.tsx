import type { Metadata } from "next";
import Link from "next/link";
import { REGIONS, type RegionCode } from "@/site";
import { dealsIn, getMeta } from "@/lib/data";
import { dealsLine } from "@/lib/answer-lines";
import { rankProducts } from "@/lib/home-demand";
import type { Product } from "@/lib/types";
import { AnswerLine } from "@/components/AnswerLine";
import { TileGrid } from "@/components/ProductTile";
import { PageHead } from "@/components/Section";
import { listRegions, saleAbout, saleHeading, saleWhen, saleYear, SALE_SEASONS, type SaleSlug, saleIndexable } from "@/lib/sale-seasons";

// The seasonal sale pages, /boxing-day, /january-sales, /lunar-new-year and /valentines-day (DECISIONS.md, "Seasonal sale
// pages", 2026-11-02): one URL each kept every year, with the Black Friday page's rows (dealsIn per region), prerendered at the
// daily build like every page. Every region's deals are in the HTML (CSS shows the visitor's), so the wording names them all.
const year = (slug: SaleSlug) => saleYear(slug, new Date().toISOString().slice(0, 10));
const PLACES = listRegions(REGIONS.map((r) => r.phrase.replace(/^(in|from) /, "")));

export function saleMetadata(slug: SaleSlug): Metadata {
  const y = year(slug);
  return {
    title: `Fragrance ${saleHeading(slug, y)}`,
    description: `${SALE_SEASONS[slug].name} ${y} perfume deals: in stock today and at least 10% under the dearest store. Same barcode, same size, updated daily.`,
    alternates: { canonical: `/${slug}` },
    ...(saleIndexable(slug, new Date().toISOString().slice(0, 10)) ? {} : { robots: { index: false, follow: true } }),
  };
}

export function SaleSeasonPage({ slug }: { slug: SaleSlug }) {
  const y = year(slug);
  const checkedAt = getMeta()?.updatedAt;
  const deals = Object.fromEntries(REGIONS.map((r) => [r.code, dealsIn(r.code, 60).map((d) => d.f)])) as Record<RegionCode, Product[]>;
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        eyebrow={SALE_SEASONS[slug].name}
        title={`Fragrance ${saleHeading(slug, y)}`}
        sub={
          <>
            {/* The most wanted deals first, then when the day is (AI answers, 2026-12-22): what it is stands under the products. */}
            <AnswerLine say={(code) => dealsLine(rankProducts(deals[code], code), code, checkedAt)} />
            {saleWhen(slug, y)}
          </>
        }
      />
      {REGIONS.map((r) => (
        <div key={r.code} className={`rp rp-${r.code}`}>
          {deals[r.code].length ? <TileGrid products={deals[r.code]} region={r.code} /> : <p className="card p-6 text-center text-soft">No product is 10% under the dearest store {r.phrase} today.</p>}
        </div>
      ))}
      <p className="mt-8 max-w-[62ch] text-sm leading-relaxed text-soft">
        {saleAbout(slug, y)} These are today&apos;s in-stock products across {PLACES} where the cheapest store is at least 10% under the dearest in your region: same
        barcode, same size. We only see what a store asks when we read its prices, so check the store&apos;s page before you buy.
      </p>
      <p className="mt-8 text-sm text-soft">
        <Link prefetch={false} href="/black-friday" className="underline">Black Friday deals</Link> · <Link prefetch={false} href="/deals" className="underline">fragrance deals today</Link> · <Link prefetch={false} href="/popular" className="underline">Popular products</Link> ·{" "}
        <Link prefetch={false} href="/stores" className="underline">Stores we compare</Link>
      </p>
    </div>
  );
}

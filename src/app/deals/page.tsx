import { PremiumLine } from "@/components/plans/PremiumLine";
import Link from "next/link";
import { InlineAds } from "@/components/InlineAds";
import type { Metadata } from "next";
import { CORE_SALES, salesInSeason } from "@/lib/sale-seasons";
import { REGIONS, type RegionCode } from "@/site";
import { dealsIn, getMeta } from "@/lib/data";
import { dealsLine } from "@/lib/answer-lines";
import { hotFirst } from "@/lib/hype";
import { AnswerLine } from "@/components/AnswerLine";
import { TileGrid } from "@/components/ProductTile";
import { PageHead } from "@/components/Section";
import { ShareButton } from "@/components/ShareButton";
import { fanOf } from "@/lib/list-fan";
import { CatPills } from "@/components/list/CatPills";

export const metadata: Metadata = {
  title: "Fragrance deals today",
  description: "Perfume where the cheapest store is at least 10% under the dearest, in stock today. Same barcode, same size, per region, updated daily.",
  alternates: { canonical: "/deals" },
};

// What is hot now first (owner, 2026-12-07), then the biggest gap: a saving on a fragrance people are buying this week.
const dealsShown = (region: RegionCode) => hotFirst(dealsIn(region, 60), (d) => d.f).map((d) => d.f);

export default function Deals() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        fan={fanOf(dealsShown("US"))}
        title="Fragrance deals today"
        sub={
          <>
            {/* The first two deals a second store's price backs up (AI answers, 2026-12-23; lib/answer-lines.ts). */}
            <AnswerLine say={(code) => dealsLine(dealsShown(code), code, getMeta()?.updatedAt)} />
            All in stock and at least 10% under the dearest store in your region: same barcode, same size.
          </>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <ShareButton title="Fragrance deals today" path="/deals" medium="deals" />
        <Link prefetch={false} href="/codes" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-card px-4 text-sm font-semibold hover:border-accent/50">
          Store discount codes →
        </Link>
      </div>
      {/* The seasonal sale pages in season: this page is their way in (crawl audit, 2026-12-22: only the sitemap led to them). */}
      <p className="mb-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {salesInSeason(CORE_SALES, new Date().toISOString().slice(0, 10)).map((s) => (
          <Link key={s.slug} href={`/${s.slug}`} prefetch={false} className="font-semibold text-accent underline-offset-2 hover:underline">{s.linkLabel}</Link>
        ))}
        <Link href="/is-this-a-good-price" prefetch={false} className="font-semibold text-accent underline-offset-2 hover:underline">Is this a good price?</Link>
        <Link href="/price-report" prefetch={false} className="font-semibold text-accent underline-offset-2 hover:underline">Price report</Link>
      </p>
      <CatPills />
      {REGIONS.map((r) => {
        const deals = dealsShown(r.code);
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {deals.length ? <TileGrid products={deals} region={r.code} /> : <p className="card p-6 text-center text-soft">No deals {r.phrase} today. Check back after tomorrow&apos;s price check.</p>}
          </div>
        );
      })}
      <PremiumLine at="deals" />
      <InlineAds page="deals" />
    </div>
  );
}

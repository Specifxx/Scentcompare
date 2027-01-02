import { InlineAds } from "@/components/InlineAds";
import type { Metadata } from "next";
import Link from "next/link";
import { REGIONS, type RegionCode } from "@/site";
import { getHistory, getProducts } from "@/lib/data";
import { money } from "@/lib/format";
import { riserLine } from "@/lib/answer-lines";
import { hotChart, hotDate, hotMove, hotName, HOT_MIN_PCT, type HotChart } from "@/lib/hot100";
import { AnswerLine } from "@/components/AnswerLine";
import { PageHead } from "@/components/Section";
import { ShareButton } from "@/components/ShareButton";

// /hot-100: the weekly Hot 100 (lib/hot100.ts; owner, 2026-11-18), the one URL a week's Reddit post links. Prerendered at the
// day's build like every page; every region's chart is in the HTML and CSS shows the visitor's (.rp-XX).
const NOUN = "fragrance";

export const metadata: Metadata = {
  title: `Hot 100: this week's biggest ${NOUN} price risers`,
  description: `The ${NOUN} products whose cheapest store price rose most in the last seven days, ranked per region, with each one's place on last week's chart. From our daily price history.`,
  alternates: { canonical: "/hot-100" },
};

export default function Hot100() {
  const products = getProducts();
  const history = getHistory();
  const charts = Object.fromEntries(REGIONS.map((r) => [r.code, hotChart(products, history, r.code)])) as Record<RegionCode, HotChart | null>;
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        eyebrow="This week"
        title={`${NOUN[0].toUpperCase()}${NOUN.slice(1)} Hot 100`}
        sub={
          <>
            {/* The chart's own first two rows (AI answers, 2026-12-23; lib/answer-lines.ts). */}
            <AnswerLine say={(code) => riserLine(charts[code], code)} />
            Ranked by how much the cheapest in-stock price rose in seven days, {HOT_MIN_PCT}% or more at two or more stores, with last week&apos;s place.
          </>
        }
      />
      <ShareButton title={`${NOUN[0].toUpperCase()}${NOUN.slice(1)} Hot 100`} path="/hot-100" medium="deals" className="mb-6" />
      {REGIONS.map((r) => {
        const c = charts[r.code];
        const rows = c?.rows ?? [];
        return (
          <section key={r.code} className={`rp rp-${r.code}`}>
            {rows.length ? (
              <>
                <h2 className="mb-3 text-lg font-semibold">
                  {r.name}: the {hotName(rows.length)}, {hotDate(c!.from)} to {hotDate(c!.through)}
                </h2>
                <ol className="card divide-y divide-line">
                  {rows.map((x) => (
                    <li key={x.f.slug} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                      <span className="w-8 shrink-0 text-right text-base font-bold tabular-nums">{x.rank}</span>
                      <span className="w-10 shrink-0 text-center text-xs font-semibold text-soft">{hotMove(x, c!.lastWeekSize)}</span>
                      <Link prefetch={false} href={`/product/${x.f.slug}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                        {x.f.name}
                        {x.f.size ? <span className="text-soft"> {x.f.size}</span> : null}
                      </Link>
                      <span className="hidden tabular-nums text-soft sm:inline">{money(x.before, r.code)} →</span>
                      <span className="tabular-nums">{money(x.after, r.code)}</span>
                      <span className="w-16 shrink-0 text-right font-semibold tabular-nums">+{x.pct}%</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="card p-6 text-center text-soft">No product&apos;s price rose {HOT_MIN_PCT}% or more this week {r.phrase}.</p>
            )}
          </section>
        );
      })}
      <p className="mt-6 max-w-3xl text-sm text-soft">
        Prices exclude delivery. One store selling out or listing a product can move the cheapest price, so a single week is a short window: this is what the shelves did, not a forecast.{" "}
        <Link prefetch={false} href="/deals" className="font-medium hover:underline">
          Today&apos;s deals →
        </Link>
      </p>
      {/* The one ad block (owner, 2026-11-13; added here 2026-11-19): after the page's content. */}
      <InlineAds page="hot-100" />
    </div>
  );
}

import { InlineAds } from "@/components/InlineAds";
import type { Metadata } from "next";
import { REGIONS } from "@/site";
import { newestIn } from "@/lib/data";
import { TileGrid } from "@/components/ProductTile";
import { PageHead } from "@/components/Section";
import { fanOf } from "@/lib/list-fan";
import { CatPills } from "@/components/list/CatPills";

export const metadata: Metadata = {
  title: "New perfume in stores",
  description: "Fragrances that just appeared at two or more stores, newest first, with every store's price compared.",
  alternates: { canonical: "/new" },
};

export default function NewProducts() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region fan={fanOf(newestIn("US", 24))} title="New arrivals" sub="Products that most recently appeared at two or more stores, newest first." />
      <CatPills />
      {REGIONS.map((r) => {
        const list = newestIn(r.code, 60);
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {list.length ? <TileGrid products={list} region={r.code} /> : <p className="card p-6 text-center text-soft">Nothing new {r.phrase} yet.</p>}
          </div>
        );
      })}
      <InlineAds page="new" />
    </div>
  );
}

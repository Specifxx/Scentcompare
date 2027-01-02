import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, getMeta } from "@/lib/data";
import { brandsLine, levelIn } from "@/lib/answer-lines";
import { money } from "@/lib/format";
import { AnswerLine } from "@/components/AnswerLine";
import { PageHead } from "@/components/Section";
import { fanOf } from "@/lib/list-fan";
import { ListCard } from "@/components/list/ListCard";

export const metadata: Metadata = {
  title: "Perfume brands: compare prices by brand",
  description: "Every perfume and fragrance brand ScentCompare compares, A to Z, with how many of its products are priced across stores today.",
  alternates: { canonical: "/brands" },
};

export default function Brands() {
  const brands = getBrands();
  const checkedAt = getMeta()?.updatedAt;
  const byLetter = new Map<string, typeof brands>();
  for (const b of brands.slice().sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }))) {
    const l = /^[a-z]/i.test(b.name) ? b.name[0].toUpperCase() : "#";
    byLetter.set(l, [...(byLetter.get(l) ?? []), b]);
  }
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        fan={fanOf(brands.slice(0, 6).flatMap((b) => b.products.filter((f) => f.img).slice(0, 1)))}
        title="Perfume brands"
        sub={
          <>
            {/* What the most stocked houses cost today, then the order (AI answers, 2026-12-23; lib/answer-lines.ts). */}
            <AnswerLine say={(code) => brandsLine(brands, code, checkedAt)} />
            {brands.length} brands, the most stocked first, then A to Z.
          </>
        }
      />
      <section className="line-up mb-12">
        {brands.slice(0, 12).map((b) => (
          <ListCard
            key={b.slug}
            href={`/brands/${b.slug}`}
            name={b.name}
            products={b.products}
            sub={
              <>
                {b.products.length} products
                <AnswerLine say={(code) => { const l = levelIn(b.products, code); return l && `, typically ${money(l.half, code)}`; }} />
              </>
            }
          />
        ))}
      </section>
      <div className="columns-2 gap-8 sm:columns-3 lg:columns-4">
        {[...byLetter.entries()].map(([l, list]) => (
          <div key={l} className="mb-6 break-inside-avoid">
            <h2 className="eyebrow mb-2">{l}</h2>
            <ul className="space-y-1 text-sm">
              {list.map((b) => (
                <li key={b.slug}>
                  <Link prefetch={false} href={`/brands/${b.slug}`} className="hover:underline">
                    {b.name}
                  </Link>{" "}
                  <span className="text-soft">{b.products.length}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

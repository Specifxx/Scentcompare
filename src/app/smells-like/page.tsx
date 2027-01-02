import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, type RegionCode } from "@/site";
import { getMeta, smellsLikePages } from "@/lib/data";
import { smellsLikeLine } from "@/lib/answer-lines";
import { rankProducts } from "@/lib/home-demand";
import { AnswerLine } from "@/components/AnswerLine";
import { PageHead } from "@/components/Section";
import { Crumbs } from "@/lib/seo";
import { fanOf } from "@/lib/list-fan";
import { ListCard } from "@/components/list/ListCard";

export const metadata: Metadata = {
  title: "Smells like, costs less: real perfumes with the same notes for less",
  description: "Pick a perfume you love and see real fragrances from other houses with the most notes in common that cost less per ml. Never dupes or clones; every price compared across stores.",
  alternates: { canonical: "/smells-like" },
};

export default function SmellsLikeIndex() {
  const pages = smellsLikePages();
  const byRep = new Map(pages.map((x) => [x.ref.rep, x]));
  // One worked example: the most wanted perfume whose closest match has a price to name today (AI answers, 2026-12-23; lib/answer-lines.ts).
  const example = (code: RegionCode) => {
    for (const f of rankProducts([...byRep.keys()], code)) {
      const x = byRep.get(f)!;
      const line = smellsLikeLine(x.ref, x.alts, code, getMeta()?.updatedAt, 1);
      if (line) return line;
    }
    return null;
  };
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Crumbs items={[{ name: "Smells like", path: "/smells-like" }]} />
      <PageHead region
        fan={fanOf(pages.map((x) => x.ref.rep))}
        title="Love a perfume? Find the same notes for less"
        sub={
          <p>
            <AnswerLine say={example} />
            Pick a bestseller for real perfumes from other houses whose notes overlap most, each cheaper per ml, never dupes or clones. Or start from a single{" "}
            <Link prefetch={false} href="/notes" className="font-medium text-ink underline underline-offset-4">
              scent note
            </Link>
            .
          </p>
        }
      />
      {CATEGORIES.filter((c) => pages.some((x) => x.ref.rep.cat === c.key)).map((c) => (
        <section key={c.key} className="mb-8">
          <h2 className="h-display mb-3 text-xl">{c.name}</h2>
          <div className="line-up">
            {pages
              .filter((x) => x.ref.rep.cat === c.key)
              .map((x) => (
                <ListCard key={x.ref.slug} href={`/smells-like/${x.ref.slug}`} name={x.ref.name} sub={`${x.alts.length} cheaper match${x.alts.length === 1 ? "" : "es"}`} products={[x.ref.rep]} />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

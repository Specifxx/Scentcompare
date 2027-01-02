import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notePages, productsWithNote } from "@/lib/data";
import { FAMILIES } from "@/lib/notes";
import { PageHead } from "@/components/Section";
import { JsonLd, breadcrumbLd } from "@/lib/seo";
import { fanOf } from "@/lib/list-fan";

export const metadata: Metadata = {
  title: "Shop perfume by scent note: vanilla, rose, oud and more",
  description: "Find a perfume by what it smells like: vanilla, rose, oud, lavender, citrus and every other note stores list, each with its fragrances' prices compared across stores.",
  alternates: { canonical: "/notes" },
};

export default function Notes() {
  const pages = notePages();
  return (
    <div className="mx-auto max-w-6xl px-4">
      <JsonLd data={breadcrumbLd([{ name: "Scent notes", path: "/notes" }])} />
      <PageHead region
        fan={fanOf(productsWithNote(pages[0]?.note.key ?? ""))}
        title="Shop perfume by scent note"
        sub="Can't test a sample online? Start from a smell you already love. Every note here comes from the note lists stores print for each bottle, grouped by family, with how many fragrances list it."
      />
      <div className="note-fams">
      {FAMILIES.map((fam) => {
        const list = pages.filter((x) => x.note.family === fam.key);
        if (!list.length) return null;
        return (
          <section key={fam.key} className="note-fam" style={{ "--n": fam.color } as CSSProperties}>
            <h2 className="h-display text-xl">{fam.name}</h2>
            <ul>
              {list.map(({ note, count }) => (
                <li key={note.key}>
                  <Link prefetch={false} href={`/notes/${note.key}`}>
                    {note.name} <small>{count}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      </div>
    </div>
  );
}

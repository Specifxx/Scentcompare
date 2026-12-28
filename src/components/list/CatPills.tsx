import { MoreRow } from "@/components/MoreRow";
import Link from "next/link";
import { CATEGORIES, type CatKey } from "@/site";
import { catCounts } from "@/lib/data";
import { CatIcon } from "../Art";

/** Every section as a pill with its drawing: plain links to the price lists. A phone has them in the header's own row already. */
export function CatPills({ on }: { on?: CatKey }) {
  const counts = catCounts();
  return (
    <nav aria-label="Sections of the shop" data-plain="" className="deck-row">
      {CATEGORIES.filter((c) => counts[c.key] > 0).map((c) => (
        <Link key={c.key} prefetch={false} href={`/${c.key}`} aria-current={on === c.key ? "page" : undefined} className="type-pill">
          <CatIcon cat={c.key} size={30} />
          {c.name} <small>{counts[c.key].toLocaleString("en-US")}</small>
        </Link>
      ))}
    </nav>
  );
}

/** One quiet row of links (brands): one line of them, the rest behind "More". */
export function LinkRow({ title, label, items, all }: { title: string; label: string; items: { href: string; name: string; n?: number }[]; all?: { href: string; label: string } }) {
  return (
    <nav aria-label={title} className="link-row">
      <p aria-hidden="true">{label}</p>
      <MoreRow className="flex-1">
        <ul>
          {items.map((x) => (
            <li key={x.href}>
              <Link prefetch={false} href={x.href}>
                {x.name}
                {x.n ? <small> {x.n}</small> : null}
              </Link>
            </li>
          ))}
          {all && (
            <li>
              <Link prefetch={false} href={all.href}>
                {all.label} →
              </Link>
            </li>
          )}
        </ul>
      </MoreRow>
    </nav>
  );
}

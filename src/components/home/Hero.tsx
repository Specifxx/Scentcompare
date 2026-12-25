import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ProductImage } from "@/components/ProductImage";
import type { RegionCode } from "@/site";
import { bestIn } from "@/lib/data";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";

// The home page's hero: ONE FULL SCREEN (owner, 2026-12-25: "just one massive screen, and it filled up the entire screen";
// DECISIONS.md). The words and the search on a lit stage, `hand` (real bottles, HeroHand) over the water under them, `ways` as a glass
// bar over its foot. Server components; the light and the motion are globals.css `show:start`.
export function Hero({ children, hand, ways }: { children: ReactNode; hand?: ReactNode; ways?: ReactNode }) {
  return (
    <section className="hero hero-full">
      <div className="show-stage" aria-hidden="true">
        <div className="show-beam" />
        <div className="show-spots" />
        <div className="show-table" />
      </div>
      <div className="hero-in px-4">{children}</div>
      {hand}
      {ways}
    </section>
  );
}

/** What is hot in one region today, fanned in 3D on lit cards: each a plain link to its page, with the quick view's data attributes. */
export function HeroHand({ products, region }: { products: Product[]; region: RegionCode }) {
  const ready = [...new Map(products.map((f) => [f.ean, f])).values()].filter((f) => f.img && bestIn(f, region));
  const shown = ready.slice(0, ready.length >= 5 ? 5 : ready.length >= 3 ? 3 : 0);
  if (!shown.length) return null;
  const mid = (shown.length - 1) / 2;
  return (
    <ul role="list" className="show-hand" aria-label="Hot right now">
      {shown.map((f, n) => (
        <li key={f.ean} style={{ "--i": n - mid, "--a": Math.abs(n - mid) } as CSSProperties}>
          <Link prefetch={false} href={`/product/${f.slug}`} data-qv={f.slug} data-qv-name={f.name} data-qv-brand={f.brand || undefined} data-qv-img={f.img || undefined} className="show-card">
            <ProductImage src={f.img} alt={f.name} label={f.brand || "Product"} className="show-img" />
            <span className="show-name">{f.brand && f.name.startsWith(f.brand) ? f.name.slice(f.brand.length).trim() : f.name}</span>
            <span className="show-price">{money(bestIn(f, region)!.offer.p, region)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// The ways in, drawn like the bottom nav's icons (24×24, round strokes, currentColor).
const SHAPES = {
  bottle: "M9 3h6v4H9zM8 7h8l2 4v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8zM6 14h12",
  tall: "M10 3h4v3h-4zM8 9a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM8 13h8",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  gift: "M3 8h18v4H3zM5 12v8h14v-8M12 8v12M12 8c-2.5 0-4-1-4-2.5S9.5 3 12 8c2.5-5 4-3.5 4-2.5S14.5 8 12 8z",
  tag: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01",
  match: "M9 6a6 6 0 1 0 0 12A6 6 0 0 0 9 6zM15 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z",
};
const WAYS: { href: string; label: string; icon: keyof typeof SHAPES }[] = [
  { href: "/women", label: "Women’s", icon: "bottle" },
  { href: "/men", label: "Men’s", icon: "tall" },
  { href: "/unisex", label: "Unisex", icon: "drop" },
  { href: "/sets", label: "Gift sets", icon: "gift" },
  { href: "/deals", label: "Deals", icon: "tag" },
  { href: "/smells-like", label: "Smells like", icon: "match" },
];

export function WaysIn() {
  return (
    <nav aria-label="Popular pages" className="ways">
      {WAYS.map((w) => (
        <Link key={w.href} prefetch={false} href={w.href} className="way">
          <span className="way-icon">
            <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={SHAPES[w.icon]} />
            </svg>
          </span>
          <span className="min-w-0">{w.label}</span>
        </Link>
      ))}
    </nav>
  );
}

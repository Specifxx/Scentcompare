import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/lib/types";
import { ProductImage } from "../ProductImage";

/** A house, or a perfume to match, by its bottle. */
export function ListCard({ href, name, sub, products }: { href: string; name: string; sub: ReactNode; products: Product[] }) {
  const f = products.find((x) => x.img) ?? products[0];
  return (
    <Link prefetch={false} href={href} data-k={f?.cat} className="line-card">
      <div>{f && <ProductImage src={f.img} alt="" label={f.brand || "fragrance"} className="pt-im" />}</div>
      <span className="line-words">
        <b>{name}</b>
        <span>{sub}</span>
      </span>
    </Link>
  );
}

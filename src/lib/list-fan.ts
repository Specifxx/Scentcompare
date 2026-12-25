import type { Product } from "./types";

/** The three bottles fanned beside a list's title: its first products with a photo, one per house first. */
export function fanOf(products: Product[]): { img: string; name: string }[] {
  const withPhoto = products.filter((f) => f.img);
  const houses = new Set<string>();
  const first = withPhoto.filter((f) => !houses.has(f.brand) && houses.add(f.brand));
  return [...first, ...withPhoto.filter((f) => !first.includes(f))].slice(0, 3).map((f) => ({ img: f.img!, name: f.name }));
}

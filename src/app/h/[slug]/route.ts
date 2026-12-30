// The full price history of one product, every region: a static file a Premium member's browser asks for when it opens 30D, 3M or All
// (components/HistoryRanges.tsx). Pages and /q carry the last 7 days only. The stores' own prices, never eBay's or Amazon's.
import { getHistory, getProduct, getProducts } from "@/lib/data";
import { prebuiltProducts } from "@/lib/index-tiers";

export const dynamic = "force-static";
// Like the product page and /q: the top products at build, any other on its first request, kept until the next release.
export const dynamicParams = true;
export function generateStaticParams() {
  return prebuiltProducts(getProducts()).map((f) => ({ slug: f.slug }));
}

export function GET(_req: Request, { params }: { params: { slug: string } }) {
  const f = getProduct(params.slug);
  if (!f) return new Response("Not found", { status: 404 });
  return Response.json({ series: getHistory()[f.ean] ?? {} }, { headers: { "X-Robots-Tag": "noindex" } });
}

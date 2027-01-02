import { PremiumLine } from "@/components/plans/PremiumLine";
import { NOT_FOR_GOOGLE } from "@/lib/index-tiers";
import { shopSuggestions } from "@/lib/shop-suggestions";
import { HOME_DEMAND } from "@/lib/home-demand";
import { InlineAds } from "@/components/InlineAds";
import { WatchPrice } from "@/components/premium/WatchPrice";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { culledTarget } from "@/lib/culled";
import { CAT_BY_KEY, REGIONS, SITE, type RegionCode } from "@/site";
import { productForGoogle, productIndexed, smellsLikeForProduct, bestIn, bestTotalIn, familyKey, deliveredTotalOf, getMeta, notesOf, brandPages, getEbay, getHistory, getProduct, getProducts, productTitle, productsOfBrand, productsOfCat, regionsOf, storeCount, storeName, variantLabel, variantLabels, variantsOf } from "@/lib/data";
import { dayNumber, lowestOrderable } from "@/lib/history";
import { decimal, money, niceDate } from "@/lib/format";
import { prebuiltProducts } from "@/lib/index-tiers";
import { productLine } from "@/lib/answer-lines";
import { ebayAffiliateUrl, ebaySearchUrl, searchQuery, subId } from "@/lib/affiliate";
import { EbayBlock } from "@/components/QuickView";
import { ProductImage } from "@/components/ProductImage";
import { popularity } from "@/lib/ratings";
import { allNotes } from "@/lib/notes";
import { SimilarList } from "@/components/explore/SimilarList";
import { TrackView } from "@/components/explore/TrackView";
import { RecentlyViewed } from "@/components/explore/RecentlyViewed";
import { PriceTable } from "@/components/PriceTable";
import { PriceHistory } from "@/components/Sparkline";
import { weekOfHistory } from "@/lib/history-week";
import { RegionTabs } from "@/components/RegionPicker";
import { TileGrid } from "@/components/ProductTile";
import { BuyBarReveal } from "@/components/BuyBarReveal";
import { AddToBasket } from "@/components/Basket";
import { ReportPrice } from "@/components/ReportForms";
import type { Product } from "@/lib/types";
import { reviewsOf, reviewsOpen } from "@/lib/ratings";
import { SCHEMA_MIN_RATINGS, starsText, type ProductReviews } from "@/lib/reviews";
import { Stars } from "@/components/reviews/Stars";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import { ShareButton } from "@/components/ShareButton";
import { shareTexts } from "@/lib/share-texts";
import { JsonLd, breadcrumbLd, faqLd, fitDescription } from "@/lib/seo";
import { SmellsLike, notesSentence } from "@/components/SmellsLike";
import { headlineNotes, smellsLikeText, type Pyramid } from "@/lib/notes";
import { ProductFacts } from "@/components/ProductFacts";
import { factsQa, gtinProps, regionFacts, schemaRegion, sizeRows, type RegionFacts, type SizeRow } from "@/lib/product-facts";
import { RegionLine } from "@/components/RegionLine";

// The build prerenders only the top products (prebuiltProducts, 500 of ~37,000):
// writing every page made the daily build 15+ minutes. Any other product renders
// on its first visit, from the same data in the same deployment, and is kept as a
// static file until the next release (no revalidate timer). A slug the release
// does not know is a real 404, answered by ./layout.tsx. DECISIONS.md 2026-11-06.
export const dynamicParams = true;
export function generateStaticParams() {
  return prebuiltProducts(getProducts()).map((f) => ({ slug: f.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const f = getProduct(params.slug);
  if (!f) return {};
  const n = storeCount(f);
  const lows = regionsOf(f)
    .map((r) => bestIn(f, r))
    .filter((b) => b != null)
    .slice(0, 2)
    .map((b) => `${money(b!.offer.p, b!.region)} ${REGIONS.find((x) => x.code === b!.region)!.phrase}`);
  // Store titles are long (median 55 characters): the name leads, then the store count and the site name drop away,
  // then the name is shortened, to fit 60 and stay unique (productTitle, lib/titles.ts).
  const title = productTitle(f);
  const from = (k: number) => (k && lows.length ? `, from ${lows.slice(0, k).join(" and ")}` : "");
  const notes = notesOf(f);
  const smells = notes ? `${f.name} smells like ${smellsLikeText(headlineNotes(notes))}.` : "";
  const description = fitDescription(
    ...(smells ? [`${smells} Compare ${n} fragrance stores${from(2)}, updated daily.`, `${smells} Compare ${n} fragrance stores${from(1)}, updated daily.`] : []),
    `${f.name} prices across ${n} fragrance stores${from(2)}. Same barcode (${f.ean}), every store side by side, updated daily.`,
    `${f.name} prices across ${n} fragrance stores${from(2)}. Every store side by side, updated daily.`,
    `${f.name} prices across ${n} fragrance stores${from(1)}. Every store side by side, updated daily.`,
    `${f.name}: ${n} fragrance stores compared${from(1)}.`,
  );
  const ogTitle = typeof title === "string" ? title : title.absolute;
  return {
    title,
    description,
    alternates: { canonical: `/product/${f.slug}` },
    ...(!productIndexed(f) ? { robots: { index: false, follow: true } } : productForGoogle(f) ? {} : { robots: NOT_FOR_GOOGLE }),
    // A page's openGraph replaces the root's, so a product with no store photo keeps the site's own card.
    openGraph: { title: ogTitle, description, url: `/product/${f.slug}`, images: [{ url: f.img ?? "/opengraph-image" }] },
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const f = getProduct(params.slug);
  if (!f) {
    // Culled by the low-traction rule (lib/focus.ts): its category lists what is left.
    const to = culledTarget(params.slug);
    if (to) permanentRedirect(to);
    notFound();
  }
  const cat = CAT_BY_KEY[f.cat];
  const regions = regionsOf(f);
  const ebay = getEbay()[f.ean] ?? {};
  const history = getHistory()[f.ean] ?? {};
  const today = dayNumber(new Date().toISOString().slice(0, 10));
  const hasBrandPage = !!f.b && brandPages().has(f.b);
  const sameBrand = f.b ? productsOfBrand(f.b).filter((x) => x.ean !== f.ean) : [];
  const variants = variantsOf(f).sort((a, b) => variantLabel(a).localeCompare(variantLabel(b), undefined, { numeric: true }));
  const labels = variantLabels([f, ...variants]);
  const siblings = shopSuggestions(
    sameBrand.length >= 4 ? sameBrand : productsOfCat(f.cat).filter((x) => x.ean !== f.ean),
    regions, productIndexed, familyKey, HOME_DEMAND.clicks ?? {},
  );

  // Similar products beside the price table (2026-11-10): the same section, other
  // product families (sizes have their own chips), most shared notes first, then other
  // houses and the most stocked, so it reads as alternatives.
  const mine = notesOf(f);
  const myNotes = new Set(mine ? allNotes(mine) : []);
  const fam = familyKey(f);
  const similar = productsOfCat(f.cat)
    .filter((x) => x.ean !== f.ean && familyKey(x) !== fam && regionsOf(x).length > 0)
    .map((x) => {
      const n = myNotes.size ? notesOf(x) : undefined;
      return { x, shared: n ? allNotes(n).filter((k) => myNotes.has(k)).length : 0, other: x.b !== f.b ? 1 : 0, p: popularity(x) };
    })
    .sort((a, b) => b.shared - a.shared || b.other - a.other || b.p - a.p || a.x.name.localeCompare(b.x.name))
    .slice(0, 5)
    .map((s) => s.x);
  const lowNow = Object.fromEntries(regions.flatMap((r) => { const b = bestIn(f, r); return b ? [[r, b.offer.p]] : []; }));

  const rated = reviewsOf(f);
  const notes = notesOf(f);
  const meta = getMeta();
  const showSchema = !!rated && rated.n >= SCHEMA_MIN_RATINGS;
  // The page's own words about its prices (lib/product-facts.ts): the summary, the regions table, the sizes and the
  // computed questions all read these, and so does the one offer in the Product block.
  const facts = regionFacts(f, history);
  const sizes: Partial<Record<RegionCode, SizeRow[]>> = Object.fromEntries(regions.map((r) => [r, sizeRows(f, variants, r)]).filter(([, rows]) => (rows as SizeRow[]).length > 1));
  const offerIn = schemaRegion(facts);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: f.name,
    ...gtinProps(f.ean),
    sku: f.ean,
    size: f.size ?? undefined,
    brand: f.brand ? { "@type": "Brand", name: f.brand } : undefined,
    // Google's product taxonomy path for fragrance (it was KaeYoung's skin-care path).
    category: `Health & Beauty > Personal Care > Cosmetics > Perfume & Cologne`,
    image: f.img ?? undefined,
    url: `${SITE.url}/product/${f.slug}`,
    // Only from a real sample (SCHEMA_MIN_RATINGS), and only what the page shows.
    aggregateRating: showSchema ? { "@type": "AggregateRating", ratingValue: starsText(rated!.avg), ratingCount: rated!.n, reviewCount: rated!.w || undefined, bestRating: 5, worstRating: 1 } : undefined,
    review: showSchema && rated!.reviews.length
      ? rated!.reviews.slice(0, 10).map((r) => ({
          "@type": "Review",
          reviewRating: { "@type": "Rating", ratingValue: r.s, bestRating: 5, worstRating: 1 },
          author: { "@type": "Person", name: r.n },
          datePublished: r.d,
          name: r.t,
          reviewBody: r.b,
        }))
      : undefined,
    // ONE offer, in one currency (2026-11-14): the first region, US first, where a store can sell it today. The page
    // used to list an offer per region, six currencies in one block, which a results page cannot show as one price.
    offers: offerIn
      ? {
          "@type": "AggregateOffer",
          priceCurrency: REGIONS.find((x) => x.code === offerIn.region)!.currency,
          lowPrice: decimal(offerIn.low!.p, offerIn.region),
          highPrice: decimal(offerIn.high!.p, offerIn.region),
          offerCount: offerIn.inStock,
          availability: "https://schema.org/InStock",
          // Prices refresh on the daily import: good until tomorrow (schema.org priceValidUntil).
          priceValidUntil: new Date(Date.now() + 86400e3).toISOString().slice(0, 10),
        }
      : undefined,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:pb-10">
      {/* Through JsonLd: it escapes "<", and the reviews in it are visitors' own text. */}
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbLd([{ name: cat.name, path: `/${cat.key}` }, ...(hasBrandPage ? [{ name: f.brand, path: `/brands/${f.b}` }] : []), { name: f.name, path: `/product/${f.slug}` }])} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-soft">
        <Link prefetch={false} href="/" className="hover:text-ink">Home</Link>
        <span className="mx-1.5">/</span>
        <Link prefetch={false} href={`/${cat.key}`} className="hover:text-ink">{cat.name}</Link>
        {hasBrandPage && (
          <>
            <span className="mx-1.5">/</span>
            <Link prefetch={false} href={`/brands/${f.b}`} className="hover:text-ink">{f.brand}</Link>
          </>
        )}
      </nav>

      {/* The quick view's order (owner, 2026-12-30). Left: photo and name, the alert, details. Right: eBay, the price history, then the
          price rows. No best-price box. A phone reads one column in the order of the `order-N` numbers. */}
      <section data-item-page className="flex flex-col gap-6 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-10">
        <div className="contents lg:block lg:space-y-6">
          <div data-item="head" className="order-1 min-w-0">
            <div className="flow-root">
              <div className="card pp-photo relative float-left mb-2 mr-4 w-28 overflow-hidden bg-white lg:float-none lg:mb-4 lg:mr-0 lg:w-full">
                <ProductImage src={f.img} alt={f.name} label={f.brand || "fragrance"} eager className="relative aspect-square w-full object-contain p-2 lg:p-6" />
              </div>
          {/* The brand and Share on one line, so the price card reaches the first phone screen. */}
          <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {f.brand ?
            (hasBrandPage ? (
              <Link prefetch={false} href={`/brands/${f.b}`} className="eyebrow hover:text-ink">
                {f.brand}
              </Link>
            ) : (
              <p className="eyebrow">
                {f.brand}
              </p>
            )) : <span />}
            <ShareButton title={f.name} path={`/product/${f.slug}`} texts={shareTexts(f)} className="shrink-0 [&>[role=status]]:left-auto [&>[role=status]]:right-0" />
          </div>
          <h1 className="h-display mt-1 text-[1.35rem] leading-[1.15] sm:text-[1.7rem]">{f.name}</h1>
          <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
            <span className="chip bg-subtle text-ink">{cat.name}</span>
            {f.size && <span className="chip bg-subtle text-ink">{f.size}</span>}
            <span className="chip bg-subtle text-soft">Barcode {f.ean}</span>
          </div>
          {/* One quotable sentence per region for answer engines (AEO review, 2026-12-18): the same store the price card names, its
              item price, the day of our last check and how many stores we compared. Each region's sits in the HTML; CSS shows one.
              Right under the heading and price first since 2026-12-22 (productLine): an assistant keeps about 200 characters. */}
          {REGIONS.map((r) => {
            const priced = bestIn(f, r.code);
            const totalBest = bestTotalIn(f, r.code);
            const b = priced && totalBest ? { ...priced, offer: totalBest } : priced;
            if (!b) return null;
            const line = productLine(f, r.code, b.offer, deliveredTotalOf(b.offer, r.code), b.stores, meta?.updatedAt);
            return (
              <p key={r.code} data-answer="" className={`rp rp-${r.code} mt-3 text-sm text-soft`}>
                {line.before}
                <strong className="text-ink">{line.price}</strong>
                {line.after}
              </p>
            );
          })}
          {rated && rated.n > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-soft hover:text-ink">
              <Stars value={rated.avg} size={16} />
              <span className="font-semibold tabular-nums text-ink">{starsText(rated.avg)}</span>
              <span className="underline-offset-4 hover:underline">
                {rated.n} rating{rated.n === 1 ? "" : "s"}
                {rated.w ? `, ${rated.w} review${rated.w === 1 ? "" : "s"}` : ""}
              </span>
            </a>
          )}

            </div>
          {variants.length > 0 && (
            <div className="mt-4">
              <p className="eyebrow mb-1.5">Other sizes and shades</p>
              <ul className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto text-xs">
                <li>
                  <span aria-current="page" className="chip border border-ink bg-card font-semibold text-ink">{labels.get(f.ean)}</span>
                </li>
                {variants.slice(0, 60).map((v) => (
                  <li key={v.ean}>
                    <Link prefetch={false} href={`/product/${v.slug}`} className="chip border border-line bg-card text-ink hover:border-soft">
                      {labels.get(v.ean)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {regions.length > 1 && (
            <div className="mt-5">
              <p className="eyebrow mb-1.5">Prices in</p>
              <RegionTabs available={regions} />
            </div>
          )}

          </div>
          <div data-item="actions" className="order-4">
            {REGIONS.map((r) => {
              const b = bestIn(f, r.code);
              const elsewhere = regions.filter((x) => x !== r.code);
              return (
                <div key={r.code} className={`rp rp-${r.code}`}>
                  {!b && (
                    <p className="text-sm">
                      {f.offers[r.code]?.length ? `Sold out at every store ${r.phrase} right now.` : `No store ${r.phrase} lists this product yet.`}
                      {elsewhere.length > 0 && <> It is sold {elsewhere.map((x) => REGIONS.find((y) => y.code === x)!.phrase).join(", ")}: pick a region above.</>}
                    </p>
                  )}
                  {b || f.offers[r.code]?.length ? <WatchPrice productId={f.ean} region={r.code} priceCents={b?.offer.p ?? null} /> : null}
                </div>
              );
            })}
            <AddToBasket slug={f.slug} />
          </div>
          <div data-item="facts" className="order-6 min-w-0 space-y-6">
          {notes && (
            <div>
              <SmellsLike name={f.name} notes={notes} cheaper={smellsLikeForProduct(f)} />
            </div>
          )}
          <div className="card p-5 text-sm">
            <h2 className="h-display mb-3 text-lg">Product details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
              {f.brand && (
                <>
                  <dt className="text-soft">Brand</dt>
                  <dd>{f.brand}</dd>
                </>
              )}
              <dt className="text-soft">Category</dt>
              <dd>{cat.name}</dd>
              {f.size && (
                <>
                  <dt className="text-soft">Size</dt>
                  <dd>{f.size}</dd>
                </>
              )}
              <dt className="text-soft">Barcode (EAN)</dt>
              <dd className="tabular-nums">{f.ean}</dd>
              <dt className="text-soft">Stores</dt>
              <dd>{storeCount(f)}</dd>
              <dt className="text-soft">First seen</dt>
              <dd>{niceDate(f.first)}</dd>
            </dl>
          </div>
          <SimilarList title={`Similar ${cat.name.toLowerCase()}`} products={similar} more={{ href: `/${cat.key}`, label: `All ${cat.name.toLowerCase()}` }} />
          </div>
        </div>

        <div className="contents lg:block lg:min-w-0 lg:space-y-8">
          <div data-item="ebay" className="order-2 empty:hidden">
            {REGIONS.map((r) => {
              const pick = ebay[r.code];
              return (
                <div key={r.code} className={`rp rp-${r.code}`}>
                  <EbayBlock
                    page
                    region={r.code}
                    ean={f.ean}
                    tile={regions.includes(r.code) && pick?.img ? { u: ebayAffiliateUrl(pick.u, subId(r.code, "item_ebay", f.ean)), p: pick.p, sh: pick.sh ?? 0, t: pick.t, img: pick.img } : null}
                    search={ebaySearchUrl(searchQuery(f), r.code, subId(r.code, "item_ebay", f.ean))}
                  />
                </div>
              );
            })}
          </div>
          <div data-item="history" className="order-3 empty:hidden">
            {REGIONS.map((r) =>
              (history[r.code]?.length ?? 0) > 1 ? (
                <div key={r.code} className={`rp rp-${r.code}`}>
                  <h2 className="h-display mb-3 text-lg">Price history</h2>
                  <PriceHistory history={weekOfHistory(history[r.code], today)} slug={f.slug} region={r.code} today={today} />
                </div>
              ) : null,
            )}
          </div>
          <div id="prices" data-item="rows" data-price-table className="order-5 min-w-0 scroll-mt-24">
          <h2 className="h-display mb-4 text-2xl">Every store&apos;s price</h2>
          <RegionLine place="prices" className="-mt-1 mb-3" />
          {REGIONS.map((r) => (
            <div key={r.code} className={`rp rp-${r.code}`}>
              <PriceTable f={f} region={r.code} ebay={ebay[r.code]} />
            </div>
          ))}
          <PremiumLine at="item" />
          {/* The fine print, folded (still in the page's HTML): the table is the point, the method is one tap away. */}
          <details className="fine mt-3 text-xs leading-relaxed text-soft">
            <summary>How these prices are checked</summary>
          <p className="mt-2">
            Prices are what each store&apos;s own site showed at our last daily check{meta ? ` (${niceDate(meta.updatedAt)})` : ""}, and they can change at any time: the store&apos;s checkout is always the final price. The big price on each row is the total for one item with delivery, where we know the delivery cost; the item price sits under it, and rows are sorted by that total, cheapest first. Delivery
            costs are each store&apos;s own quote for a small order to one city in your region, checked weekly; they can differ for your address. Every store listing here carries this product&apos;s barcode ({f.ean}), so it is the same product and
            size, not a look-alike. Multi-buys and free gifts are what the store&apos;s own cart charged for 1, 2 and 3 of this product in the last two days.{" "}
            <Link prefetch={false} href="/basket" className="font-medium text-accent-deep hover:underline">Buying several products? Compare a whole basket →</Link>
          </p>
          </details>
          <ReportPrice
            product={`${f.name} (${f.ean})`}
            stores={REGIONS.flatMap((r) => (f.offers[r.code] ?? []).map((o) => ({ name: `${storeName(o.s)} (${r.code})`, price: money(o.p, r.code) })))}
          />
          <ProductFacts f={f} facts={facts} sizes={sizes} updatedAt={meta?.updatedAt} kind="fragrance stores" />
          </div>
        </div>
      </section>

      {/* The one ad block, under the price table and the details, never beside a buy button or above a price. */}
      <InlineAds page="product" />

      {siblings.length > 0 && (
        <section className="mt-12">
          <h2 className="h-display mb-4 text-2xl">{sameBrand.length >= 4 ? `More from ${f.brand}` : `More ${cat.name.toLowerCase()}`}</h2>
          <TileGrid products={siblings} />
        </section>
      )}

      <RecentlyViewed prefix="sc" exclude={f.slug} />
      <TrackView prefix="sc" item={{ s: f.slug, n: f.name, b: f.brand, i: f.img, p: lowNow }} />

      <ReviewsSection ean={f.ean} slug={f.slug} name={f.name} data={rated} open={reviewsOpen()} />

      <section className="mt-12 max-w-3xl">
        <h2 className="h-display mb-4 text-2xl">Questions</h2>
        <Faq f={f} regions={regions} rated={rated} notes={notes} facts={facts} sizes={sizes} />
      </section>

      {/* A phone's bar: the lowest price, how many stores, and the way back to the price table. It names no store and sells nothing by
          itself (owner, 2026-12-30: no spotlight on one store's price). Shown only once the visitor has scrolled past the table. */}
      {REGIONS.map((r) => {
        const low = lowestOrderable(f.offers[r.code]);
        if (!low) return null;
        const n = (f.offers[r.code] ?? []).filter((o) => o.st !== "out").length;
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {/* data-buybar (set by BuyBarReveal): the phone bottom nav yields to it while it shows (BottomNav.tsx). */}
            <BuyBarReveal className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-card/95 px-4 py-1.5 backdrop-blur md:hidden">
              <p className="min-w-0 flex-1 truncate text-sm text-soft">
                From <span className="font-semibold tabular-nums text-ink">{money(low.p, r.code)}</span> · {n} store{n === 1 ? "" : "s"}
              </p>
              <a href="#prices" className="btn-pop btn-buy shrink-0 whitespace-nowrap px-5 py-1.5 text-sm">
                See all prices
              </a>
            </BuyBarReveal>
          </div>
        );
      })}
    </div>
  );
}

function Faq({ f, regions, rated, notes, facts, sizes }: { f: Product; regions: RegionCode[]; rated: ProductReviews | undefined; notes?: Pyramid; facts: RegionFacts[]; sizes: Partial<Record<RegionCode, SizeRow[]>> }) {
  const qa: [string, string][] = [];
  if (notes) qa.push([`What does ${f.name} smell like?`, notesSentence(f.name, notes)]);
  // One question for every region, not one per region: the same question reworded for each country is copy written for
  // searches, not readers (search-engine-first audit, 2026-11-19).
  const cheapest = regions.flatMap((r) => {
    const b = bestIn(f, r);
    const reg = REGIONS.find((x) => x.code === r)!;
    return b ? [`${reg.phrase}, ${money(b.offer.p, r)} (the lowest of ${b.stores} store${b.stores === 1 ? "" : "s"})`] : [];
  });
  if (cheapest.length) qa.push([`What is the lowest price for ${f.name}?`, `At our last check: ${cheapest.join("; ")}.`]);
  // Computed from the day's offers and the recorded history: the spread between stores, the price per unit, the
  // best-value size (in the first region that sells two sizes) and the last price change.
  const sizeRegion = regions.find((r) => sizes[r]);
  qa.push(...factsQa(f, facts, sizeRegion ? { region: sizeRegion, rows: sizes[sizeRegion]! } : null));
  if (rated && rated.n >= SCHEMA_MIN_RATINGS) {
    qa.push([`What do shoppers rate ${f.name}?`, `${starsText(rated.avg)} out of 5 from ${rated.n} ScentCompare shoppers' ratings, with ${rated.dist[4] + rated.dist[3]} giving it four or five stars.`]);
  }
  qa.push([
    `How do you know every store sells the same ${f.name}?`,
    `We match listings only by the barcode printed on the box (${f.ean}). A listing without that barcode is left out rather than guessed, so other sizes, refills, old packaging and look-alikes never get mixed up.`,
  ]);
  qa.push([
    "Are these prices with shipping?",
    "The big price on each row is the total for one item with delivery, where we know the delivery cost, and the rows are sorted by that total, cheapest first. The item price sits under the total. Under each store we show what delivery cost in that store's own quote for a small order to a city in your region (checked weekly), and from what order total it becomes free, when we know it. Your address can change the cost, so check the store's checkout before you buy. Buying several products? The basket compares whole orders with delivery.",
  ]);
  return (
    <>
      <JsonLd data={faqLd(qa)} />
      <div className="divide-y divide-line rounded-xl border border-line bg-card">
        {qa.map(([q, a]) => (
          <details key={q} className="group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {q}
              <span aria-hidden className="text-soft transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-soft">{a}</p>
          </details>
        ))}
      </div>
    </>
  );
}

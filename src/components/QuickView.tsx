"use client";
// The quick view (owner, 2026-10-30: "like we have on RiftCompare … make the
// lag seem less"). A click on any product tile (a[data-qv]) opens this panel
// at once with what the tile already knows (photo, brand, name), then fills in
// every store's price from /q/<slug>, a static JSON on the CDN. The tile stays
// a real link: crawlers, new tabs and modified clicks go to the product page,
// whose server HTML keeps every price. eBay first, Amazon second, as on the page.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { REGIONS, type RegionCode } from "@/site";
import { PriceRows, type RowsData } from "./PriceRows";
import { ProductImage } from "./ProductImage";
import { PriceHistory } from "./Sparkline";
import type { WeekOfHistory } from "@/lib/history-week";
import { ShareButton } from "./ShareButton";
import { OutLink } from "./OutLink";
import { money } from "@/lib/format";
import { closeQuickViewUrl, onQuickViewHistory, openQuickViewUrl } from "@/lib/quick-view-url";
import { RegionSelect } from "./RegionLine";

interface Head {
  slug: string;
  name: string;
  brand: string;
  img: string | null;
}
/** The day's picked eBay listing for one region, for the boxed ad tile (route /q: no eBay call). */
interface EbayTile {
  u: string;
  p: number;
  sh: number;
  t: string;
  img: string;
}
interface Data {
  size: string | null;
  ean: string;
  rows: Record<RegionCode, RowsData | null>;
  alternatives?: Partial<Record<RegionCode, { slug: string; name: string; cents: number }>>;
  tiles?: Partial<Record<RegionCode, EbayTile | null>>;
  /** the tagged eBay search per region */
  search?: Partial<Record<RegionCode, string | null>>;
  /** the lowest orderable price per region, [day number, price], for the small chart */
  history?: { today: number; series: Partial<Record<RegionCode, WeekOfHistory>> };
  /** the share message per region (lib/share-texts.ts) */
  share?: Partial<Record<string, string>>;
  /** "bergamot + jasmine + vanilla": the notes stores agree on (lib/notes.ts), when any list them */
  smells?: string;
}

const cache = new Map<string, Promise<Data | null>>();
function load(slug: string): Promise<Data | null> {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(`/q/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? (r.json() as Promise<Data>) : null))
      .catch(() => null);
    p.then((d) => d || cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}

export function QuickView() {
  const [head, setHead] = useState<Head | null>(null);
  const [data, setData] = useState<Data | null | "loading">(null);

  // The tab's title and description follow the product while its quick view is open (Fiverr review F8, 2026-11-17: the tab kept the list's
  // title); both go back on close. Only the browser's document is touched, never the server's HTML.
  const titleName = head?.name || "";
  useEffect(() => {
    if (!head || !titleName) return;
    const prevTitle = document.title;
    const suffix = prevTitle.includes(" | ") ? prevTitle.slice(prevTitle.lastIndexOf(" | ")) : "";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDesc = meta?.content;
    document.title = `${titleName} prices${suffix}`;
    if (meta) meta.content = `Compare every store's price for ${titleName}, cheapest first.`;
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.content = prevDesc;
    };
  }, [head, titleName]);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Closing steps back to the list's own URL (lib/quick-view-url.ts); the details link only hides it, and lands on the URL already shown.
  const close = useCallback(() => {
    setHead(null);
    closeQuickViewUrl();
  }, []);
  const hide = useCallback(() => setHead(null), []);

  useEffect(() => {
    // Capture phase on the document: runs before Next's Link, which then sees
    // the click already handled and does not navigate.
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = productLink(e.target as Element | null);
      if (!a) return;
      e.preventDefault();
      // A tile (Tiles.tsx) carries an empty data-qv: the slug comes from its href, the photo, name and brand from the tile.
      const pic = a.querySelector("img");
      const h: Head = {
        slug: qvSlug(a),
        name: a.dataset.qvName || pic?.alt || a.querySelector("h3")?.textContent || "",
        brand: a.dataset.qvBrand || a.querySelector(".eyebrow")?.textContent || "",
        img: a.dataset.qvImg || pic?.getAttribute("src") || null,
      };
      show(h);
      // The product's own link in the address bar while it is open (owner, 2026-11-03), so it can be copied, shared or bookmarked.
      openQuickViewUrl(`/product/${h.slug}`, h);
    }
    function show(h: Head | null) {
      setHead(h);
      if (!h) return;
      setData("loading");
      load(h.slug).then((d) => setData((cur) => (cur === "loading" ? d : cur)));
    }
    // Back closes the pop-up, Forward reopens it.
    const offHistory = onQuickViewHistory<Head>(show);
    // Warm the file when a pointer rests on a tile, so most opens are instant.
    function onOver(e: PointerEvent) {
      const a = productLink(e.target as Element | null);
      if (a && e.pointerType === "mouse") load(qvSlug(a));
    }
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
      offHistory();
    };
  }, []);

  useEffect(() => {
    if (!head) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [head, close]);

  if (!head) return null;
  const href = `/product/${head.slug}`;
  const got = data && data !== "loading" ? data : null;
  const short = head.brand && head.name.startsWith(head.brand) ? head.name.slice(head.brand.length).trim() : head.name;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={head.name}>
      <button type="button" aria-label="Close" tabIndex={-1} className="qv-backdrop absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={close} />
      <div className="qv-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-line bg-card shadow-2xl sm:rounded-3xl">
        {/* The owner's sketch (2026-12-28): photo, name and lowest price on the left; eBay, the price history, then the price rows on
            the right. A phone stacks them in that order, with a small photo beside the name. */}
        <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-card/90 text-soft hover:bg-subtle hover:text-ink">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="flex items-start gap-4 border-b border-line p-4 pr-14 sm:p-5 sm:pr-14 lg:block lg:border-b-0 lg:border-r lg:pr-5">
            <div className="grid aspect-[3/4] w-[72px] shrink-0 place-items-center overflow-hidden rounded-2xl plate lg:w-full">
              <ProductImage src={head.img} alt={head.name} label={head.brand || "fragrance"} eager className="h-full w-full object-contain p-2" />
            </div>
            <div className="min-w-0 flex-1 lg:mt-4">
              {head.brand && <p className="eyebrow truncate">{head.brand}</p>}
              <h2 className="h-display mt-0.5 break-words text-lg leading-snug lg:text-xl">{short}</h2>
              {got
                ? REGIONS.map((r) => (
                    <div key={r.code} className={`rp rp-${r.code}`}>
                      <CheapestLine rows={got.rows[r.code]} />
                    </div>
                  ))
                : data === "loading" && <span className="qv-shimmer mt-1.5 block h-7 w-36 rounded" aria-hidden />}
              {got?.size && <p className="mt-1 text-xs text-soft">{got.size}</p>}
              {got?.smells && (
                <p className="mt-1.5 text-[13px] leading-snug text-soft">
                  <span className="font-medium text-ink">Smells like</span> {got.smells}
                </p>
              )}
            </div>
          </div>
          <div className="min-w-0 p-4 sm:p-5">
            {got && REGIONS.map((r) => (
              <div key={r.code} className={`rp rp-${r.code}`}>
                <EbayBlock tile={got.tiles?.[r.code]} search={got.search?.[r.code]} region={r.code} ean={got.ean} />
                {(got.history?.series[r.code]?.recorded ?? 0) > 1 && (
                  <div className="mb-5">
                    <PriceHistory history={got.history!.series[r.code]} slug={head.slug} region={r.code} today={got.history!.today} compact />
                  </div>
                )}
              </div>
            ))}
            {got && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold">Every store&apos;s price</h3>
                <RegionSelect place="quickview" />
              </div>
            )}
            {data === "loading" ? (
              <Skeleton />
            ) : data ? (
              REGIONS.map((r) => {
                const rows = data.rows[r.code];
                const alt = data.alternatives?.[r.code];
                return (
                  <div key={r.code} className={`rp rp-${r.code}`}>
                    {/* Owner, 2026-12-05: the paid rows are ordinary price rows at the top, the same size as the store rows. */}
                    {rows ? <PriceRows {...rows} /> : <p className="rounded-xl border border-line p-4 text-sm text-soft">No store {r.phrase} lists this product yet. The full page shows where it is sold.</p>}
                    {alt && (
                      <Link prefetch={false} href={`/product/${alt.slug}`} onClick={hide}
                        className="mt-3 block rounded-xl border border-line bg-subtle p-3 text-sm hover:border-soft">
                        <span className="block text-xs text-soft">Another variant available {r.phrase}</span>
                        <span className="block font-semibold">{alt.name}</span>
                        <span className="mt-1 block font-semibold underline underline-offset-2">
                          Compare from {money(alt.cents, r.code)} before shipping →
                        </span>
                      </Link>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="rounded-xl border border-line p-4 text-sm text-soft lg:mr-12">Prices did not load. The full page has every store&apos;s price.</p>
            )}
            {got && <ShareButton title={short} path={`/product/${head.slug}`} texts={got.share} className="mt-4" />}
          </div>
        </div>
        <div className="border-t border-line p-4 sm:px-5">
          <Link prefetch={false} href={href} onClick={hide} className="btn-pop btn-buy flex min-h-12 w-full justify-center px-5 py-3 text-base" data-qv-full-page>
            See full page: price history and details <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/** "From $X" beside the name, no store named (owner, 2026-12-30): the row the table below marks as the cheapest, at the price that row leads with. */
function CheapestLine({ rows }: { rows?: RowsData | null }) {
  const best = rows && [...rows.pinned, ...rows.stores].find((r) => r.status !== "out" && (r.bestTag || r.highlight || r.plainBest));
  const price = best && (best.total ?? best.price);
  if (!price) return null;
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
      <span className="text-xs text-soft">From</span>
      <span className="text-xl font-extrabold leading-7 tabular-nums text-ink">{price}</span>
    </p>
  );
}

/** eBay, the first thing on the right (owner, 2026-12-28): the day's stored listing with its photo and delivered price, and the tagged
 *  search. With no listing it is one slim search row and claims no price. Labelled Ad. */
export function EbayBlock({ tile, search, region, ean, page = false }: { tile?: EbayTile | null; search?: string | null; region: RegionCode; ean: string; /** on the product page: its own placement, and no room kept for the close button */ page?: boolean }) {
  const Title = page ? "h2" : "h3";
  if (!tile && !search) return null;
  const event = { source: "ebay", region, placement: page ? "item_ebay" : "quickview_tile", ean };
  return (
    <section className="mb-5" data-ad="" aria-label="Ad: eBay">
      <div className={`flex min-h-9 items-center gap-2 ${page ? "" : "lg:pr-12"}`}>
        <Title className="text-base font-bold">eBay</Title>
        <span className="text-xs text-soft">{tile ? "Ad · live listing" : "Ad"}</span>
        {tile && search && (
          <OutLink href={search} paid event={event} className="ml-auto inline-flex min-h-9 items-center whitespace-nowrap text-sm font-semibold text-ink underline underline-offset-2">
            Search eBay
          </OutLink>
        )}
      </div>
      {!tile && search && (
        <OutLink href={search} paid event={event} className="mt-1 flex items-center gap-3 rounded-xl border border-line bg-card py-2.5 pl-4 pr-2.5 transition-colors hover:border-soft">
          <span className="min-w-0 flex-1 text-sm text-soft">New, Buy It Now listings</span>
          <span className="btn-deal inline-flex min-h-10 shrink-0 items-center rounded-lg px-4 text-sm font-bold">Check on eBay</span>
        </OutLink>
      )}
      {tile && (
        <OutLink href={tile.u} paid event={event} className="mt-1 flex items-center gap-4 rounded-xl border border-line bg-card p-3 transition-colors hover:border-soft">
          <span className="grid h-28 w-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.img} alt="" width={96} height={112} decoding="async" className="h-full w-full object-contain p-1" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-sm leading-snug text-soft">{tile.t}</span>
            <span className="mt-1 block text-xl font-extrabold tabular-nums text-ink">{money(tile.p, region)}</span>
            <span className="block text-xs text-soft">{tile.sh ? "incl. postage" : "free postage"}</span>
          </span>
        </OutLink>
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div className="space-y-2" aria-label="Loading prices" aria-busy="true">
      <div className="qv-shimmer mb-5 h-[104px] rounded-lg lg:mr-12" />
      <div className="qv-shimmer mb-5 h-36 rounded-lg" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-line px-4 py-4">
          <div className="flex-1 space-y-1.5">
            <div className="qv-shimmer h-3.5 w-1/3 rounded" />
            <div className="qv-shimmer h-2.5 w-1/4 rounded" />
          </div>
          <div className="qv-shimmer h-10 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/**
 * The product link a click is on (owner, 2026-11-17: quick view must open from EVERY product link, hero, lists, blog, recent):
 * a tile with data-qv, or any other plain link to /product/<slug>. Never a new-tab or download link, a link inside the quick
 * view, a button's own click, or the page already open. tests/quick-view-all-links.test.ts pins it.
 */
function productLink(t: Element | null): HTMLAnchorElement | null {
  if (!t?.closest || t.closest("button")) return null;
  const a = t.closest("a[href]") as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("[role=dialog]")) return null;
  if (a.hasAttribute("data-qv")) return a;
  const href = a.getAttribute("href") ?? "";
  if (!/^\/product\/[^/?#]+\/?$/.test(href) || window.location.pathname.replace(/\/$/, "") === href.replace(/\/$/, "")) return null;
  return a;
}

/** A tile's product slug: its data-qv, or (Tiles.tsx, which leaves data-qv empty) its /product/<slug> href. */
function qvSlug(a: HTMLAnchorElement): string {
  return a.dataset.qv || (a.getAttribute("href") ?? "").replace(/^\/product\//, "").replace(/\/$/, "");
}

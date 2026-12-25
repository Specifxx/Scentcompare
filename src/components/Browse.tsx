"use client";
// Filter and sort bar for a product list (category, brand and search pages).
// The page's own server-rendered list (children) is what Google and a first
// visit see; once the shopper touches a control, the list is redrawn here
// from the static /search-index.json (lib/browse.ts). No request reaches a
// function, and nothing is written to the URL of a static page.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATEGORIES } from "@/site";
import { FACETS } from "@/content/facets";
import { applyFilters, facetValues, imageUrl, loadImages, loadIndex, NO_FILTERS, SORTS, type Filters, type IndexRow, type SortKey } from "@/lib/browse";
import { money } from "@/lib/format";
import { useRegion } from "./RegionPicker";
import { Stars } from "./reviews/Stars";
import { WallView } from "./list/WallView";

const STEP = 48;
/** Price caps offered as buttons, minor units of the visitor's own currency. */
const CAPS = [5000, 10000, 15000];

/** `cat`: a category key; `brand`: a brand page slug (both fix the scope). */
export function Browse({ cat = "", brand = "", search = false, total, children }: { cat?: string; brand?: string; search?: boolean; total?: number; children?: ReactNode }) {
  const region = useRegion();
  const [rows, setRows] = useState<IndexRow[] | null>(null);
  const [imgs, setImgs] = useState<string[] | null>(null);
  const [f, setF] = useState<Filters>({ ...NO_FILTERS, cat });
  const [touched, setTouched] = useState(search);
  const [shown, setShown] = useState(STEP);
  // The filters stay out of the first screen (BUG-04): the price caps and "In stock" are in the bar, the rest in a sheet.
  const sheet = useRef<HTMLDialogElement>(null);
  const activeFilters =
    (f.cat && f.cat !== cat ? 1 : 0) + (f.brand && f.brand !== brand ? 1 : 0) + Object.values(f.facets).filter(Boolean).length + (f.minStars > 0 ? 1 : 0) + (f.inStock ? 1 : 0) + (f.maxPrice > 0 ? 1 : 0);

  const need = () => {
    if (!rows) loadIndex().then((r) => {
      setRows(r);
      loadImages().then(setImgs);
    });
  };
  // The search page starts from ?q= (read in the browser; the page is static).
  useEffect(() => {
    if (!search) return;
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    setF((x) => ({ ...x, q }));
    need();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const set = (patch: Partial<Filters>) => {
    setF((x) => ({ ...x, ...patch }));
    setTouched(true);
    setShown(STEP);
    need();
  };

  const scope = useMemo(() => (rows ?? []).filter((r) => (!cat || r[2] === cat) && (!brand || r[6] === brand)), [rows, cat, brand]);
  const brands = useMemo(() => {
    const c = new Map<string, number>();
    for (const r of scope) if (r[5]) c.set(r[5], (c.get(r[5]) ?? 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [scope]);
  // Each niche facet's options, with how many products in this scope carry them (most first, or the facet's own order).
  const facetOptions = useMemo(
    () =>
      FACETS.map((facet) => {
        const c = new Map<string, number>();
        // A facet with a fixed list (sizes, concentrations) shows it before the index has loaded, so the control is never empty.
        if (!rows) for (const v of facet.values ?? []) c.set(v, 0);
        for (const r of scope) for (const v of facetValues(facet, r)) c.set(v, (c.get(v) ?? 0) + 1);
        const order = facet.order;
        const list = [...c.entries()].sort((a, b) => (order ? order.indexOf(a[0]) - order.indexOf(b[0]) : 0) || b[1] - a[1] || a[0].localeCompare(b[0]));
        return { facet, list: list.slice(0, facet.max ?? 40) };
      }).filter((x) => x.list.length > 1),
    [scope, rows],
  );
  const result = useMemo(() => (rows ? applyFilters(scope, f, region) : []), [rows, scope, f, region]);
  const pos = useMemo(() => new Map(rows?.map((r, i) => [r[0], i]) ?? []), [rows]);
  const rated = useMemo(() => scope.some((r) => r[8] > 0), [scope]);

  const clear = () => {
    setF({ ...NO_FILTERS, cat });
    setTouched(search);
  };
  return (
    <div>
      <div className="deck-bar" role="group" aria-label="Filter and sort">
        <label className="deck-search">
          <svg aria-hidden viewBox="0 0 24 24"><path d="M11 4.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM16 16l4 4" /></svg>
          <input
            type="search"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            onFocus={need}
            placeholder={search ? "Search fragrance…" : "Find in this list"}
            aria-label="Filter by name"
            autoComplete="off"
            autoFocus={search}
          />
        </label>
        <div className="deck-steps">
          <button type="button" aria-haspopup="dialog" onClick={() => { need(); sheet.current?.showModal(); }} className="deck-all">
            <svg aria-hidden viewBox="0 0 24 24"><path d="M4 8h9m5 0h2M4 16h3m5 0h8M13 8a2.500 2.500 0 1 0 5 0 2.500 2.500 0 0 0-5 0zM7 16a2.500 2.500 0 1 0 5 0 2.500 2.500 0 0 0-5 0z" /></svg>
            Filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>
          <button type="button" aria-pressed={f.inStock} onClick={() => set({ inStock: !f.inStock })} className="deck-price">
            In stock near me
          </button>
          {CAPS.map((c) => (
            <button key={c} type="button" aria-pressed={f.maxPrice === c} onClick={() => set({ maxPrice: f.maxPrice === c ? 0 : c })} className="deck-price">
              Under {money(c, region).replace(/\.00$/, "")}
            </button>
          ))}
        </div>
      </div>
      <dialog ref={sheet} className="deck-sheet" aria-label="Filters" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="deck-panel">
          <div className="deck-top">
            <p>Filters</p>
            <button type="button" onClick={clear}>Clear all</button>
          </div>
          {!cat && (
            <label>
              Section
              <select value={f.cat} onChange={(e) => set({ cat: e.target.value })} aria-label="Product type">
                <option value="">Every type</option>
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>{c.name}</option>
                ))}
              </select>
            </label>
          )}
          {!brand && (
            <label>
              Brand
              <select value={f.brand} onChange={(e) => set({ brand: e.target.value })} aria-label="Brand">
                <option value="">Every brand</option>
                {brands.map(([b, n]) => (
                  <option key={b} value={b}>{b} ({n})</option>
                ))}
              </select>
            </label>
          )}
          {facetOptions.map(({ facet, list }) => (
            <fieldset key={facet.key}>
              <legend>{facet.label}</legend>
              <div>
                {list.map(([v, n]) => {
                  const on = f.facets[facet.key] === v;
                  return (
                    <button key={v} type="button" aria-pressed={on} onClick={() => set({ facets: { ...f.facets, [facet.key]: on ? "" : v } })} className="deck-price">
                      {v} {n ? <small>{n}</small> : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <fieldset disabled={!!rows && !rated}>
            <legend>Rating</legend>
            <div>
              {[4, 3].map((n) => (
                <button key={n} type="button" aria-pressed={f.minStars === n} onClick={() => set({ minStars: f.minStars === n ? 0 : n })} className="deck-price">
                  {n}★ and up
                </button>
              ))}
            </div>
          </fieldset>
          <div className="deck-done">
            <button type="button" onClick={() => sheet.current?.close()} className="btn-pop btn-buy">
              {touched && rows ? `Show ${result.length.toLocaleString("en-US")} product${result.length === 1 ? "" : "s"}` : "Show the products"}
            </button>
          </div>
        </div>
      </dialog>
      <div className="deck-status">
        <p aria-live="polite">
          {touched && rows ? (
            <>
              <b>{result.length.toLocaleString("en-US")}</b> product{result.length === 1 ? "" : "s"}
              {f.q.trim() ? ` matching “${f.q.trim()}”` : ""}
            </>
          ) : total && !touched ? (
            <>
              <b>{total.toLocaleString("en-US")}</b> products
            </>
          ) : null}
          {(activeFilters > 0 || (f.q && !search)) && <button type="button" onClick={clear}>Clear</button>}
        </p>
        <div>
          <select value={f.sort} onChange={(e) => set({ sort: e.target.value as SortKey })} aria-label="Sort" className="deck-sort">
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
          <WallView />
        </div>
      </div>

      {/* The search page holds its results' room from the first paint, so the footer does not jump when they arrive. */}
      <div className={`deck-list${search ? " min-h-[70vh]" : ""}`}>
      {!touched ? (
        children
      ) : !rows ? (
        <p className="deck-none">Loading products…</p>
      ) : (
        <>
          {result.length ? (
            <div className="pt-wall">
              {result.slice(0, shown).map((r) => (
                <RowTile key={r[0]} r={r} img={imageUrl(imgs?.[pos.get(r[0]) ?? -1], 400)} />
              ))}
            </div>
          ) : (
            <div className="deck-none">
              <p className="font-semibold text-ink">{f.q.trim() ? `Nothing matches “${f.q.trim()}” here.` : "Nothing matches these filters."}</p>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-soft">Check the spelling, try a brand or a product type, or start again with fewer filters.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={clear} className="btn-pop btn-buy">Clear filters</button>
                {!brand && brands.slice(0, 5).map(([b]) => (
                  <button key={b} type="button" onClick={() => set({ q: "", brand: b, facets: {}, minStars: 0, inStock: false, maxPrice: 0 })} className="h-10 rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors hover:border-soft">
                    {b}
                  </button>
                ))}
                <a href="/popular" className="inline-flex h-10 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors hover:border-soft">Popular now</a>
              </div>
            </div>
          )}
          {result.length > shown && (
            <div className="deck-more">
              <button type="button" onClick={() => setShown((s) => s + STEP)}>
                Show more ({(result.length - shown).toLocaleString("en-US")} left)
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}

/** ProductTile's look, from an index row. */
function RowTile({ r, img }: { r: IndexRow; img: string | null }) {
  const region = useRegion();
  const p = r[4][region];
  const short = r[5] && r[1].startsWith(r[5]) ? r[1].slice(r[5].length).trim() : r[1];
  return (
    <a href={`/product/${r[0]}`} data-qv={r[0]} data-qv-name={r[1]} data-qv-brand={r[5] || undefined} data-qv-img={img || undefined} data-k={r[2]} className="pt">
      <div className="pt-i">
        {img ? (
          <img src={img} alt={r[1]} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="pt-im" />
        ) : (
          <div className="pt-ph">{r[5] || "fragrance"}</div>
        )}
      </div>
      <div className="pt-b">
        {r[5] && <p className="pt-h">{r[5]}</p>}
        <h3 className="pt-n">{short}</h3>
        {r[8] > 0 && (
          <p className="pt-st">
            <Stars value={r[7] / 10} size={12} /> {r[8]}
          </p>
        )}
        <div className="pt-r">
          {p != null ? <p><b>{money(p, region)}</b></p> : <p className="pt-x">Not in stock in your region</p>}
        </div>
      </div>
    </a>
  );
}

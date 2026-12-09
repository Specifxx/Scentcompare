// Hub pages that no longer exist (review of the demand cull, 2026-12-09; URL freeze: "an old URL never 404s"). A brand page
// needs three listed products, a note page eight, a "smells like" page its reference scent, and a category has only as many
// /page/<n> as its products fill; when the catalogue shrinks those URLs vanish (the 9 Dec cull alone: 431 brand pages, 7 notes,
// 90 "smells like" and 252 category pages; 2 to 6 a day before it). scripts/hub-pages.ts keeps data/public/retired-hubs.json:
// `live` is what the last import published, `retired` every hub URL ever published that is not live now. next.config.js turns
// `retired` into a few permanent redirects to each index (retired-hub-redirects.js: at the edge, never a function). One that
// comes back leaves `retired` and is a page again. PURE.

export interface HubSet {
  brands: string[];
  notes: string[];
  smells: string[];
  /** Per category key, the highest /<cat>/page/<n> published. */
  catPages: Record<string, number>;
}
export interface RetiredHubsFile {
  live: HubSet;
  retired: HubSet;
}

export const EMPTY_HUBS: HubSet = { brands: [], notes: [], smells: [], catPages: {} };

/** `retired` after an import: everything retired or live before that is not live now; a category keeps its highest page ever. */
export function retireHubs(prev: RetiredHubsFile | null, now: HubSet): RetiredHubsFile {
  const gone = (k: "brands" | "notes" | "smells") => {
    const live = new Set(now[k]);
    return [...new Set([...(prev?.retired[k] ?? []), ...(prev?.live[k] ?? [])])].filter((s) => !live.has(s)).sort();
  };
  const catPages: Record<string, number> = {};
  for (const src of [prev?.retired.catPages ?? {}, prev?.live.catPages ?? {}, now.catPages]) {
    for (const [c, n] of Object.entries(src)) catPages[c] = Math.max(catPages[c] ?? 1, n);
  }
  const sorted = (h: HubSet): HubSet => ({ brands: [...h.brands].sort(), notes: [...h.notes].sort(), smells: [...h.smells].sort(), catPages: h.catPages });
  return { live: sorted(now), retired: { brands: gone("brands"), notes: gone("notes"), smells: gone("smells"), catPages } };
}

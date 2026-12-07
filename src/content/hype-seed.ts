// The dated seed of what is hot (lib/hype-score.ts): fragrances that viral and best-seller lists name and that our own
// visitors open and click to buy. Each counts for 60 days after `seen`, then lapses by itself. The trend run refreshes it;
// the shops' own best-seller lists (data/public/hype.json) are the daily signal. A ranking aid only: a seed never matches a
// listing to a product and never touches a price.
import type { HypeSeed } from "@/lib/hype-score";

/** Not the bottle people mean: minis, sets and the body range. */
const NOT = /\b(mini|miniature|travel|set|sets|gift|cofre|coffret|body|mist|lotion|cream|oil|shower|gel|deodorant|deo|hair|candle|soap|balm|refill|(1[0-5]|[1-9])(\.\d)?\s?ml)\b/i;
const VIRAL = "viral TikTok perfumes list (scento.com, updated 2026-11-29)";
const OURS = "our own page views and buy clicks, 28 days to 2026-12-06";

export const HYPE_SEEDS: HypeSeed[] = [
  { match: /baccarat rouge 540/i, not: NOT, source: `${VIRAL}; ${OURS}`, seen: "2026-12-07" },
  { match: /lattafa.*yara/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /lattafa.*khamrah/i, not: NOT, source: `${VIRAL}; ${OURS}`, seen: "2026-12-07" },
  { match: /kayali.*vanilla.*28/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /(yves saint laurent|ysl).*black opium/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /tom ford.*lost cherry/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /kilian.*love,? don.?t be shy/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /juliette has a gun.*(not a perfume|vanilla vibes)/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /diptyque.*eau papier/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /giardini di toscana.*bianco latte/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /maison francis kurkdjian.*grand soir/i, not: NOT, source: VIRAL, seen: "2026-12-07" },
  { match: /lanc[oô]me.*la vie est belle.*very cherry/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /tom ford.*ombr[eé] leather/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /armani.*stronger with you intensely/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /creed.*aventus(?! for her)/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /armaf.*club de nuit (intense|untold)/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /afnan.*9 ?pm/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /jean paul gaultier.*le male (elixir|le parfum)/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /azzaro.*the most wanted/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /montblanc.*explorer(?! platinum)/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /valentino.*born in roma.*intense/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /xerjoff.*naxos/i, not: NOT, source: OURS, seen: "2026-12-07" },
  { match: /maison margiela.*by the fireplace/i, not: NOT, source: OURS, seen: "2026-12-07" },
];

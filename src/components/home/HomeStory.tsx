import { REGIONS, SITE, type RegionCode } from "@/site";
import { nameOnce } from "@/lib/answer-lines";
import { bestIn, getHistory, getMeta, storeName } from "@/lib/data";
import { money } from "@/lib/format";
import { pickStory, storyLine, storyRows, tryWords, type Story } from "@/lib/price-story";
import { daysOf, storyFinds, storyQuery } from "@/lib/story-words";
import type { Product } from "@/lib/types";
import { PriceStory } from "./PriceStory";

/** Bottles read in a region before the scene settles for one whose price never moved. */
const TRIES = 6;

const said = (f: Product) => nameOnce(f);

function storyOf(f: Product, r: RegionCode, all: Product[]): Story | null {
  const cash = (minor: number) => money(minor, r);
  const open = (f.offers[r] ?? []).filter((o) => o.st === "in");
  const rows = storyRows(open.map((o) => ({ store: storeName(o.s), cents: o.p })), cash);
  if (!rows) return null;
  const query = storyQuery(said(f), all.map(said));
  const others = storyFinds(query, all.map((x) => ({ x, name: said(x) }))).filter(({ x }) => x.slug !== f.slug);
  const points = getHistory()[f.ean]?.[r];
  const today = Math.floor(Date.parse(getMeta()?.updatedAt ?? "") / 864e5);
  return {
    name: said(f),
    img: f.img,
    href: `/product/${f.slug}`,
    query,
    hits: [f, ...others.slice(0, 4).map((o) => o.x)].map((x) => ({ name: said(x), img: x.img, price: cash(bestIn(x, r)!.offer.p) })),
    rows,
    stores: new Set(open.map((o) => o.s)).size,
    place: REGIONS.find((x) => x.code === r)!.phrase.replace(/^in /, ""),
    line: points && today ? storyLine(daysOf(points, today), cash) : null,
  };
}

/** The scroll story under the hero (owner, 2026-12-29): what the site does, on one real bottle a country. `wanted` is most wanted first. */
export function HomeStory({ wanted, className }: { wanted: Record<RegionCode, Product[]>; className?: string }) {
  const stories: Partial<Record<RegionCode, Story>> = {};
  for (const { code } of REGIONS) {
    const all = [...new Set(wanted[code])].filter((f) => f.img && bestIn(f, code));
    const found: Story[] = [];
    for (const f of all) {
      const s = storyOf(f, code, all);
      if (s && found.push(s) >= TRIES) break;
    }
    const story = pickStory(found);
    if (story) stories[code] = story;
  }
  const first = stories.US ? "US" : Object.keys(stories)[0];
  if (!first) return null;
  return (
    <div className={className}>
      <PriceStory stories={stories} first={first} site={SITE.name} hint="Type a house, a scent or a barcode. Today's cheapest price shows before you press Enter." />
    </div>
  );
}

/** The searches to try under the hero's box: the houses of the bottles people want most. */
export const heroTries = (wanted: readonly Product[]) => tryWords(wanted.map((f) => f.brand), 4, 20);

// Keeps data/public/retired-hubs.json (lib/retired-hubs.ts): the brand, note, "smells like" and category /page/<n> URLs that
// were published once and are not pages now, so each still redirects to its index instead of a 404.
//   tsx scripts/hub-pages.ts before   (import.yml, before the store import) writes `live` from the data as released, only when
//                                     the file does not exist yet: the first run then knows what the import is about to retire
//   tsx scripts/hub-pages.ts after    (after the import) retires what was live and is not now
// Reads the same loaders the pages use, so it can never disagree with the build about what is a page.
import fs from "node:fs";
import path from "node:path";
import { CATEGORIES } from "@/site";
import { getBrands, notePages, productsOfCat, smellsLikePages } from "@/lib/data";
import { HUB_PER_PAGE } from "@/lib/sitemap";
import { retireHubs, type HubSet, type RetiredHubsFile } from "@/lib/retired-hubs";

const FILE = path.resolve(process.cwd(), process.env.SC_DATA_DIR || "data/public", "retired-hubs.json");
const mode = process.argv[2];

function liveHubs(): HubSet {
  return {
    brands: getBrands().map((b) => b.slug),
    notes: notePages().map((x) => x.note.key),
    smells: smellsLikePages().map((x) => x.ref.slug),
    catPages: Object.fromEntries(CATEGORIES.map((c) => [c.key, Math.max(1, Math.ceil(productsOfCat(c.key).length / HUB_PER_PAGE))])),
  };
}

let prev: RetiredHubsFile | null = null;
try {
  prev = JSON.parse(fs.readFileSync(FILE, "utf8")) as RetiredHubsFile;
} catch {
  prev = null;
}
if (mode === "before" && prev) {
  console.log("hub pages: retired-hubs.json exists; nothing to do before the import.");
} else if (mode === "before" || mode === "after") {
  const next = retireHubs(prev, liveHubs());
  fs.writeFileSync(FILE, JSON.stringify(next) + "\n");
  const r = next.retired;
  console.log(`hub pages (${mode}): live ${next.live.brands.length} brands, ${next.live.notes.length} notes, ${next.live.smells.length} smells-like; retired ${r.brands.length} brands, ${r.notes.length} notes, ${r.smells.length} smells-like`);
} else {
  console.error("usage: tsx scripts/hub-pages.ts before|after");
  process.exit(1);
}

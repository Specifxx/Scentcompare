// The ad rails and the takeover pop-up lead with what our visitors buy (owner, 2026-12-18).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { clicksBySlug, rankBestSellers } from "../src/lib/best-sellers";
import type { Product } from "../src/lib/types";

const P = (slug: string, n: number) => ({ ean: slug, slug, name: slug, offers: { US: Array.from({ length: n }, (_, i) => ({ s: `s${i}` })) } }) as unknown as Product;

test("most clicked first, then hot, then most stocked", () => {
  const clicks = new Map([["b", 5], ["c", 5], ["d", 1]]);
  const hype = (f: Product) => (f.slug === "c" ? 10 : 0);
  const out = rankBestSellers([P("a", 9), P("b", 2), P("c", 1), P("d", 1), P("e", 3)], "US", clicks, hype);
  assert.deepEqual(out.map((p) => p.slug), ["c", "b", "d", "a", "e"]);
});

test("clicks are read from data/demand.json's 28-day count; a missing file is no clicks", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bs-"));
  const f = path.join(dir, "demand.json");
  fs.writeFileSync(f, JSON.stringify({ clicks: { a: [3, 1], z: [0, 0] } }));
  assert.deepEqual([...clicksBySlug(f)], [["a", 3]]);
  assert.equal(clicksBySlug(path.join(dir, "none.json")).size, 0);
});

test("the rails (and so the takeover) use it", () => {
  assert.match(fs.readFileSync("src/lib/side-rails.ts", "utf8"), /bestSellersIn\(region, 400\)/);
});

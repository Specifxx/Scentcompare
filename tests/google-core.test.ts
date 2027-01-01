import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { allPageUrls, allSitemapUrls } from "../src/lib/sitemap";
import { GOOGLE_PRODUCTS, NOT_FOR_GOOGLE } from "../src/lib/index-tiers";

// The owner, 31 December 2026: "lets cut down on stuff to make our SEO better - less is more".

test("Google's list is short: the most widely stocked products and no \"smells like\" page", () => {
  const paths = allSitemapUrls().map((x) => new URL(x.url).pathname);
  assert.ok(paths.filter((p) => p.startsWith("/product/")).length <= GOOGLE_PRODUCTS);
  assert.ok(!paths.some((p) => p.startsWith("/smells-like/")));
  assert.ok(paths.includes("/smells-like"), "their index page stays");
  assert.ok(paths.length < 300, `${paths.length} addresses`);
});

test("the rest stay open to every other engine, and IndexNow still sends them", () => {
  assert.deepEqual(NOT_FOR_GOOGLE, { index: true, follow: true, googleBot: "none" });
  const all = new Set(allPageUrls().map((x) => x.url));
  for (const x of allSitemapUrls()) if (!x.url.includes("/product/")) assert.ok(all.has(x.url), x.url);
  assert.match(readFileSync("scripts/indexnow-submit.ts", "utf8"), /allPageUrls\(\)/);
  assert.match(readFileSync("src/app/product/[slug]/page.tsx", "utf8"), /productForGoogle\(f\) \? \{\} : \{ robots: NOT_FOR_GOOGLE \}/);
  assert.match(readFileSync("src/app/smells-like/[slug]/page.tsx", "utf8"), /GOOGLE_CORE_ONLY \? \{ robots: NOT_FOR_GOOGLE \}/);
});

test("the Google-only tag never spells out noindex: Brave (Claude's search) drops a page whose <head> holds the word", () => {
  const files = ["src/lib/index-tiers.ts", "src/app/notes/[note]/page.tsx"];
  for (const f of files) {
    const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    assert.match(code, /googleBot: "none"/, f);
    assert.doesNotMatch(code, /googleBot: \{ index: false|name="googlebot" content="noindex/, f);
  }
});

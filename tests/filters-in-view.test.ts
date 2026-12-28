// The rows of links over a list never run off the side of a phone without a "More" button (a visitor, 2026-12-28: the filters at the
// top were hard to reach; DECISIONS.md).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("a list's rows of links end in a More button", () => {
  const pills = readFileSync("src/components/list/CatPills.tsx", "utf8");
  assert.match(pills, /<MoreRow className="flex-1">\s*<ul>/);
  const more = readFileSync("src/components/MoreRow.tsx", "utf8");
  assert.match(more, /aria-expanded=/);
});

test("the row of sections over a list wraps instead of running off the side", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /^\.deck-row \{[^}]*flex-wrap: wrap/m);
  assert.doesNotMatch(css, /^\.deck-row \{[^}]*overflow-x/m);
});

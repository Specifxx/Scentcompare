// The permanent redirects for hub pages that no longer exist (src/lib/retired-hubs.ts; URL freeze: an old URL never 404s).
// Read by next.config.js at build from data/public/retired-hubs.json, which scripts/hub-pages.ts keeps. They are config
// redirects on purpose: answered at the edge with a real Location header, never a function. A page that throws a redirect
// while it is prerendered is stored as a 308 WITHOUT its Location header (Next 14.2), which a crawler cannot follow.
// A few rules, not one per URL: each rule lists many slugs (`/brands/:slug(a|b|c)`), kept under MAX_SOURCE characters.
const fs = require("node:fs");
const path = require("node:path");

const MAX_SOURCE = 3000;
const SAFE = /^[a-z0-9][a-z0-9-]*$/;

/** One rule per chunk of slugs: `${prefix}/:slug(a|b|…)` → destination. Slugs that are not plain a-z, 0-9 and "-" are left out. */
function chunked(prefix, slugs, destination) {
  const rules = [];
  let part = [];
  let size = 0;
  const flush = () => {
    if (part.length) rules.push({ source: `${prefix}/:slug(${part.join("|")})`, destination, permanent: true });
    part = [];
    size = 0;
  };
  for (const s of slugs) {
    if (!SAFE.test(s)) continue;
    if (size + s.length + 1 > MAX_SOURCE) flush();
    part.push(s);
    size += s.length + 1;
  }
  flush();
  return rules;
}

/** Pure: the redirect rules for a retired-hubs file. A slug that is live in the same file never gets a rule (it is a page). */
function hubRedirects(file) {
  if (!file || !file.retired) return [];
  const live = file.live || {};
  const gone = (k) => (file.retired[k] || []).filter((s) => !(live[k] || []).includes(s));
  const rules = [
    ...chunked("/brands", gone("brands"), "/brands"),
    ...chunked("/notes", gone("notes"), "/notes"),
    ...chunked("/smells-like", gone("smells"), "/smells-like"),
  ];
  // /<cat>/page/<n> past today's last page, up to the highest page the category ever had, goes to the category.
  for (const [cat, max] of Object.entries(file.retired.catPages || {})) {
    const now = Math.max(1, (live.catPages || {})[cat] || 1);
    if (!SAFE.test(cat) || !(max > now)) continue;
    const pages = Array.from({ length: max - now }, (_, i) => String(now + 1 + i));
    rules.push({ source: `/${cat}/page/:n(${pages.join("|")})`, destination: `/${cat}`, permanent: true });
  }
  return rules;
}

function readHubRedirects() {
  try {
    return hubRedirects(JSON.parse(fs.readFileSync(path.resolve(process.cwd(), process.env.SC_DATA_DIR || "data/public", "retired-hubs.json"), "utf8")));
  } catch {
    return [];
  }
}

module.exports = { hubRedirects, readHubRedirects, MAX_SOURCE };

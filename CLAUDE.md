# Working in this repo

ScentCompare (scentcompare.app, "Smell expensive. Pay less.") compares perfume and cologne prices across real
fragrance stores in the US, UK, Canada, Australia, New Zealand and Europe: women's, men's and unisex, for everyone
(owner, 2026-11-05). A copy of KaeYoung's static engine (`Specifxx/Kaeyoung`), itself built on FigureCompare's, and
a sister site of RiftCompare (`Specifxx/TCGEmpire`). It is a copy, not a synced sister: port fixes by hand. Read
`README.md`, then `DECISIONS.md` (the entries before 2026-11-05 are KaeYoung's).

## A fully static site: data in GitHub, pages on Vercel's CDN

- The daily import (`.github/workflows/import.yml`: `scripts/import.ts`, then `scripts/ebay-import.ts`) writes
  `data/public/*.json` and commits it to `main` every day; **since 2026-12-11 (owner, traffic-first focus plan: this site is on
  autopilot) only Monday's (UTC) data commit, or a manual run, carries `[deploy]`: one production build a week**
  (`tests/weekly-release.test.ts`).
- Every page is prerendered at that build (`generateStaticParams` + `dynamicParams = false`): a visit is a static
  file, never a function. Product pages and `/q/<slug>` are the one exception (2026-11-06): the build writes the top
  500 (`prebuiltProducts`), the rest render once on first visit and are kept until the next release, never on a timer. No database, no middleware, no ISR timer, no page reads cookies, headers or `searchParams`,
  every `next/link` has `prefetch={false}`, image optimisation is off. `tests/cost-rules.test.ts` pins all of it.
- The only function is eBay's account-deletion hook (`src/app/api/ebay/marketplace-deletion`); keep it while an eBay
  keyset exists.
- No database at all. Reviews (DECISIONS.md "Reviews live on the public repo's reviews branch") are ONE public file,
  `reviews.json` on this repo's `reviews` branch (never deployed, `vercel.json`), reached only through
  `src/lib/reviews-store.ts`: the two POST-only `/api/reviews` routes write it with `REVIEWS_GITHUB_TOKEN` (Vercel
  only, never client-side); `scripts/reviews-export.ts` and the ops monitor read it with the Actions token. Pages read
  `data/public/reviews.json`, never the branch (`tests/cost-rules.test.ts`). Nothing about a reviewer is stored: no
  IP, no hash of one, no email (per-visitor limits are in memory only). Never merge `reviews` into `main` or edit it by
  hand except to moderate. Ratings never order prices.
- Never write anything private to `data/`: it is public with the source. Never edit `data/` by hand.
- The visitor's region is chosen in the browser (time zone, then their own pick in localStorage) by the script in
  `src/app/layout.tsx`; every region's prices are in the HTML and CSS shows one (`.rp-XX` in `globals.css`).

## Deploys are gated: never add `[deploy]` to a commit subject

**One production build per 12 hours, and production only (owner, 2026-11-02: Vercel spend capped at $5–6 a
day).** `scripts/vercel-ignore-build.sh` skips a `[deploy]` commit within 12 hours of the last production
deployment (it rides the next release); `[urgent]` in the subject shortens that to 8 hours (never less: 2026-11-19, a network ceiling of 57 builds a day), only when the owner says
so. `vercel.json` disables every branch except production (`"**": false`), so no preview is ever built.
Never dispatch a manual release just to ship a merge. DECISIONS.md, 2026-11-02.
**No gap since 2026-12-04 (owner: "get rid of the limit"; "the daily price releases must always ignore the limits"):** the
12-hour and 8-hour gaps are 0 and a price data commit always builds; urgent code releases had kept every site's price release
out on 3 Dec. `[deploy]` in the subject still decides what builds.

Production builds only a commit whose SUBJECT carries `[deploy]` (`scripts/vercel-ignore-build.sh`,
`tests/vercel-ignore-build.test.ts`). Monday's data commit carries it (weekly releases since 2026-12-11). "Push to prod" means land on `main` and ride
the next release; use *Production deploy* (or `[deploy]`) only when the owner says it is urgent, and say so.
Previews build only with `[preview]`, when the owner asks. `claude/*` and `ccr-*` branches never deploy (`vercel.json`).

## Matching: the barcode on the box or nothing

- A listing is matched ONLY by a valid EAN-13 or UPC-A (`src/lib/ean.ts` `isProductEan`: a correct check digit,
  outside the internal, book and coupon ranges), read from the variant barcode, the SKU or a labelled "EAN:" in a
  single-variant description. No barcode, no listing. Never match on a title: a 50 ml and a 100 ml, an EDT and an
  EDP, a tester and a boxed bottle, and a fake all share a name.
- Every Shopify variant is its own listing (a 50 ml and a 100 ml are two products). `products.json` has no barcode,
  so `/products/<handle>.json` is read once per product and cached in `data/state/barcodes.json`
  (`fill-barcodes.yml` does big fills on 16 runners). In `mixed` stores only fragrance-worded products are looked up.
- The title decides only whether a listing belongs (`src/lib/title.ts`): testers, unboxed, decants, samples, vials,
  dupes and "inspired by", pre-owned, damaged, store-made bundles and mystery boxes are refused; a house's own gift
  set is kept. It also gives the section (women, men, unisex, sets, minis, body) and the size (ml, g, oz only).
  Every rule changed gets a store title in `tests/title.test.ts`.
- A product gets a page only when 2+ stores in one region sell it (`SITE.minStoresPerRegion`). With 3+ stores,
  prices under 40% or over 250% of the median are dropped. Mirrors (one stock, two domains) count once.
- The house is the Shopify vendor, folded by `src/lib/brand.ts` (aliases: YSL, Rabanne, MFK, Dolce & Gabbana…).
- **Only products with demand are listed (owner, 2026-12-09; `lib/focus.ts`):** Search Console demand, our own visitors' views or
  clicks (`data/demand.json`), hot, or seven stores selling in one region (kept down to five once in). A culled product URL is
  redirected to its category by `product/[slug]/layout.tsx` (the layout sets the status, not the page), and a brand, note, "smells
  like" or category `/page/<n>` URL that is no longer a page by `next.config.js` (`data/public/retired-hubs.json`,
  `scripts/hub-pages.ts`). Never redirect by throwing from a prerendered page: its Location header is lost. `tests/focus.test.ts`.
- Real stores only, never marketplaces (counterfeits). Stores live in `src/content/stores.ts`; read two at a time;
  a 403, 429 or captcha stops that store (never worked around). Prices are never converted between currencies; a
  store whose own currency is not its region's is skipped. Slugs are kept forever (`data/state/slugs.json`).

## Google reads a short list (owner, 2026-12-31: "less is more")

150 widely stocked products (`GOOGLE_PRODUCTS`, `lib/index-tiers.ts`), products search finds, their brands, categories, guides and blog. Other products and
"smells like" pages say noindex to Google by name only; other engines keep them and IndexNow sends them. Off switch `GOOGLE_CORE_ONLY`. `tests/google-core.test.ts`.

## What is hot leads (owner, 2026-12-07)

`src/lib/hype-score.ts`: a product is hot when the shops' own best-seller lists say so (`data/public/hype.json`, read by the
daily import through `src/lib/import/bestsellers.ts`, a list lives 7 days) or the dated seed names it
(`src/content/hype-seed.ts`, an entry lapses after 60 days: refresh it, never pad it). Hot products lead the home page,
/popular and /deals, are prebuilt, in the sitemap and asked about first on eBay and Amazon. Hype only orders lists of
products: never a match, a price order, the cheapest or the alert feed. `tests/hype.test.ts`.

## Money

- Affiliate tags are added at build (`src/lib/affiliate.ts`): `sc-<region>-<placement>-<ean>` in EPN `customid`,
  Amazon `ascsubtag` and the retailers' `{sub}`; stores get `utm_source=scentcompare.app`. A row with an Amazon API price links Amazon's own
  vended URL exactly as returned, no ascsubtag added (`amazonPricedUrl`; 2026-11-29): only vended links count toward the API limit.
- **Louder ads since 2026-12-28 (owner: "For our non-TCG websites, I think we need to go hard on the ads"):** `TopShelf` (one eBay row under the header, every
  page, phone and computer) and `SuggestPanel` ("Suggested for you", a tab at the side that opens itself on pages 2, 5, 9 and 14, and on a computer's first
  page after a screen of scrolling), wired in `src/components/MoreAds.tsx`, rules in `src/lib/suggest-panel.ts` (the same file on the six non-card sites:
  change all six). The panel never opens itself on a phone's first page (Google marks that down), has no timer, backdrop or lock, gives way to buy buttons
  and typing, is eBay only and never for Premium members. This wins over any older "no pop-ups" or "no strip at the top" line here. `tests/more-ads.test.ts`.
- **Before that: no banner ads** (owner, 2026-10-30, inherited): no eBay strips, no AdSense, no nav ad boxes, no side rails (owner,
  2026-11-13: off, and replaced). **One exception, which the owner asked for explicitly on 2026-11-13: ONE native in-content
  block per page** (`InlineAds.tsx`, `lib/side-rails.ts`, static `/rails/<region>`; ported from KaeYoung): a full-column-width
  section in the site's own card, hairline and text tokens with a small "Ad" label, an eBay row first and an Amazon row second,
  up to ten larger tiles each, scrolling sideways. It sits BELOW the main content (home: between sections, never the hero;
  product page: under the price table; lists: after the grid), never beside a buy button or above a price, never fixed or
  floating, no side space, no pop-up. Browser only, height reserved in CSS (CLS 0); Amazon tiles are tagged links with NO
  price; every link rel sponsored under the tags `inline-ebay` / `inline-amazon`. On phones (below 768px) the eBay tiles also go
  to the phone dock (`AdDock.tsx`: after a scroll, never on a product page, ✕ for the visit; never Amazon, an overlay). Never
  re-add rails or a second block. **Phones (owner, 2026-12-10: ads near the top, without scrolling):** replaced on 2026-12-28 by `TopShelf` (tag `top-ebay`, every screen), never Amazon, never fixed. Otherwise paid links live
  only in a product's price table, drawn exactly like a store row (2026-12-05: no tinted or larger pinned rows, only the Best price tag and a small Ad tag) and labelled. **Only eBay and Amazon sit at the top (owner, 2026-12-08: the partner rows flooded the top, up to seven rows before the first store price):** a partner with its own feed price ranks among the stores like a store whose delivery is unknown (by item price, after the stores with a known delivered total), never above the cheapest store, and the partners that are only a search link are ONE compact "Also search" line under the prices (`PriceRows.tsx`, `tests/mobile-fixes.test.ts`); every link keeps its tag and click event. KaeYoung and ScentCompare only; the other sites keep every paid row on top. The rows: eBay, Amazon
  (hard-coded tags: US `riftcompare-20`, AU `scentcompare-22`, UK `compareempi03-21`, CA `compareempire-20`, EU
  `compareempire-21`), and the retailers in `PARTNERS` (FragranceX, FragranceNet, Perfumania, Sephora, Notino, Scent
  Store, LOOKFANTASTIC, Cult Beauty, Parfumdreams, Sobelia, Adore Beauty, YesStyle), each shown only once its `AFF_*`
  tracking template is set in Vercel (FragranceX and FragranceNet always, as plain searches until then; Jomashop always in the US, a plain search with no programme, 2026-11-12). Stylevana (Awin, 2026-11-06) is feed-only: a
  priced row only where its product feed (`AWIN_FEED_STYLEVANA`, `scripts/partner-feeds.ts`) lists the exact barcode (ean, product_GTIN
  or upc), or, for a feed row with no barcode at all, one exact and unique house + name + size (`byBrandName`); both stock
  columns must say in stock. None is
  ever counted as a store or "the cheapest"; commission never decides order. `tests/site.test.ts` pins it.
- eBay listings come only from `scripts/ebay-import.ts` in GitHub Actions (Browse API by GTIN, new, Buy It Now,
  any seller who ships to the region with stated postage, named when abroad (owner, 2026-11-19; local only before), never from CN/HK sellers, 60%–300% of the store median). ScentCompare has its OWN keyset
  (owner, 2026-11-05): `EBAY_DAILY_CAP` is 4,800 (owner, 2026-11-10) and the pass is a no-op until `EBAY_CLIENT_ID`/`EBAY_CLIENT_SECRET`
  exist. Popular products first (the engine's tiers). Never point it at a sister's keyset or raise the cap without
  the owner.
- Amazon's own price on the Amazon row (owner, 2026-11-05; ASINs 2026-11-06): the Creators API's getItems takes
  ASINs only, so `scripts/amazon-asins.ts` (daily import) finds each product's ASIN with searchItems (the barcode,
  then house + name + size) and keeps it only when Amazon's own externalIds carry our barcode; ASINs and misses are
  committed in `data/amazon/` (prices never). `scripts/fetch-amazon-prices.ts` runs first in every build and asks
  getItems for those ASINs into the git-ignored `data/amazon-live/`; the row shows the price with its time for 24
  hours only (`lib/amazon-live.ts`, `AmazonPrice.tsx`), else its tagged search link. Never committed, never a sort,
  badge, deal, feed or quick view; the one exception is Amazon's own live deal badge or saving beside its price on that row
  (`amazonSaving`, Black Friday 2026-11-27, DECISIONS.md). Credentials `AMAZON_CREATORS_<US|UK|CA|EU|AU>_*` (GitHub secrets + Vercel
  Production): each country's own (a credential works only for its own account's tags; AU is the fallback). Amazon
  refuses a store until its account has 10 qualifying sales in 30 days; the ops check "Amazon ASINs" shows that.
  `tests/amazon-api.test.ts` pins it.
- No pop-up but the "Suggested for you" panel (above), no interstitials.
- **The quick view's order (owner, 2026-12-28: the listings "should be at the very, very top"):** photo, name and cheapest price on the left;
  on the right eBay (`EbayBlock`: the stored listing, else a slim tagged search), the small price history, then the price rows, then Share.
  `tests/quickview-order.test.ts`.
- **Item pages the same (owner, 2026-12-30):** left photo and name, the alert, facts; right eBay, price history, the price rows. No best-price box.
  `tests/item-page-order.test.ts`.

## Design

KaeYoung's layout, but blue (owner, 2026-11-05: "less peachy … blue themed so it's a little more masculine"), still
polished and neutral enough for the women's section: ice-white page, white cards with soft blue hairlines, cobalt
(`--accent`) for prices and buttons, a cool pastel set (`--peach` is ice blue, `--lavender`, `--mint`, `--butter` is
sand, `--sky`; the token names stay KaeYoung's so the engine's classes work) for section tiles and washes, green only
for savings, Fraunces headings and Inter text
(self-hosted through fontsource), no emoji decoration. Flat SVG drawings of generic bottles (`src/components/Art.tsx`),
never a house's own flacon. Light theme unless the visitor picks night. The side panel (`SideNav`, `src/lib/nav.ts`)
from `lg` up, the same groups in the phone menu. Product photos are the stores' own, hotlinked. Icons and the share
image come from `scripts/og/render.mjs`; look at them before committing.

## Blog

`src/content/blog.ts` lists the posts; `src/app/blog/[slug]/page.tsx` writes each one around live blocks drawn from
the day's prices at build, so every number is a real store price. A post answers one question the data answers; it
never repeats a section hub or a price guide.

## Blog thumbnails: a real product photo, always (owner, 2026-12-18)

"Make sure all the guides we output have an image thumbnail of an actual product or card or item ... a requirement for any guide
or blog we write in the future." Every post's card on /blog, header picture and link preview are the stores' own photos of real
products from today's data (`postPhotos`, `src/lib/blog-photos.ts`: its picks, then brands its title names, then its category's
most-stocked). Never a drawn text-only cover, the category drawing, a generic illustration or AI art as a post's picture.
`tests/blog-photos.test.ts`.

## The site watches itself

`ops-monitor.yml` runs `scripts/ops-monitor.ts` every three hours; a failing check fails the run and GitHub emails
the owner. When you add a scheduled job, an external API or anything with a limit, add a check there.

## URL freeze, and no surprise navigation (owner, 2026-11-17; Grok growth report, items 5 and 9)

- **Public URLs are frozen.** No mass path change (renaming a path pattern, moving a folder of pages, a new slug scheme) ships
  without a redirect map that 301s every old URL to its new one, and a test that pins it. An old URL never 404s.
- **Hosts never change.** An agent never flips a site's host or domain. The one change in force is DexCompare's move to
  dexcompare.io (owner); every other host stays as it is.
- **No pop-unders, no `window.open` on load, no cross-host redirects, no interstitials, no ad-network pop scripts.** The only
  automatic navigation is a same-host market choice, and a click never opens anything but what it names.

## Price history is a Premium feature (owner, 2026-12-30)

Everyone sees 1D and 7D, 7D first; 30D, 3M and All are locked and a press opens a quiet Premium line in place, never by itself
(`lib/history-access.ts`, `components/HistoryRanges.tsx`). Never send more than the free week in a page or the quick view's data. A paid
range draws the shops' own prices only, never eBay's or Amazon's. `tests/history-access.test.ts`.

## No best-price spotlight (owner, 2026-12-30)

"We should not have like an area ... spotlighting the best price, like buy from, like cheapest at this site ... It should be like a non-biased price row where
you have all the price rows, and we still just have eBay and TCG Play at the very top." No box, sticky bar, button, tile, sentence, title or link picture
names ONE store as the cheapest or the place to buy. Say "From $X · N stores" and link to the rows. Only the rows name stores, with their small tag; a list
of deals on several products may name each row's store. `tests/no-price-spotlight.test.ts`.

## Two rows first, one button (owner, 2027-01-02)

"CAN WE MAKE THE BUTTON THE SAME - View Deal ... ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN"; "EVEN IF THERE ISNT A
PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"". No TCGplayer on this
site, so every price table and quick view opens with eBay, then Amazon, always (where that programme pays us in the region). A price: "View deal". None: a tagged link
with "Check on eBay / Amazon" and never an invented number. Those two buttons are green, every other store's is grey (`lib/buy-button.ts`). Amazon only ever shows its API's price.
Replaces every older line on button words and colours and on hiding an unpriced row. `tests/three-rows.test.ts`.

## Visitor counting waits for a person (owner, 2027-01-02)

Vercel bills every page view and event, and a bot flood cost US$25 in a day. `components/HumanAnalytics.tsx` (the same file on every site) sends nothing until the
visitor's first tap, key, scroll or mouse move. Never mount `<Analytics>` itself. `tests/human-analytics.test.ts`.
**Buy clicks only (owner, 2027-01-02: "only the buy-click events"):** `KEEP_EVENTS` in `lib/human-visit.ts` is all Vercel receives, no page views; any other
`track()` is dropped in the browser, and there is no server-side `track()`. Adding one to the list costs money: the owner's call.

## Checks

```
npm run typecheck
npm run lint
npm test
SC_DATA_DIR=tests/fixtures/data npx next build   # every page prerenders against the fixture
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).

# Decisions

Newest at the bottom. Why K Young is the way it is.

> **Forked from KaeYoung on 2026-11-05.** Every entry before "2026-11-05: ScentCompare" below is KaeYoung's
> (`Specifxx/Kaeyoung`), the engine this site runs, with the site name substituted; its K-beauty specifics (the
> 880 barcode rule, the skincare steps, the Korean brand list) no longer apply here, the rest still does.

## Launch shape — 2026-10-30

**Owner:** "a K-beauty price comparison website … use all the playbooks … you don't need that sign up feature …
it's gonna be K Young, stay young … no compare branding … as many stores in as possible … affiliate ads,
everything set up, eBay as well, and Amazon." Then: "make the website very professional … cut down on the banner
ads … a side panel like Dex Compare."

* **Why K-beauty and not all skincare** (research thread "Assess a global skincare compare site", 2026-10-30): the
  big beauty retailers sell at list price on custom sites (LOOKFANTASTIC's terms allow feeds only), so a general
  skincare comparison has little to compare. K-beauty is sold by dozens of independent Shopify shops in every
  English-speaking market, at very different prices, and every Korean product carries a barcode with Korea's GS1
  prefix 880. The store probe passed: 42 deep K-beauty shops with readable barcodes, hundreds of barcodes shared by
  2+ shops in each currency.
* **The FigureCompare engine**, adapted: fully static, one page per product (not per region), region chosen in the
  browser, prices never converted, barcode matching only, two stores in one region or no page.
* **Per-variant listings.** Unlike figures, a skincare product comes in sizes, shades and single/box packs, each
  with its own barcode. Every Shopify variant is read as its own listing with its own barcode (cached per product).
* **Categories from titles** (routine steps: cleansers → toners → serums → moisturisers → sunscreen, then masks,
  eye, lip, makeup, body and hair), majority vote across stores. **Brands from the Shopify vendor**, folded to one
  spelling; a brand gets a page at 3+ products.
* **No Korea region.** Shoppers in Korea buy at domestic prices from Olive Young, Coupang and the brands' own
  shops, none of which is readable, and no affiliate program we can join pays on Korean domestic sales. A Korean
  edition would also need a Korean-language site for a market we cannot compare. Korean-based shops that ship
  worldwide in US dollars (Althea, Be Mused Korea, StyleKorean) are in the US region. Revisit only if a readable
  Korean store set and a KRW affiliate program appear.
* **No sign-up, no accounts, no email** (owner).

## Money — 2026-10-30

* **No banner ads** (owner): no eBay strips, nav boxes or AdSense. Paid links sit only in the product price table,
  above the stores, labelled, `rel="sponsored"`, never counted as a store or the best price.
* **eBay**: pinned row per region (search, or the cheapest believable listing by GTIN once the eBay pass runs).
  Counterfeit K-beauty ships mostly from China and Hong Kong, so those sellers are skipped. EPN campaign
  5339155912, the one campaign every family site uses (hard-coded, owner 2026-10-30); the `ky-` customid separates it. K Young and
  CamCompare share the owner's third Browse keyset (pending eBay approval, owner 2026-10-30), 2,500 calls a day
  each: `EBAY_DAILY_CAP` defaults to 2,500 and can only lower it; the pass is a no-op until the keys exist.
* **Amazon**: US `riftcompare-20` and AU `compareempire-22` (the family's accounts; a US tag earns nothing on
  amazon.com.au). UK, CA and DE appear only once `AMAZON_TAG_UK/CA/EU` exist.
* **Beauty retailers** (rates from the research thread): YesStyle (~10%), Stylevana (FlexOffers), Olive Young
  Global (Involve Asia, 2.8–5.6%), iHerb, LOOKFANTASTIC (Awin, UK) and Cult Beauty (Awin, UK). None publishes a
  readable price feed, so each is a labelled search row, shown only once its `AFF_*` tracking-link template is set
  (`{q}`, `{url}` and `{sub}` placeholders fit any network's deep-link format).
* **Store programs**: a store's `affiliate` param is added when its env var is set and labelled "Paid link".

## Design — 2026-10-30

"Very professional" read as a calm beauty retailer rather than a deal site: warm off-white, white cards with
hairline borders, near-black pill buttons, one berry accent, green for savings, Fraunces headings with Inter text,
no emoji. The DexCompare-style side panel shows from 1024 px (lg), not 1280 px as on FigureCompare, because Bill
asked for it specifically; the phone menu draws the same groups.

## Stores — 2026-10-30

45 Shopify stores from the probe rounds: US 12, CA 13, AU 7, UK 5, EU 6, NZ 2. Left out: shops with no readable
barcode (Mirai Skin, RoseRoseShop, Olive Kollection, Korean Beauty Australia, Lewkin, AmiGlow), mirrors
(boniik.com.au, sentisenti.com, kiyoko.ca) and shops pricing in CHF or DKK. Shops that also sell other beauty
(Justmylook, Boozyshop, DODOSKIN …) are `mixed`: only known Korean brands get a barcode lookup there.

## 2026-10-30: scentcompare.app, and eBay and Amazon as the top two price rows

* **Domain** (owner): the site lives at scentcompare.app (the brand stays "K Young").
* **Pinned rows** (owner): eBay and Amazon take the first two rows of every product's price table, in their own
  button colours (eBay blue, Amazon yellow) with a "Shown first" chip, so they are seen first; otherwise they are
  drawn exactly like a store row (same card, border and type). The beauty retailers follow, then the stores in
  price order. Still labelled "Paid link", never counted as a store, never the cheapest.

## One eBay campaign for every Compare site, hard-coded — 2026-10-30

**Decided (owner).** Every Compare site now sends eBay clicks to ONE EPN campaign, 5339155912 (RiftCompare's,
already set up), hard-coded in the code: no variable overrides it any more, so a forgotten secret or Vercel
value can't split the sites again. The sites are told apart by the `customid` prefix alone, which comes first
in every tag; this site's is `ky-<region>`. 
Replaced: 5339155911 (WargameCompare, FigureCompare, Compare Empire, K Young), 5339231473 (Lorcana),
5339231474 (Gundam), 5339234013 (YGO). Old secrets/variables (`EBAY_AFFILIATE_CAMPAIGN`,
`NEXT_PUBLIC_EBAY_CAMPAIGN_ID`, `EBAY_CAMPAIGN_ID`) are no longer read and can be deleted.
## 2026-10-30: 90 stores (owner: "we need more stores … over 150")

Rounds 3 and 4 of the store probe added 45 shops with readable Korean barcodes: 20 brands' own US shops (COSRX,
Beauty of Joseon, Anua, SKIN1004, TIRTIR, Torriden, Klairs, innisfree…, their official prices) and web-searched
specialists and pharmacies in every region. A shop passes with a region currency, 15+ K-beauty products and 10+
880 barcodes in the probe sample; shops whose K-beauty is under 60% of their catalogue are `mixed`. Same stock on
two domains is added once (yepposoonsoo.de is yeppo.fi; koreanskincare.nl is korean-skincare.nl). Round 4 was cut
short at 103 of 298 candidates to free runners for the first import; the rest are probed next.

## 2026-10-30: a prettier, standalone K Young, with a blog

* **Look** (owner: "make this site look a lot better … more colorful and pretty … light themed"): pastel palette,
  drawn product illustrations in the hero, step tiles and post cards, a rose-to-peach logo, washes behind page
  heads; light unless the visitor chooses night (the OS setting no longer decides).
* **Side panel** flush to the window's left edge (owner: "there's a big gap"), the page no longer centred in 1440px.
* **No sister sites** (owner: "this is just Korean beauty"): the footer's family list is gone and a test keeps it out.
  This is the one exception to the family-links rule.
* **Blog**: six posts written around live price blocks (brand stores vs shops, a priced routine, sunscreen, the
  biggest gaps, three bestseller brands, avoiding fakes). Stores gain `official` for the brands' own shops.

## 2026-10-30: 138 stores (probe round 4b)

The other 195 round-4 candidates were probed: 48 shops passed the same rule (region currency, 15+ K-beauty
products, 10+ 880 barcodes; `mixed` under 60% K-beauty) and were added, with MISSHA, LANEIGE, Sulwhasoo and haruharu
US as official brand shops. Australia goes from 7 to 17 stores and New Zealand from 4 to 5. Left out as the same stock as a listed
shop or another candidate: hikoco.com (hikoco.co.nz), kiyoko.com (kiyokobeauty.com), sukoshi.com (sukoshimart.com),
moidaus.com (bloomingkoco.com), skincupid.us (skincupid.co.uk), yepposoonsoo.com (yeppo.fi), koreanskincare.com and
korean-skincare.fr (korean-skincare.nl), asiangroceronline.com.au (umall.com.au), cosmeticsonline.co.nz
(cosmeticsonline.net.au). Also left out: shops that charge a region's currency but ship from elsewhere
(piyonna.com from Singapore, mediheal.com from Korea, silverglass.co from New Zealand in US dollars), and
bellaviacanada.ca (15 codes, a UK shop).

## 2026-10-30: quick view, and a page that appears at once

Owner: "leverage the quick view popup like we have on RiftCompare … bring the users to the page first then load the
prices … make the lag seem less". A plain click on a product tile now opens a quick view right away, using what the
tile already shows (photo, brand, name). Every store's price then loads from `/q/<slug>`, a static JSON (about 6 KB)
written at build by a `force-static` route. Opening one reads a file from the CDN, never a function. The file is
fetched ahead when a mouse rests on a tile. Its rows come from `priceRows()`, the same rows the product page draws:
eBay first, Amazon second, then the stores by price. The tile is still a real link, so crawlers, new tabs and
modified clicks reach the product page, whose server HTML keeps every price for Google. Clicking through to a
product page shows its skeleton (`loading.tsx`) at once while the static page loads.
## Precision, families, Korean names and advice posts — 2026-10-30

**Owner:** "this website is a bit more delicate … the Korean language … many small differences in specification
between products … thousands and thousands of these products … maximum effort … reduced cost in Vercel … a lot of
these blog posts offering opinions, advice, and ideas … this site would mainly be dominated by females."
Strategy doc: https://claude.ai/artifact/Fn5uYBzekUHBXdZrrmpRyu

* **A barcode is trusted only when its listings agree on the pack** (`sameSize` in `merge.ts`). The first import
  had 76 region rows with two stores more than 3x apart, mostly one sheet mask filed under the box of ten's
  barcode. Sizes are compared in two dimensions, amount (ml, g and oz as one, within 10%) and count (sheets,
  pads, pcs); the size most stores name wins, a tie drops the barcode. A title naming two packs counts as
  unknown unless the variant's own trailing brackets say which. And with exactly two stores in a region more
  than 3x apart, neither price is shown there: one is wrong and we can't tell which.
* **One brand spelling across the catalogue**, decided from every listing before products are built.
* **Names lose shop flags** ("NEW*", "CLEARANCE*"), shade counts ("(11 Colors)") and "1 pcs"; "mini*" becomes "Mini".
* **Families, not merged pages.** Every size and shade keeps its own barcode and page; `variantsOf`/`familyKey`
  (same brand, same name without size, bracketed shade or shade number) only links them with chips. A mini or a
  refill names itself and stays apart. Two variants that read the same are told apart by their barcode's end.
* **Korean only where checked.** Store titles carry no Hangul, so Korean appears as the brand's own Korean name
  (`src/content/brands-ko.ts`, ~100 brands, about 78% of products) and as search words (`SEARCH_SYNONYMS`).
  Never machine-translated or transliterated by guess.
* **Build cost.** Catalogue indexes (by slug, category, brand, family) are built once per build (`once` in
  `data.ts`), not scanned per page. 9,423 pages build in about 3 minutes locally; each product page is ~150 KB
  raw (~21 KB gzipped, half of it the inline RSC payload). Watch the deploy's output size as stores grow.
* **Advice posts** (`src/content/blog-advice.ts`) are data: prose sections plus live per-region tables picked by
  a name pattern. Opinions rest on what a product's name says it contains, how widely it is stocked and its
  price; no medical claims (`tests/blog.test.ts`), skin-condition posts say patch test and see a dermatologist,
  written as the K Young team.

## 2026-10-30: ratings and reviews, Popular, filters and search suggestions

**Owner:** "users should be able to rate the products … provide feedback and potentially reviews … stars … a popular
section … really good filters … popularity, ratings, type of product, names … in the search bar, like Rift Compare,
some pop-ups that appear."

* **The one exception to "no database, no functions"**: a `reviews` table in a free Neon project of its own,
  written by `POST /api/reviews` and moderated by `POST /api/reviews/admin`. Both are POST-only, so a crawler or a
  page view never runs them; a visit to a product page is still a static file. Why not files only: a review is
  typed by a visitor and has to land somewhere the moment they press Send, and a static site has nowhere to put
  it. Neon over the alternatives: free, Postgres (rate limits and duplicate checks are one query), the family
  already runs it, and the Vercel integration sets `DATABASE_URL` in one click. GitHub (issues or commits) was
  ruled out because the repo is public: spam would be public before anyone moderated it.
* **Pages never read the database.** The daily import (`import.yml`) exports published ratings to
  `data/public/reviews.json` (`scripts/reviews-export.ts`), and the day's build draws them into the product page's
  server HTML with `aggregateRating` and `Review` JSON-LD, so Google reads them. A new review shows the next day;
  the shopper's own browser shows it at once. A failed export keeps the last good reviews and warns.
* **No accounts** (owner): a star rating needs nothing else; words, a name and a skin type are optional. Spam is
  kept out by: POSTs only from our own pages, a hidden honeypot field, a minimum fill time, one rating per product
  and 8 a day per visitor (an HMAC of the IP, never the IP), 400 a day site-wide, and Cloudflare Turnstile once
  `NEXT_PUBLIC_TURNSTILE_SITE_KEY`/`TURNSTILE_SECRET_KEY` are set.
* **Moderation: rules first, the owner for what they flag.** The growth thread advised holding every review for
  the owner; the owner is not watching, and a review that waits days kills the habit of writing one. So a bare
  rating and a clean review publish at the next export; anything with a link, an email, a phone number, promo
  words, slurs, shouting, repeated characters, a medical claim ("cured my eczema"), a shop-like name or text
  already posted elsewhere is held for `/admin/reviews` (key `REVIEWS_ADMIN_KEY`, typed on the page, never in a
  URL). Every review has a Report link (an email). Ops monitor warns once a day (the 09:50 UTC run) while reviews
  are held: one daily count, never a mail per review.
* **Schema only from a real sample**: `aggregateRating` from 3 ratings (`SCHEMA_MIN_RATINGS`); fewer show on the
  page without markup. Ratings are labelled as visitors' opinions, not verified purchases.
* **External reviews: not copied.** Store and Amazon review texts are their authors' and the platforms'
  (Judge.me, Yotpo, Okendo and Amazon's terms forbid reuse), and Google ignores ratings marked up from other
  sites. Revisit only with a licensed feed.
* **Ratings never order prices.** They only order lists of products.
* **Popularity** (`lib/ratings.ts`): stores stocking it in stock (+¼ for sold-out stores), plus
  log2(1 + ratings) × how far the average sits above 2.5★. Click data would be better but Vercel Analytics can't be
  read back; a click beacon would be a function call per click, so it waits until traffic justifies it. Category
  pages, the home page's "Popular" row and `/popular` use it.
* **Filters, sort and suggestions run in the browser** over `/search-index.json` (now with brand, rating,
  popularity, first-seen date and the brand's Hangul name; ~320 KB gzipped) and `/search-images.json` (photo paths,
  ~180 KB, loaded after it). Category and brand pages keep their server-rendered list for crawlers and first
  visits; the client list replaces it only once a control is touched. `/search` is noindex as before.

## 2026-10-30: Price guides get their own share cards (for the Reddit launch)

The owner asked for K Young's Reddit launch posts to link a page with "a nice and appropriate thumbnail". Every page
shared the one brand card, so a post about Australian prices showed a slogan, not the insight.

* **Each price guide draws its own card** (`src/app/guides/[slug]/opengraph-image.tsx`, `src/lib/og/`): the
  region's best-known products where the same barcode and size costs clearly more at one store than another, the
  cheapest store and price, the dearest price and the saving. Category guides use US prices. The region guide
  shows the same rows at the top ("Same product, different price"), so the click lands on what the thumbnail
  promised.
* **Prerendered at the day's build** (`generateStaticParams` + `dynamicParams = false`), never a function, like the
  pages (`tests/share-card.test.ts`). Fonts are bundled WOFF files (Fraunces, Inter; OFL licences beside them),
  never fetched at build.
* **Rows a reader can trust** (`shareRows`): 3+ stores in stock (2 in New Zealand), a gap between 15% and 60%
  (over 60% is more often a flash sale or a listing worth a second look, and Reddit keeps a thumbnail forever),
  one product per brand, the products stocked by the most stores anywhere first. The card names only the
  cheapest store, never the dearest one (r/AusSkincare forbids negative mentions of businesses by name, and it
  is fairer anyway).
* **Text only**: no product photos (the stores' own, not ours to put on a card) and no brand packaging.
  `npx tsx scripts/og/guide-cards.mts <dir> [slug…]` draws them to PNGs for a look before a post goes out.

## 2026-10-30: Answering the r/AusSkincare thread (delivery, basket, big retailers, honest blog dates)

The launch post drew four fair points: check YesStyle and Stylevana, does "cheapest" include delivery, can it
compare a whole basket, and are 17 posts dated the same day reviewed for accuracy. The owner asked for all of
them to be addressed.

* **YesStyle and Stylevana always show**, in their own labelled group under the eBay/Amazon rows ("Big K-beauty
  retailers that deliver to Australia"), as search buttons: we can't read their prices (no feed), so they are never
  ranked, never a store and never "the cheapest". Until their programs accept us they are plain unpaid links
  (`Partner.always`); once `AFF_*` is set they say "Paid link". Other partners still appear only once paid.
* **Delivery is each store's own quote** (`scripts/shipping.ts`, `shipping.yml`, Sundays 02:37 UTC): its Shopify
  cart's shipping rates for a small order to one city per region (EU stores: their own country, from the domain),
  then bigger baskets until delivery turns free (the next cheapest item takes over when one runs out of stock),
  halving the gap. Eight runners, one store at a time each, since Shopify rate-limits carts by address; a 429 is
  waited out twice, then the store is left for the week. Rates that name a date or promotion are ignored. We store what we SAW: the fee, the smallest
  basket that went free and the largest still charged (`data/public/shipping.json`); between the two we say "or
  free", never a guessed threshold. A failed store keeps a quote under five weeks old. Nothing is bought; carts are
  abandoned; 403/429/captcha stops that store. The commit has no `[deploy]`: it rides the daily release. The ops
  monitor warns when quotes are over nine days old or cover under 30% of stores.
* **Item price stays the sort order.** Delivery is a line under each store, a "with delivery for one item, X works
  out cheapest" note on the product hero when it changes the answer, and the basket's totals. "Cheapest store"
  became "Lowest item price" so the badge says what it measures.
* **The basket** (`/basket`, `lib/basket.ts`) runs in the browser over `/search-index.json` and one static
  `/basket-data/<region>` per release (force-static, offers in index row order), so it costs no function. The
  basket lives in localStorage only. Stores with the whole basket and a known total come first; items no store in
  the region stocks are left out and said so.
* **Honest blog dates.** The owner asked for random past dates on the posts; we did not backdate (a reader had
  already noticed the dates, and a fake publish date is the kind of thing that ends trust in a price site and
  that Google treats as a quality problem). Instead `Post.date` is the real release date and a future date holds a
  post back (`LIVE_POSTS`, `isLive`): eight posts stay out from 30 Oct, the other nine come out twice a week from
  3 Nov to 1 Dec. `updated` shows when the text is revised. `tests/blog.test.ts` fails on a date before launch or
  a live post linking one not yet out.
* **Sources and an accuracy pass.** Advice posts cite where their facts come from (AAD, a dermatologist's
  summaries, peer-reviewed reviews, MFDS rules via ChemLinked, the CTPA); claims the sources don't support were
  softened (heartleaf "oil-balancing" is marketing; snail evidence is early; PA came from Japan). Each post ends
  with "How this post was made" and a correction address. The fake-K-beauty post now says eBay and Amazon rows
  exist, rather than claiming we list no marketplaces.
* **Disclosure in plain words.** `/disclosure` is "How we make money": which rows can pay, that no store in the
  comparison pays us today (computed from `STORES`), and what commission never does. Product pages and /about say
  how fresh prices are and where to report a wrong one.

## 2026-10-30: reviews move from Neon to a private GitHub repo

**Owner:** "for the reviews we want to remove the dependency on neon … just store it in the github securely."

* **Where:** one file, `reviews.json`, in the private repo `Specifxx/scentcompare-reviews` (`REVIEWS_REPO` overrides).
  `POST /api/reviews` reads it through the GitHub contents API, applies the same limits and word rules, appends the
  review and writes it back with the blob sha; a write race (409/422) re-reads and retries up to four times. The
  moderation route flips a review's status the same way. Commit messages carry only the id and status.
* **Why a private repo, not this one or a data branch:** ScentCompare is public, so a branch here would publish held spam
  and the hashed IPs before anyone moderated them; that was the reason GitHub was ruled out in "ratings and reviews".
  A private repo removes that objection and the database with it. Encrypting rows into the public repo was the other
  option: more code, and a leaked key would expose every past review.
* **The token** (`REVIEWS_GITHUB_TOKEN`) is a fine-grained token with Contents read/write on that one repo only, set in
  Vercel (the form) and as a GitHub secret (the import's export and the ops monitor). It is read only by
  `lib/reviews-store.ts`; `lib/ratings.ts` only asks whether it exists at build to show the form. The ops monitor
  reads the store once per run and warns 14 days before the token expires (GitHub's expiry header).
* **One file, not a file per review:** every check (one rating per product per visitor, 8 a day each, 400 a day in
  all, copied text) needs the whole list, and one file is one read. At ~400 bytes a review it stays under 1 MB until
  ~2,500 reviews; past that the store reads the blob API (up to 100 MB). Revisit at ~20,000 reviews.
* **Migration:** none needed. `data/public/reviews.json` never existed on `main`, so `REVIEWS_DATABASE_URL` was never
  set and no Neon review was ever exported; the Neon driver and `REVIEWS_DATABASE_URL`/`DATABASE_URL` are gone.

## 2026-10-30: reviews live on the public repo's reviews branch

**Owner:** "just make the reviews in the public repo. Reviews should be public and if they aren't intended to be
public then they don't have to leave a review." This replaces the private repo from the entry above, which was never
set up.

* **Where:** `reviews.json` on the `reviews` branch of `Specifxx/scentcompare` (`REVIEWS_REPO`/`REVIEWS_BRANCH`
  override). A branch, not `main`: each review is a commit, and on `main` it would race the daily import's push and
  fill the history. `vercel.json` never deploys the branch, CI runs only on `main` and pull requests, and a review
  commit's subject never carries `[deploy]`.
* **Nothing about a reviewer is stored**, because every line is public, held and hidden reviews included: no IP,
  no hashed IP, no email. That loses two checks that needed a stored visitor key: "one rating per product per
  visitor, ever" and "8 a day per visitor". Both now live in the function's memory (`visitorLimit`), which a cold
  start forgets. What still stands: same-site POSTs, the honeypot, the minimum fill time, Turnstile once its keys
  are set, the 400-a-day site-wide cap, copied-text detection and the word rules that hold a review for
  `/admin/reviews`. If a flood gets through, switch on Turnstile first.
* **The trade-off accepted:** a held spam review is visible on the branch until it is hidden (and stays in git history
  after), but never on the site: the export publishes only `published` reviews.
* **Tokens:** Vercel holds `REVIEWS_GITHUB_TOKEN`, a fine-grained token with Contents read/write on this repo (it
  cannot be narrowed to one branch). The import and the ops monitor read the branch with their own `github.token`, so
  no GitHub secret is needed. GitHub emails the owner before the Vercel token expires.

## A contact page — 2026-10-30

The owner: "make sure that contact information is really clear on all of our websites so that any feedback feeds
into the respective emails". The footer already showed compareempire@gmail.com (`SITE.email`); there was no page to
link. `/contact` (static, in the sitemap) gives the address with subject-filled mailto links (wrong price or product,
stores, missing products, review removals, press), and the footer links it. Still no message form, and ratings still
email nobody.

## eBay keyset live: home page, popular and new first — 2026-10-30

The owner's new eBay keyset (5,000 Browse calls a day) is split 2,500 to K Young and 2,500 to CamCompare, with
front-page, popular and recent products first. `planEbay` (`src/lib/ebay.ts`) ranks each (product, region) pair:
tier 0 is what the home page shows in that region (popular, savings and new arrivals, 8 each), refreshed daily;
tier 1 is the top 300 of /popular per region and anything first seen in the last 30 days (not the launch-day
catalogue, which was all first seen on one day), every three days; tier 2 is the rest, weekly. Due pairs go first by
tier; budget left over goes to pairs not yet due, oldest check first, so no call of the day is wasted.

The 2,500 is per eBay quota day (midnight Pacific, `ebayQuotaDay`), recorded in `meta.ebay.qday`/`qcalls`, so a
manual run on the same day spends only what is left. `import.yml` takes `stores: false` for an eBay-only run on the
committed products (minutes, not hours), used to put eBay rows up right after the keys are set. The app's one
Marketplace Account Deletion endpoint is K Young's `/api/ebay/marketplace-deletion`.

## 2026-10-31: wrong-price reports and store suggestions go to a private GitHub repo

**Owner:** "for all of these websites … we must have the ability to report any prices that are wrong, for users to
suggest a store … it's just stored within the GitHub … a daily job that checks for that."

* Every Compare Empire site now has the same two forms: **Report a wrong price** (a quiet link under the price table
  that opens in place, never a pop-up) and **Suggest a store**. Both POST to `/api/report`
  (`src/lib/reports-github.ts`, `src/components/ReportForms.tsx`: the same two files in every site repo).
* They are filed in ONE **private** repository, `Specifxx/compare-reports`: one new JSON file per report at
  `inbox/<site>/<day>/…json`, created through GitHub's contents API with `REPORTS_GITHUB_TOKEN` (a fine-grained token
  with Contents read/write on that repo only, Vercel only). Private because the site repos are public and a note is a
  stranger's free text; the K Young reviews branch is public because reviews are meant to be read.
* Nothing about the visitor is stored: no email field, no IP, no hash of one (the per-visitor limit, 6 an hour, lives
  in the function's memory), and email addresses, IP addresses and phone-like numbers in a note are blanked before
  the write. A honeypot field swallows bots.
* Each write creates a new file (no read, no sha), so reports never race, and the commit subject never carries
  `[deploy]`/`[preview]`. The route is POST only: no page view or crawler runs it, so it costs nothing at rest.
* A daily job in that repo (`triage.yml`) keeps one issue per site listing what is still open, flags repeat
  reports of the same product and store, and warns before the token expires. A handled report is moved to
  `done/<site>/`. Until the token is set the route answers 503 and the form says to email the site's address.

## Visitor reports live on each site's own `reports` branch, not a private repo — 2026-10-31

**Owner:** "we don't need a private repo for this … just build it into each site … inside the public GitHub, it's
fine. As long as it's not reflected on the front end." This replaces the private `Specifxx/compare-reports` repo
of the entry before it; everything else in that entry (the forms, no email/IP, redaction, new file per report,
POST only, 503 until the token is set) still holds.

* Each site writes its reports to **its own repo**, on an orphan branch named `reports` (`SITE_REPOS` in
  `src/lib/reports-github.ts`): `inbox/<site>/<day>/…json`, moved to `done/<site>/…` once handled. The branch is
  never merged into `main` and never deploys: `git.deploymentEnabled.reports = false` in `main`'s `vercel.json`
  (pinned by `tests/reports-github.test.ts`) and the branch's own `vercel.json` turns deploys off as well.
* Nothing on any site reads the branch, so no report ever shows on a page. The branch is public with the source,
  which is why nothing about the visitor is stored and notes are redacted before the write.
* One token, `REPORTS_GITHUB_TOKEN` (fine-grained, Contents read/write on the twelve site repos only), set in each
  Vercel project for Production.
* The daily triage moved to RiftCompare (`Specifxx/TCGEmpire`): `.github/workflows/reports-triage.yml` reads all
  twelve `reports` branches through the API and keeps one issue per site there, plus a once-a-day "Reports digest"
  comment. Those issues are public, so they link to each report's file and never quote a note. It fails (and
  GitHub emails the owner) when a site has no `reports` branch, or the token stops working or expires within 14
  days (checked only when the token is also a TCGEmpire Actions secret). The ops monitor's job list watches it.

## eBay: local sellers, delivered prices (2026-10-31)

A WargameCompare visitor's feedback (the owner passed it on for every sister site): eBay rows from overseas sellers
carried postage that made "a lot of wasted clicks". The pass keeps sellers in the region's own
country (`localSeller`: the region's own country, any EU country for the EU) and sends the buyer's country and a central postcode as `contextualLocation`, so eBay quotes real postage.
`ebayPick` keeps only a listing whose postage eBay states and stores the DELIVERED price (`p` = item + postage, `sh` the
postage); the price table says "incl. postage". Sellers in Korea, the products' home country and often the cheapest genuine source, stay
for every region (owner, the same day), priced with their postage like any other row; so the search asks only for
`deliveryCountry` and `localSeller` does the rest. Rows stored before this have no `sh` and are hidden (`getEbay`), and
the next eBay pass searches them first. Same change as FigureCompare.

## No toners and pads on the homepage (2026-11-01)

The owner: "get rid of toners and pads from the homepage … we don't want to scare away male users." The homepage's
"Shop by step" tiles are now their own list (`HOME_STEPS`, `src/app/page.tsx`) instead of every category: the basics
anyone uses lead (cleansers, moisturisers, sunscreen, serums, body & hair), and "More K-beauty" (sets, tools, gifts,
257 products) takes the toner tile's place so the grid stays two full rows of five. The `/toners` hub, its nav entry,
guides and search stay: toners are still there for anyone who looks, just not the homepage's face. The category is
now called "Toners" (not "Toners & pads"; the hub still describes pads), and the side panel and phone menu list steps
basics-first (`STEP_MENU_ORDER`, `src/site.ts`) with toners mid-list and makeup and lip care last; `CATEGORIES` keeps
routine order for everything else. Popular,
deals and new arrivals stay data-driven. The rest of the homepage copy was checked and is already gender-neutral.
`tests/site.test.ts` pins it.

## A professional Holiday Edit: 1 November to Boxing Day (2026-11-01)

Owner, 2026-11-01: every Compare site gets a Christmas theme after the Halloween one, each its own take. Owner, 2026-11-01: "less gamified, professional Christmas". So none of the sister sites' Santa hats, lights, trees or candy canes (`tests/season.test.ts` pins their absence): a gold-and-rose hairline under the header, a warmer hero wash, sparse rose and gold snow, three slowly turning gold flakes beside the hero art, and a "The Holiday Edit" pill in Fraunces italic to the gift-set post (from its 6 November release) or deals. The same day the owner approved the rest but asked for K Young "a little more festive": a Christmas tree, two stockings on gold threads and a candy cane by the hero art, drawn flat in the site's own pastels (`public/xmas/ky-*.svg`), never the sister sites' cartoon art or a Santa hat.

The season window is fixed in `src/lib/season.ts`: 1 November to 26 December, every year, by the visitor's own
date, stamped on `<html data-season>` by an inline boot script before first paint. `?season=christmas` previews it out
of season and `?season=off` hides it in season. Every decoration is CSS-gated on that attribute, `aria-hidden`,
`pointer-events: none`, painted under the content (never over a price or a button), animated with `transform`
only, and stopped under `prefers-reduced-motion`. The page's content and links stay in the server HTML; the season
adds no request, no script beyond the boot line and no database or data read. The rules are the `ky-holiday`, `ky-snow` and `ky-flake` blocks at the end of `globals.css`, not the sister sites' shared `xmas-common` block. To end it early, move the `to` date; after
Boxing Day it switches itself off.

## 2026-11-01: A beta community forum, no accounts, posts in this repo

The owner asked for "user forums ... you don't need to be able to sign in ...
put your name down ... it'll save your name ... all of this is public data ...
keep it within each website's repository", on every site, to give the sites a
reason to come back that search rankings alone don't. `/forum` (docs/forum.md):

- **Storage:** `forum.json` on this repo's public orphan branch `forum`
  (never deployed: its own vercel.json, plus `deploymentEnabled.forum: false`
  here). Written only by `POST /api/forum` with the visitor-reports token;
  a write reads the file's sha and retries when two posts race.
- **Cost:** pages read the file from raw.githubusercontent.com inside their
  normal cache life, never per visit; the browser fetches the newest copy from
  GitHub directly, so a new post shows in minutes with no deploy, no function
  and no database. Rebuilding pages for posts would have meant a build per post.
- **Spam:** honeypot, a 2.5 s minimum on the form, per-visitor limits (4 per
  10 min, 20 a day, 4 threads a day) and a per-instance cap, all in memory; no
  IP, email or hash is stored, and emails/IPs/phone numbers in posts are
  blanked. Links to other sites and slurs or strong profanity are HELD (filed
  under `held/` and flagged in the daily reports triage), never published.
- **Not dead when empty:** the site's topics with a line and a few prompts;
  never an invented post.
- **SEO:** threads are in the server HTML; a thread is noindex until it has a
  reply, the forum page until any thread has one; indexed threads carry
  DiscussionForumPosting JSON-LD.
- **Moderation:** the owner asks Claude; a post is removed by an edit to
  `forum.json` (`removeFromForum` in `src/lib/forum/core.ts`).

## 2026-11-01: the brand is ScentCompare, one word, like the domain

Owner, 2026-11-01: "make the name K Young officially ScentCompare … it needs to be consistent with the domain name."
Every place the site names itself now says **ScentCompare**: `SITE.name` (titles, `og:site_name`, JSON-LD), the header
logo and its label, the footer, the share image and the guide share cards, the blog and advice posts (queued ones
included), the forms and their errors, the review default name ("ScentCompare shopper", applied when ratings are exported,
so already published reviews pick it up at the next import), and the docs. The tagline stays **"Stay young."**: the
pair now reads "ScentCompare, stay young", which keeps the original rhyme with the one-word name. The logo mark (a "K") is
unchanged. Earlier entries keep "K Young" where they record what was said at the time. The forum still reserves
"k young" as a name, so nobody can post as the old brand.

## 2026-11-01: eBay and Amazon rows look like store rows; eBay calls aim for coverage

The owner, looking at the quick view: "the ebay and amazon links should blend
in and look exactly the same as the other price rows", "estimate the price of
the ebay listing", and "rotate the ebay API to aim for coverage across products
so some products only get ebay prices refreshed every week". Later the same
day, for every site: "prioritise the US".

- **Rows:** eBay and Amazon keep the top two places (2026-10-30) but are drawn
  by the same `Row` as a store: white card, the pink Shop button, "Paid link"
  in the line under the name. The blue and yellow brand buttons are gone
  (`btn-ebay`/`btn-amazon` deleted; `tests/ebay-history.test.ts` pins it).
  They are still never counted as a store, never "Lowest item price".
- **eBay's price:** where the last search found a listing, the row shows its
  delivered price as "from US$x" ("New, incl. postage"):
  listings sell and change between searches, so it is a "from", not a quote.
  No listing found means a search link with no price; we never invent one (no
  conversion from another region, no guess from the store median).
- **Why there were none on 1 November:** the 31 October run used the code from
  before the local-sellers-and-postage rule, so all 1,646 rows had no postage
  and `ebayRowShown` hid every one. The import already re-searches those first.
- **Rotation (`planEbay`):** about 31,700 (product, region) pairs, 2,500 calls a
  day. A pair with a listing is searched again after 1/3/7 days (home page /
  popular or new / the rest: the weekly refresh); a pair whose search found
  nothing after 2/7/21 days (`EBAY_EMPTY_RECHECK_DAYS`), because a barcode with
  no local listing seldom gains one within the week, and those calls are better
  spent on products never searched. Among due pairs of a tier, never-searched
  go first, then the US. A full first pass takes about twelve days.

## 2026-11-02 — Black Friday page

`/black-friday` shows today's deals per region (`dealsIn`, the same tiles as `/deals`) under a Black Friday heading, at
one URL kept every year so links and rankings carry over. It has to be indexed weeks before the day (27 November 2026),
so it ships now; the footer and sitemap link it all year. Prerendered at the daily build like every page. Never a "was"
price of our own, a countdown, "ends soon" or an invented sale. Dates are pure (`src/lib/black-friday.ts`, tested). Part
of the passive-growth plan (owner, 2026-11-02: no daily Reddit posts).

## 2026-11-02 — Free link badges

`/widgets` gives blogs, routine guides and stores plain-HTML link badges (a product, a category, "our prices are
compared here") that the daily outreach offers instead of asking for a link (passive-growth plan, owner 2026-11-02).
No live price iframe like the card sites': that needs a function or a script, and this site is fully static. Each badge
is one `<a>` with inline CSS (`src/lib/link-badges.ts`, tested), so the link sits on the other site's page.

## 2026-11-02 — Self-updating price report

`/price-report` is one page, kept at one URL, prerendered at each daily build from that day's prices: per region, how
many stores and products are on sale, the typical gap between the cheapest and dearest store for the same barcode and
how often it is 10% or more, and the median price of a product per category. It is the citable asset the daily
outreach offers beauty writers (passive-growth plan, owner 2026-11-02), with a quote line. Pure numbers in
`src/lib/price-report.ts` (tested).
## 2026-11-02 — The monitor reports to Empire HQ; only red mails

The owner asked for one Monday email instead of a mail per site (the control tower, approved 2026-11-02). The ops
monitor now writes every result to `ops-status.json`, and its workflow force-pushes it as `status.json`, one orphan
commit, to this repo's public `ops-status` branch (never deployed, `vercel.json`). RiftCompare's ops monitor reads it
every three hours for Empire HQ (riftcompare.com/admin/hq) and the one Monday report, and mails the owner itself if
the file goes quiet for a day (a stopped monitor cannot mail). Only a FAILED check fails the run, which is GitHub's
email to the owner; warnings wait for HQ and Monday. The file carries status and the monitor's own sentences only,
the same as the public Actions log.

## 2026-11-02 — Seasonal sale pages

`/boxing-day`, `/january-sales`, `/lunar-new-year` and `/valentines-day` (owner-approved growth plan, 2026-11-02):
one URL each, kept every year like `/black-friday`, built weeks ahead so they are indexed before the day, with
the Black Friday page's rows (`dealsIn` per region, every region in the HTML, CSS showing the visitor's) from one
component, `src/components/SaleSeasonPage.tsx`, prerendered at the daily build. The intro names every region we
cover, never one country. Dates, the year a page is about (it rolls over a week after the event) and the intro are
pure in `src/lib/sale-seasons.ts` (`tests/sale-seasons.test.ts`); Lunar New Year is a published-date table to 2040
(6 February 2027). Footer and sitemap. Never a "was" price, a countdown or an invented sale.

## 2026-11-02 — Share buttons and shared baskets

The owner wants word of mouth to be a big growth driver on every site (RiftCompare's DECISIONS has the twelve-site
entry). Client-side only, no new function:

- **Share button** on product pages and in the quick view: the phone's share sheet, else link and message copied. No
  pop-up, no reward. The message (the real gap between the cheapest and dearest orderable store in each region,
  `lib/share-texts.ts`) is written at build into the page and the quick view's static JSON; the button picks the
  visitor's region from `data-region`. No per-product share image (thousands at build).
- **Shared baskets**: `/basket?b=<slug>,<slug>…` carries the basket in the link (slugs are kept forever). It opens as
  "A shared basket", read-only, beside "Save it as my basket"; the visitor's own basket is never overwritten without
  that tap. Each item now shows its cheapest in-stock store in the region (`cheapestOf`). A shared basket adds a
  `noindex` robots meta (the page itself stays indexable; canonical `/basket`).
- **Counting**: every shared link carries `utm_source=share&utm_medium=<product|basket>`; the button sends a Vercel
  `share` event, `ShareArrival` one `share_visit` per tab, and RiftCompare's weekly growth report counts both.
  robots.txt allows `/*utm_source=share` because X's and Reddit's preview fetchers obey it.

## 2026-11-02 — Amazon Associates: following the Operating Agreement's Dos and Don'ts

The owner sent Amazon's own "Operating Agreement: Top Dos and Don'ts" page (2026-11-02: "make sure you
are following these instructions for all amazon affiliates"), and every site was audited against it.
The rules we keep, on every Compare Empire site:

- **Disclosure beside every Amazon link** ("Ad" / "Paid link"), and Amazon's statement "As an Amazon
  Associate I (we) earn from qualifying purchases." in the footer of every page.
- **Amazon's trademark notice** in the footer of every page: "Amazon and the Amazon logo are trademarks
  of Amazon.com, Inc. or its affiliates." No Amazon logo, screenshot, review or Amazon's own colours
  (its orange): the page "Don't use style or color of Amazon site which may cause confusion".
- **Links lead to a specific product** (an ASIN, or a search for that exact product's name), never a
  category or generic search: "All the links or buttons on your site should take customers to specific
  products on Amazon."
- **No Amazon link in a pop-up or layer**: the quick views show none; product pages carry the row.
- **Never Amazon prices in price tracking or alerts** ("Don't track prices or set price alerts"), and no
  Amazon link or trademark in any email, SMS or printed material.
- Every link tagged, rel="sponsored nofollow"; no incentive (cashback, discount) for buying through it.
- Here: the footer gained the statement and trademark line; the quick view rows (/q) have no Amazon row.

## 2026-11-02 — The region chooser in the home hero, with drawn flags

Owner: "the region switcher must be more prevalent … on the main home page hero etc … and have the flags as
well". The home hero has a "Prices for" row of every active region as a flag chip, above the search
(`RegionChips` in `RegionPicker.tsx`, the same `setRegion` as the header), replacing the small select in the
stats row. The header menu shows the region's flag and code with the native select laid invisibly over them;
the in-page region tabs, the phone menu and /stores carry flags too.

- **Flags are inline SVG (`src/components/Flag.tsx`), never emoji and never image files.** Windows draws a
  flag emoji as two letters; image files would be new requests and hosting. Codes, not names, in the hero:
  six names do not fit the hero column; the name is the title and the screen-reader text.

## 2026-11-02 — At most one production build every 12 hours, and no branch but production deploys

**Why.** The owner capped Vercel spend at $5–6 a day across every site. 1 November cost $11.82 (normally
$2–4), and Build CPU was the largest line ($4.26), followed by CDN requests and ISR writes, which every
build multiplies (a deploy empties the page cache, so the next crawl re-renders and re-writes every page).
The `[deploy]` gate itself held; its premise did not: sessions landed 7–14 `[deploy]` commits a day per site
(manual "release now" runs and `[deploy]` in merge subjects), RiftCompare, OP, MTG and DexCompare alike.
Compare Empire's site built on every push to its production branch (84 commits that day) and CamCompare on
every three-hourly price commit, because neither had the gate.

**What.**
- `scripts/vercel-ignore-build.sh` skips a production `[deploy]` commit when the last production
  deployment (`VERCEL_GIT_PREVIOUS_SHA`, set by Vercel in that step) is under 12 hours old; the commit
  rides the next release. `[urgent]` in the SUBJECT overrides it, and only when the owner says a release
  cannot wait. An unset or unreadable last deployment builds (fail open). `tests/deploy-gap.test.ts` pins it,
  and the file is the same in every Compare Empire repo.
- `vercel.json` `git.deploymentEnabled` starts with `"**": false` and enables only the production branch
  (Vercel: when a branch matches several rules, any `true` wins). No preview is built for any branch or pull
  request, `[preview]` included; the older per-branch `false` entries stay for orphan commits' own copies.
- So "push to prod" means land on the production branch; the release reaches visitors within a day.

## 2026-11-02 — products.json is written compact

**Why.** The ops monitor warned that `data/public/products.json` was 15.5 MB (10,969 products, 91,034 offers).
Three quarters of it was the offers, and most of each offer repeated what the store list already knows: the
store's own `https://<base>/products/` prefix, the `"s"/"p"/"st"/"u"` keys and `"in"`. Every image repeated
`https://cdn.shopify.com/s/files/`. Raising `minStoresPerRegion` would have cut real products the owner wants.

**What.**
- `src/lib/products-file.ts` is the only code that knows the file's shape. Version 2 (`"v": 2`) keeps each
  product an object but stores an offer as `[store, cents, url]` (`[…, 0]` when out of stock), the URL as the part
  after `<store base>/products/`, and the image as the part after the Shopify CDN prefix. Lossless: the real file
  packs and unpacks to the same `Product[]` (checked on the 2026-11-02 file), and a URL that does not start with
  its store's base is kept whole.
- `scripts/import.ts` writes it with `packProducts`; `src/lib/data.ts` and the import read it with
  `unpackProducts`, which still reads the old shape (no `v`), so the next import converts the committed file
  itself; nobody edits `data/` by hand. The test fixture stays in the old shape and so covers that path.
- The same data is 10.2 MB (−34%), under the monitor's 12 MB line with room for more stores. If it grows past it
  again, the next steps are splitting the file per region or dropping out-of-stock offers older than a week,
  before any store-count rule.

## 2026-11-03: The sitemap starts with widely stocked products

**Why.** The owner asked to drop products nobody wants and focus on what drives demand. ScentCompare has been in
Search Console for three days (1 click, 186 impressions, 2 product pages seen), so there is no demand data yet,
and the 10,996 products cost little: the project's Vercel bill was A$2.95 in the week to 2 November, and pages are
static files. What does hurt a new domain is a large sitemap of thin pages (the family's lesson, `index-tiers.ts`):
Google crawls a little of it at random.

**What.** The sitemap lists products stocked widely, `inSitemap` in `src/lib/index-tiers.ts`: 3+ stores in one
region, or 2+ in two regions (6,459 of 10,996 on 2026-11-03). Stores stock what sells, so that is the demand proxy
until Search Console has some. The other 4,537 (two stores, one region) keep their pages, stay indexable and stay
linked from their category and brand pages; nothing is deleted, nothing is noindexed that wasn't. The same tiered
start as Compare Empire's `SITEMAP_TIER` (2026-10-25). Widen it to every indexable product once Search Console
shows most of this tier indexed; judge with real clicks around 1 December.

## 2026-11-03 — The quick view shows the product's own link

**Why.** Owner: "quickview popup should have a link change as well for all sites, instead of using the same link". The
pop-up kept the list page's URL, so a copied or bookmarked link lost the product, and Back left the page instead of
closing the pop-up.

**What.** Opening a quick view pushes the product page's own existing URL (/product/<slug>) with `history.pushState`
(`src/lib/quick-view-url.ts`, the same file on every site). Back closes it and restores the list's URL, Forward reopens it,
closing it (×, Escape, the backdrop) steps back, so the history never fills with pop-ups. "See price history and details"
only hides the pop-up and navigates to the URL already shown, which Next turns into a replace: Back from the product page
goes to the list. The entry copies Next's own history state (`__NA` and the router tree), so the app router passes the
push through and the page under the pop-up never re-renders.

**SEO.** No new URL exists: the link is the canonical product page, which a reload, a share or a crawler gets in full
server HTML. Never a `?view=` or `#` variant (duplicate URLs, extra CDN copies). Pinned by `tests/quick-view-url.test.ts`.

## 2026-11-03 SEO audit: sitemap index, site schema, breadcrumbs, llms.txt

Bill's network SEO audit found no JSON-LD on the homepage, a 10,405-URL single sitemap and a 66-character title.
`/sitemap.xml` is now a static index of `/sitemaps/pages.xml` and `/sitemaps/products-N.xml` (5,000 products each, widely
stocked first, `src/lib/sitemap.ts`). The homepage carries Organization + WebSite + a printed FAQ with FAQPage, and links
every price guide. Product, brand, step hub, guide and blog pages show a breadcrumb trail with a matching BreadcrumbList
(`<Crumbs>`, `src/lib/seo.tsx`). Product/AggregateOffer already existed on product pages. hreflang is deliberately absent:
every page is ONE URL for all regions (CSS shows the visitor's), so there are no alternates to declare. `/llms.txt` is a
static route. Title: "Korean Skincare Price Comparison: K-Beauty Stores | ScentCompare" (60). `tests/seo.test.ts` pins it.

## Rate ScentCompare and "What people say", run by the shared review service (2026-11-03)

The owner wanted RiftCompare's rating pop-up on every site, each site's reviews public, and every written review approved in
RiftCompare's admin; star ratings count at once. These are ratings of ScentCompare itself, separate from the product reviews on the
`reviews` branch. ScentCompare stores nothing and gains no function: the corner card (`components/site-reviews/RateCard.tsx`, in the
root layout) posts cross-origin to `https://riftcompare.com/api/site-reviews`, and the homepage's "What people say" reads the
score and approved reviews from `https://riftcompare.com/api/site-reviews/scentcompare` in the browser (public JSON, CDN six hours).
Nothing on the page names a sister site. The card is a small corner card, never on arrival: after 4 pages and 3 minutes or on
return from a store tab, at most three times 14 days apart, always closable; "Rate ScentCompare" in the footer opens it. While no
ad script is on the page it says "We don't run banner ads, so if this helped, please leave us a review." No email asked for,
never review markup.

## 2026-11-03: A Creators page and a homepage bubble, like RiftCompare's

Owner: "having the creators page for all of these sites as well is really, really good. Like just a bubble and then a
really nice formatted creators page, just like how RiftCompare does it", and ScentCompare "should definitely get a creators
page despite no branding": word of mouth from creators and visitors is its only growth channel.

`/creators` is RiftCompare's page in ScentCompare's look, without the parts that need a database: the list is the static
array in `src/lib/creators.ts` (empty until the first creator agrees; the grid shows "Your channel here" spots, never an
invented creator), applying is a pre-filled email to `SITE.email`, and there are no creator codes. "Buy them a coffee" is
the creator's own Ko-fi, Patreon or tip page: the site never handles the money. No emoji or brand packaging (the design
rules): the marks are a sparkle and a coffee cup, drawn inline. `CreatorsCornerBadge` is the bubble in the homepage hero
(top-right from sm, a pill above the holiday line on a phone); the side panel's "More", the footer and the sitemap link
the page. Prerendered like every page. Still no sister-site link anywhere, and not called "partners": that word means the
affiliate links.

## 2026-11-04: 159 stores (probe round 5, the big-store gap research)

Owner: "ensure all big stores are captured with no gaps … I don't have domain knowledge outside of Australia". A
research pass per region (trade press, Trustpilot counts, r/AsianBeauty and the country "where to buy" guides) named
142 shops not on the list; the probe (`probe/summary.md`) found 48 readable Shopify shops, and 21 passed the round-4
rule (region currency, 50+ K-beauty products, 880 barcodes readable in the sample or as EAN-13 SKUs): Canada 3
(Mikaela Beauty, VGLE Beauty, Pharmatoul's esmea.ca), New Zealand 3 (Lady Bonita, 7HADA, P.boo), Australia 2 (AU
Beauty Bazaar, SUL Skin), Europe 9 (Bloom & Shine, Joo Beauty, Planet Skin, My-Kare, Keeo Beauty, Minki Beauty,
Skincation, K-Beauty Studio, Ciamane), UK 4 (Moida, Refresh Skincare, Atelier De Glow, Likeskin). Left out as the
same stock: pharmatoul.com (esmea.ca), koreanskincare.com (korean-skincare.nl, already listed), koreanbeauty.es and
koreanbeauty.nl (one shop, charges SEK). Left out for currency or share: Corée Beauty (CHF), KoreaBe (KRW), Life
Pharmacy and Health New Zealand (general pharmacies, under 50 K-beauty products), Peach & Lily and Style Story (own
brands only in the feed), Olive Kollection, Rose Rose Shop and Mochimochi (no barcode readable).

**The big names the research found cannot be read** and stay off the list until a reader or a feed exists:
Ulta, Sephora (US/CA/UK/AU/NZ), Olive Young US, Beauty Bay, Boots, Superdrug, Space NK, Skinsider, Shoppers Drug
Mart, Well.ca, Adore Beauty, Chemist Warehouse, Priceline, MECCA, Farmers, Douglas, dm, Flaconi, Notino,
Little Wonderland, MiiN Cosmetics, Ksisters: custom platforms, no Shopify or WooCommerce feed, most behind bot
protection (403). The ships-from-Korea sellers (Jolse, StyleKorean, Korea Depart, Beauty Box Korea, BeautyNetKorea,
TesterKorea) have no feed either and would belong to no region.

## 2026-11-04 — List your store: stores come to us

The owner stopped cold email outreach ("not really doing anything") and set the aim: be popular enough that stores
ask us, and encourage the ones that do. Every Compare Empire site now has `/list-your-store` (shared
`ListYourStore.tsx` + the `ListStore` form in `ReportForms.tsx`), linked from the footer, `/contact` and the stores
page: what a store gets (free, no contract, never pays to rank), what we need (a readable shop, own currency,
established), and what happens next (checked within a few days, reply through the store's own contact details).
The request is filed as a `suggest-store` report with `issue: "owner"`; RiftCompare's daily reports triage puts
those first and asks for a reply within two days. No email is asked for (the reports branch is public); no pop-up,
no cold email. RiftCompare and OP Compare keep their `/stores/suggest` page (now the owner pitch) and redirect
`/list-your-store` to it.

## 2026-11-05: ScentCompare, a fragrance site on KaeYoung's engine, for everyone

The owner: "make a scentcompare.app website … use KaeYoung's engine and make the theme similar but also you will
have a male cologne and unisex section so it's not mainly targeting women but all genders. We want to use all
affiliates that KaeYoung is using plus any other opportunities in this space … we only use 2500 eBay API calls a
day and prioritise the popular items and price rows should follow the same strategy as KaeYoung."

- **A copy, not a sister.** The repo is a copy of KaeYoung's engine at 2026-11-05 with the game-specific parts
  rewritten; nothing is synced back. A fix found here that KaeYoung needs is ported by hand, and the other way.
- **Any valid barcode.** Perfume is bottled in France, Spain, Italy, the UAE and the US, so a listing matches on
  any EAN-13 (or UPC-A padded to 13) with a correct check digit outside the internal, book and coupon ranges
  (`src/lib/ean.ts` `isProductEan`), never the Korean 880 rule. Still never a title: a 100 ml and a 50 ml, a
  tester and a boxed bottle, an EDT and an EDP all share a name.
- **Testers, unboxed, decants, samples and dupes are refused** (`src/lib/title.ts`): they are different products
  at different prices, and a tester under a boxed bottle's barcode would be a false "cheapest". House gift sets
  are kept (the house's own barcode); store-made bundles are not.
- **Sections, not steps:** women's perfume, men's cologne, unisex (including most niche houses), gift sets,
  travel and minis (15 ml and under), body mists and more. The homepage leads with women's, men's and unisex in
  that order, so nobody is a footnote. The title decides the section (for women / pour homme / unisex), then a
  list of houses that sell only unisex scents, then the store's own kind.
- **Affiliates:** everything KaeYoung earns from (eBay Partner Network, Amazon in five countries, YesStyle,
  LOOKFANTASTIC, Cult Beauty) except Stylevana and Olive Young (no fragrance range), plus the fragrance
  programs: FragranceX and FragranceNet (shown always: a search link earns nothing until the program accepts us,
  and both stock almost everything), Perfumania, Sephora (US/CA and AU/NZ), Notino (UK and EU), Scent Store,
  Parfumdreams, Sobelia and Adore Beauty. Each row appears only once its `AFF_*` template is set.
- **eBay:** its own keyset (the owner is creating it), 2,500 calls a day, the engine's popularity tiers
  (products visitors open and the most-stocked first), local sellers only, never CN/HK (where counterfeit
  perfume comes from). Price rows are KaeYoung's: eBay, then Amazon, then the partner rows, then the stores
  sorted by price; none of the paid rows is ever "the cheapest".
- **The theme is KaeYoung's** (blush, rose, pastels, Fraunces and Inter) at the owner's request; the mark is a
  perfume flacon instead of the K.

## 2026-11-05: Two popular products in the hero, and on the link thumbnail

Ported from KaeYoung the same day (the owner asked for both sites): the hero's right column is two product cards
(`HeroPicks.tsx`, `src/lib/hero-picks.ts`), the most popular bottles someone can order in the visitor's country
today, each with its photo, cheapest in-stock price, store and store count, one house per pair and only with
`HERO_MIN_STORES` (3) stores in stock. Every country's pair is in the server HTML and CSS shows one; on a phone the
pair sits under the search. Nothing in the outline, the metadata or the URLs changed. The link preview
(`src/app/opengraph-image.tsx`, `src/lib/og/home-image.tsx`) shows the same two US bottles, drawn at each day's
build from the stores' own photos (read with a timeout; an unreadable photo drops that bottle, two give the
text-only brand card), replacing the hand-rendered `opengraph-image.jpg`; `scripts/og/render.mjs` draws only the icons.

## 2026-11-05: Blue, not peach: the theme is cool and gender-neutral

The owner, seeing the first build: "the colours for scentcompare should be less peachy and make it blue themed so
it's a little more masculine", polished enough for the women's section too. The light theme is now an ice-white page
(`--bg` 247 250 253), white cards with soft blue hairlines, cobalt `--accent` (37 99 235, 4.6:1 on white) for prices
and buttons, and a cool pastel set: `--peach` is ice blue, `--butter` is sand, `--lavender`, `--mint` and `--sky` are
cooler; night is navy. The TOKEN NAMES are still KaeYoung's (`--peach`, `.tint-rose`, `ROSE` in `Art.tsx`) so every
engine class and every port from KaeYoung keeps working: rename nothing, recolour. The flacon illustrations, the
logo and icon gradient (`#2563eb → #60a5fa`), the share images (`src/lib/og/*.tsx`) and the Christmas stocking
follow. Green stays savings-only, gold stays the champagne hairline. Section tints: women lavender, men sky, unisex
the pale accent, sets ice blue, minis sand, body mint. Nothing in the outline, metadata or URLs changed.

## 2026-11-05: Amazon's own price on the Amazon row, from the Creators API, by barcode

The owner's US Associates account was approved today and he asked for Amazon's API prices as price rows on every
site ("especially Compare Empire"; until now only CamCompare and Compare Empire had the machinery, and both wait
on Amazon granting access). Ported from KaeYoung the same day. Here it is the simplest shape the barcode allows: `scripts/fetch-amazon-prices.ts`
runs first in every Vercel build and asks the Creators API `getItems` for each product BY EAN or UPC (ten a call, one
call a second, `AMAZON_BUILD_CALLS` calls a region, 30 by default: the 300 products with the most stores), in
every region we have a tag for (US, UK, CA, AU, EU). No title matching and no ASIN finder: the barcode is the
match, as it is for the stores. The result goes to the git-ignored `data/amazon-live/<REGION>.json`; nothing is
committed (Amazon's licence lets a price be kept 24 hours and shown with its time). The product page's Amazon
row (`PriceTable.tsx`, through `lib/amazon-live.ts`) then shows Amazon's new, in-stock, buy-box price with "as of
<time> <region clock>" and the licence's disclaimer, links to the item's own `/dp/` page instead of a search, and
the browser hides the price after 24 hours (`AmazonPrice.tsx`) since the static page may be served that long.
A price under 60% or over 160% of the region's store median is dropped (a different pack size, a fantasy
seller). Never a sort, the cheapest badge, deals, history, the alert feed, metadata or the quick view
(`tests/amazon-api.test.ts` pins the reader to the price table and the client to the build).

One credential serves every store: `AMAZON_CREATORS_AU_CLIENT_ID` / `_CLIENT_SECRET` / `_VERSION` as Vercel
Production variables (the same values as Compare Empire's and KaeYoung's; `AMAZON_CREATORS_<REGION>_*` would override for
one store). Access is per marketplace and opens by itself once that store's account has qualifying sales
(about 10 in 30 days); a refused store is skipped and the row keeps its search link, so the feature costs
nothing until then and switches on without a code change. The ops monitor cannot see a Vercel build, so a
failed fetch is silent by design: the fallback is the row as it was.

## 2026-11-06 — Awin: a store that accepts us pays from the next build, with no step by hand

**Decision (owner: "check if we are making the most of Awin, and if it's not there, just do it"):** the family's Awin
account (Compare Empire, publisher 3144410) is read each morning by Compare Empire's `scripts/awin-sync.ts`, which
publishes the programmes that accepted us, with their tracked domains, in its public `data/awin/programmes.json`. This
site copies that file first in every build (`scripts/fetch-awin.ts` → `src/lib/awin-programmes.json`; the committed copy is
an empty list, so a failed fetch only leaves links untracked). `storeUrl` turns a link to a joined advertiser's own domain
into its Awin deep link to the same page (`clickref=<site>-<store>`), and `storePays` marks the row "Paid link". A store's
own affiliate variable, when set, still wins. Order and prices never change; eBay and Amazon are never wrapped.
A pinned retailer row (`PARTNERS`) with no template of its own uses the joined list too, so a fragrance retailer Awin
approves (The Scent Store, Parfumdreams, LOOKFANTASTIC…) appears as a paid row the next morning.

## 2026-11-06 — The buy button opens the store's checkout with the item in the bag

**Decision (owner: "when you click a link it directly takes them to checkout … it eliminates friction"):** a store row's
button, the product page's main button and the phone buy bar go to the store's Shopify cart permalink,
`<base>/cart/<variant>:1?utm_source=scentcompare.app&utm_medium=referral&utm_campaign=checkout` (`buyLink` in
`lib/affiliate.ts`), and say "Buy" instead of "Shop", with one line saying it opens that store's own checkout. Ported from KaeYoung (its #58) the same day. Tested on
2026-11-06 on Glowiss (US), Beauty Diary (AU) and Moona (NZ): each opened its checkout with the one item at the price
we show, and the UTM tags survived into the checkout URL, so the store still sees the sale came from us.

* **Only where nothing is lost.** In stock, a variant the import read, a Shopify store, and a store that pays us
  nothing. A store that pays through Awin or its own referral code records the click with a script on its storefront
  pages, which a jump to checkout would skip; those keep the product page, because the commission is worth more than
  the click saved. A sold-out row, the store directory, and the blog and guide tables keep the product page too.
* **The variant id** is new in `products.json`: the importer keeps each listing's Shopify variant (`Listing.vid`,
  `Offer.v`). Stored as a 5th tuple element in base 36 only for an in-stock offer whose URL does not already end in
  `?variant=<id>` (multi-variant listings are read back from the URL), about +0.7 MB on 10.4 MB. Until the next import
  only multi-variant listings (about 18,000 of 66,000 in-stock offers) can go to checkout; after it, all of them.
* **Measured** by the `buy_click` event's new `to` property (`checkout` or `product`) in Vercel Analytics. Clicks are
  what we can see; a non-paying store's sale is not. If a store's checkout ever refuses the link (a variant gone since
  the import), the shopper sees the store's own "unavailable" page, which is the same risk a stale product link has.
* **ScentCompare test, 2026-11-06:** So Avant Garde (US) opened its checkout with our UTM tags; the 100 ml we listed had sold
  out since the morning import, so Shopify showed its own "out of stock" checkout page. That is the cost of a day-old
  stock flag, the same as a stale product link. FragranceBuy (CA) shows a Cloudflare check first, as its product pages do.

## 2026-11-06 — Stylevana: a priced row only where its feed has the exact bottle

**Decision (owner: Stylevana "should also be in scentcompare"):** Awin accepted the family for Stylevana (merchant
90791), a K-beauty shop that sells some fragrance. A search button on every perfume page would mostly come back empty,
so Stylevana is `feedOnly`: it appears ONLY on a product its US product feed lists by barcode, as a labelled row beside
eBay and Amazon with Stylevana's price and an Awin deep link to that product (`clickref` = our `sc-…` sub). The feed
reader is KaeYoung's (`lib/partner-feed.ts`, `scripts/partner-feeds.ts`, ported by hand): any valid product EAN here,
in stock, the currency's own region only (the feed is USD, so US only), 60–160% of the region's in-stock store median
(a mini or a gift set otherwise). It needs the GitHub secret `AWIN_FEED_STYLEVANA` (the Create-a-Feed download link,
which carries the Awin API key); until it exists nothing shows. Never a store, the cheapest, a deal, the alert feed or
history; the ops monitor's "Partner feeds" check goes amber on a failed or stale read.

## 2026-11-06: The mark is a gold flacon on ink navy

The owner found the blue-gradient outline bottle too stock-icon-like and its colours too light and "girly". The mark is
now a solid, faceted gold flacon on a deep ink-navy square: rich, gender-neutral, and it sits with the cobalt site
theme. Of three drawn options (ink & gold, oxblood & champagne, forest & amber) ink & gold was picked because the navy
belongs to the site's own blue family. `src/app/icon.svg` and `LogoMark` stay identical; `node scripts/og/render.mjs`
redraws the favicon and apple icon, and the share images read `icon.svg` at build. The browser theme colour left over
from KaeYoung (`#fff8fa`, pink) is now the page's ice white.

## 2026-11-06: Motion: snowfall, scroll reveals and hover polish, with nothing hidden or shifted

Owner: "I really want some animations, movements, make it dynamic … it's Christmas themed, so make it snowing; when
you're scrolling down something moving in smoothly … very smooth, the shopping experience is really important", on
KaeYoung and ScentCompare alike. The same layer is in both repos (`src/lib/motion.ts`, `src/components/HeroSnow.tsx`,
the `motion:start`/`motion:end` block of `globals.css`); only `--snow`, the pale day-time flake colour, differs.

* **No library.** Two inline scripts and CSS. `MOTION_BOOT` in `<head>` stamps `html[data-motion]` before paint unless
  the visitor prefers reduced motion (or `?motion=off`); every animation is keyed on it. `MOTION_SCRIPT` at the end of
  `<body>` marks every `[data-reveal]` element already on screen as shown and only then stamps `data-reveal-on`, the
  one attribute under which CSS hides anything. So a first paint never loses content, a failed script hides nothing,
  and the server HTML (every word, price and link a crawler reads) is unchanged. Off-screen sections rise in and tile
  grids, price rows and FAQ items follow one another as they scroll into view (IntersectionObserver; MutationObserver
  for client navigations and the quick view). Opacity and transform only: zero layout shift (measured CLS 0).
* **Snow is a canvas, in the holiday window only** (`html[data-season="christmas"]`, unchanged dates). Soft flakes,
  six-armed crystals and gold glints in three depths on a slow wind, parting around the pointer and nudged by scrolling.
  It starts when the browser is idle, stops while the hero is off screen or the tab is hidden, caps its flakes (60 on a
  phone) and device pixel ratio (2), and hands over from the CSS snow, which stays as the no-JavaScript look.
* **The hero** eases in on arrival, its two product cards float, the wash drifts, and "Pay less." catches a gold glint
  every few seconds. Buttons lift and press, buy buttons get a light sweep, step icons wiggle, price rows lift, the
  search glows when focused, the header gains a shadow once scrolled. No pop-ups, nothing that moves a price.

Same day, the owner's pick from a second round: the third option's bottle, but on a light sky blue (not forest green),
with pink scent (not amber), a shiny gold lid and a chrome bottle, "fancy" and shiny. That replaces ink & gold.

Third round, same day: the chrome-and-pink version read as a poison bottle, childish and too shiny (owner). The mark is
now calm: a square bottle in see-through glass with a thin white edge, a soft rose scent with a flat top, a matte gold
lid and no highlights, on light blue.
The glass edge and neck are a very light grey (`#e6eaf0`), not white (owner, same day).
The gold lid is drawn last, above the neck, so its outline stays whole (owner, same day).

## 2026-11-06 — Store thumbs up and down, one tally shared by every site

**Decision (owner: "a little mini area where you can rate a shop … thumbs up a store or thumbs down a store … across all
the sites you can now see that these stores are trusted"):** every store row carries two tiny thumbs beside the store's
name (`src/components/StoreVote.tsx`, the same file on every Compare Empire site), with counts once a store has votes and
a green "Trusted" mark from 3 thumbs up and 80% of the votes. RiftCompare keeps the votes and serves one public tally
(`riftcompare.com/api/store-votes`, CDN six hours), keyed by the store's host without "www.", so a shop listed on several
sites shares its thumbs; this site stores nothing and fetches the tally in the browser only (no function, no build
step). One vote per browser per store, a few per network, marketplaces (eBay, Amazon, TCGplayer…) get none. Votes never
order prices, hide a store or decide the cheapest. RiftCompare's DECISIONS.md, 2026-11-06, has the rules; change the
component there first and copy it.
## 2026-11-06 — Stylevana's feed: every barcode column, both stock columns, a strict name fallback

**Decision (owner: "match products by GTIN/EAN/UPC first, then brand + name as a fallback; use in_stock and
stock_status to mark availability"):** the feed Bill created (Stylevana US, CSV, gzip) carries `ean`, `product_GTIN`,
`upc`, `mpn`, `in_stock`, `stock_status` and `brand_name`. The reader now tries each barcode column in that order (a
14-digit GTIN with a leading zero is the same EAN-13), and a row is in stock only when BOTH stock columns agree; out of
stock, pre-order and backorder rows are not shown (a partner row is a price you can buy now, not a status).

The name fallback goes against the site's barcode-only rule, so it is as narrow as it can be and applies only to a
feed row with no valid barcode in any column: the house (`brandKey`), the name's words with the house and sizes removed
(EDP/EDT/EDC spelled out), and a size that agrees within 10% must point at exactly ONE product we compare; the title
rules still refuse testers, decants, sets and bundles, and the 60–160% price band still applies. Eau de Parfum against
Eau de Toilette, 50 ml against 100 ml, or an extra word ("Intense", "Elixir") never match; two bottles under one key is
no match. Store listings stay barcode-only. The run log counts how many prices came by name, so if the fallback ever
shows a wrong bottle it can be switched off by passing no index in `scripts/partner-feeds.ts`. Never the URL in a log:
errors print `<feed url>`.
## 2026-11-06 — Store deals beside the price (from KaeYoung)

The owner asked for store promotions in the comparison, on KaeYoung and here ("all of these changes with KaeYoung, we
want to reflect to ScentCompare"). The same code as KaeYoung's entry of today: `scripts/promos.ts` (`promos.yml`, daily
03:23 UTC) asks each store's own Shopify cart what 1, 2 and 3 of a product cost and records only discounts and free
gifts the cart itself applied, per product, never carried to another product; Awin offers and vouchers for retailers
that accepted us come from Compare Empire's `data/awin/promotions.json` (`scripts/fetch-awin.ts`). Both are a note on
the store's row (`src/lib/promos.ts`): the price, the single-item order and the cheapest badge never change, a deal is
hidden after two days or once the shelf price moves, an offer at its end date. Perfume houses' gift-with-purchase sets
show as "Free gift in cart" only when the cart adds the gift by itself.

## 2026-11-06 — A cart list on every site

**Decision (owner: "I really like the cart feature … all of our websites"; built on RiftCompare first, TCGEmpire
#346):** every store price row gets an "Add to cart" button, and the header a cart with its count on every width.
`/cart` (static, noindexed, out of the sitemap) groups the lines by store with ONE "Check out at <store>" button per
store: Shopify's cart permalink `/cart/<variant>:<qty>,…`, which fills that store's cart and opens its checkout. The
list lives in the visitor's browser only (`localStorage` `ce_cart_v1`): no account, no database, no function. The page
re-checks each line's price and stock from the store's own `/products/<handle>.js` in the browser (Shopify serves it
with CORS open) and leaves a sold-out line out. A line is cartable only when the row's own buy link already is a cart
permalink (the single-click checkout links), so Awin and partner stores, and rows whose variant we don't know, stay
"manual" lines on their own tracked links; eBay, Amazon, TCGplayer and Cardmarket are never lines. Shared files, the
same in every site (port fixes by hand): `src/lib/cart-list.ts`, `src/components/cart/*` (`cart-config.ts` is the
one per-site file; styles imported once from the root layout), `tests/cart-list.test.ts`.

## 2026-11-06 — Build only the top product pages; the rest render on first visit

**Why:** every daily build wrote a page and a quick-view file for each of ~37,500 products: 77,070 pages and 15–17 minutes (one build failed after 17 minutes; the deploy queue backed up behind it). A build that
long queues every other build behind it and loses the whole time when it fails.

**Decision:** the build prerenders only `prebuiltProducts()` (`src/lib/index-tiers.ts`): the 500 most widely stocked
products in the sitemap tier, page and `/q/<slug>` file. Every other product page has `dynamicParams = true`: it is
rendered on its first visit, by the same code from the same deployment's data, and then kept as a static file until
the next release. There is no revalidate timer, so it is rendered at most once per release (the 2026-10 lesson from
RiftCompare was timers, not one-off writes). Build now: 3,016 pages and 1m40s locally. URLs, titles, metadata, prices and JSON-LD are the
same as before; the sitemap still lists every page it did (it reads the data, not the prerendered list). Those two
functions carry `data/public` and `data/amazon-live` (`outputFileTracingIncludes` in `next.config.js`): without them
the data loader falls back to empty and every such page would be a 404. `tests/cost-rules.test.ts` pins all three.

A slug the release does not know is still a real 404. Not from `notFound()` in the page: Next 14 streams the page
behind `loading.tsx`, so a page-level `notFound()` answers 200 with the not-found page (a soft 404). The check lives
in `src/app/product/[slug]/layout.tsx`, which renders outside that loading boundary, so the 404 status is set before
anything is sent (`tests/cost-rules.test.ts`).

**Prices still ship with the daily build, on purpose.** Prices are written into each page's HTML, so the daily data
commit (`[deploy]`) is the one release a day, and the 12-hour gate skips it when a release went out in the last 12
hours. Reading prices at request time from a store would turn every page into a function on every visit, which is
what this engine exists to avoid; with the build at a minute or two, one data build a day costs little.

Also fixed: the home share image's `linear-gradient(#fff, …)` without a direction made satori throw "Missing comma
before color stops" (`/opengraph-image`); it now says `180deg`.

## 2026-11-06: Amazon prices find ASINs by barcode first (owner: "get amazon prices fully set up")

The 2026-11-05 build fetch asked getItems with `itemIdType: "EAN"`/`"UPC"`. The Creators API documents ASIN as the
only itemIdType, so that fetch could never have priced anything, even once Amazon opened access. Now
`scripts/amazon-asins.ts` runs in the daily import: per region, products with the most stores first, one searchItems
by the barcode and, failing that, one by house + name + size, kept only when the result's own `externalIds` list our
barcode (the barcode-or-nothing rule: a 50 ml, an EDT or a tester never borrows another product's ASIN). Up to 300
calls a region a day (`AMAZON_SEARCH_BUDGET`); misses retried after 30 days; `data/amazon/asins-<REGION>.json`
committed (ASINs may be stored, prices may not). The build fetches prices by those ASINs, ten a call, and still drops
anything outside 60–160% of the store median.

Credentials are per country: Compare Empire found the AU credential answers US and UK calls with 400
InvalidAssociate, so the US store (our biggest: 25k products) needs the US credential Bill made today (StoreID
riftcompare-20, which is also ScentCompare's US tag). InvalidAssociate and AssociateNotEligible now stop a region at
once instead of costing every batch a second of build. The US credential is shared with Compare Empire's own finder
(400 a day); together they stay far under Amazon's 8,640 a day. Until the US account has 10 qualifying sales in 30
days Amazon refuses every call, the finder records "refused", and the row keeps its tagged "check the seller" search.


## 2026-11-06: ScentCompare's own SEO pass (owner: "make sure scentcompare is fully seo optimised")

The 2026-11-03 audit was KaeYoung's, carried over in the copy; this pass reads ScentCompare's own pages, built against
the fixture with only two products prebuilt so an on-demand product page could be checked as a crawler gets it.

- **On-demand product pages are complete HTML.** A page outside the top 500 renders on its first visit with its title,
  canonical, Product + BreadcrumbList + FAQPage blocks and every price in the first response (no streamed fallback:
  the page is synchronous, so `loading.tsx` only shows on client navigation). The sitemap was never tied to the
  prebuilt list: it lists the first tier (`inSitemap`, 19,525 of 31,151 indexable products today), prebuilt or not.
  The tier stays as decided on 2026-11-03 until Search Console shows it indexed.
- **Titles fit 60, descriptions 160** (`fitTitle`, `fitDescription` in `lib/seo.tsx`). Store titles are long (median
  55 characters), so 37,461 of 37,527 product titles ran past 60 and Google cut the name. The name always leads; the
  store count, then " | ScentCompare", drop away to fit. Section hubs use the singular phrase people search
  (`CAT_SEO`: "Women's perfume prices", not "Women's perfumes prices"); brand pages say "<house> perfume prices";
  paged hubs got their own description instead of the home page's. The home description is 156 characters.
- **KaeYoung leftovers fixed:** the Product block's category was "Health & Beauty > Skin Care" (now Google's
  "Perfume & Cologne" path); hub titles and descriptions started lower case ("fragrance deals today", left by the copy's
  find-and-replace); KaeYoung's Pinterest domain claim was in the head; llms.txt said "Shop by step".
- **Product schema** is written through `JsonLd` (it escapes `<`; the reviews in it are visitors' own text), with
  `sku` and `size`. A product without a store photo keeps the site's share card (a page's `openGraph` replaces the root's).
- **`/q/<slug>` answers `X-Robots-Tag: noindex`:** the quick view's JSON is data, never a page to rank, and robots.txt
  cannot hold it back (no query to match).
- **The product photo is fetched first** (`fetchpriority="high"` on the eager image): it is the largest paint on a phone.

Not changed: hreflang (one URL serves every region, so there are no alternates, as on KaeYoung and FigureCompare);
the sitemap tier; URLs. Bill verifies the site in Google, Bing and Yandex himself (DNS / Search Console import).
## 2026-11-06: Side rails (eBay left, Amazon right) and the phone dock

Owner: "Can I get the eBay ads on KaeYoung as well? … get that on Compare Empire and ScentCompare So the eBay and TCGplayer ads, but instead of the TCGplayer ad, we have
the Amazon ad banner that's scrollable", like DexCompare, MTG Compare, RiftCompare and the card engine. Ported from KaeYoung the same day (every KaeYoung change also goes to ScentCompare). This narrows the
2026-10-30 "no banner ads" rule by one placement; the rest of it stands (no strips, AdSense or nav boxes).

- **Rails** (`components/SideRails.tsx`): eBay down the left of the page, Amazon down the right, up to ten tiles each that
  scroll inside the rail. From **1440px**, not the sisters' 1280px: the side panel already takes 256px on the left, and at
  1440 the content keeps 864px. The columns are empty `<aside>`s in the server HTML that CSS widens from 1440px, so the page
  never moves when the tiles arrive (CLS 0); the rails are sticky inside the page's row, so they stop above the footer and
  never cover content. Tiles come from one static JSON per region (`/rails/<region>`, force-static, `lib/side-rails.ts`):
  nothing in a page's HTML, no function, no SEO change.
- **eBay tiles** are the daily import's own matches (photo + delivered price), the region's most-stocked products first;
  New Zealand gets eBay Australia's. Where the eBay pass has too few listings (ScentCompare until its keyset is live), the
  rest of the rail is tagged exact-name eBay searches with the store's photo and no price, like the Amazon tiles; the
  dock takes only live listings. Tag `sc-<region>-side-ebay-<ean>`.
- **Amazon tiles** have no price: the Creators API refuses us until the account has 10 qualifying sales in 30 days, and
  Amazon's licence forbids keeping a price, so a file served for a day may not carry one. Each tile links to Amazon's own
  page of the barcode when the import found its ASIN, else an exact product-name search (Associates rule: a specific
  product), with the store's own photo and "See price". Tag `sc-<region>-side-amazon-<ean>`. No Amazon rail in NZ.
- **Phone dock** (`components/AdDock.tsx`, ported from WargameCompare / DexCompare, 2026-11-06): below 1440px, the eBay tiles
  in a 64px bar at the foot of the screen, after 60% of a screen is scrolled, hidden beside the footer, the rating card, a
  dialog or the keyboard, never on a product page (`data-buybar`), ✕ for the visit. **Never Amazon:** the Operating
  Agreement allows no Amazon link in an overlay. Tag `sc-<region>-dock-ebay-<ean>`.

**Measure** with the sisters' ~11-10 / ~11-17 checks (EPN customid, Amazon ascsubtag, `buy_click` placements `side_ebay`,
`side_amazon`, `dock_ebay`). If pages per visit drop, drop the dock first.

## 2026-11-06: Feature only products of about US$20+, eBay calls only on them, "Also check" rows

Owner (Bill): "the products we feature should be at least 20 USD or the equivalent … on the homepage", "the eBay API as
well … products that are over 20 USD", and with no eBay or Amazon price "say also check on eBay, also check on Amazon
… it stands out" (KaeYoung the same, #68).

- `lib/featured.ts`: a product is featured in a region when its cheapest in-stock price there is at least US$20, CA$28,
  A$31, NZ$34, £16 or €19 (rounded up from US$20, so never under it). The homepage hero picks (and the home share card),
  Popular, Biggest savings and New arrivals rows read only featured products. Sections, brands, search, /popular,
  /deals and product pages still list everything.
- The eBay plan (`planEbay`'s `eligible`) searches only featured (product, region) pairs. First run 14:20 UTC: 2,500
  calls, 1,302 products with a live eBay listing (US 1,065, CA 112, UK 179, AU 102, EU 83).
- The pinned eBay / Amazon row with no price reads "Also check on eBay" / "Also check on Amazon", tinted in the accent
  with a "Check eBay →" button; order unchanged (eBay, Amazon, partners, stores). This supersedes "drawn exactly like a
  store row" (2026-11-01) for the price-less rows only.
- Amazon on 11-06: US credential throttled (429) on its first search, AU "AssociateNotEligible" (needs 10 qualifying
  sales in 30 days), UK/CA/EU have no credential of their own; every Amazon row stays a tagged search link until a store
  answers. The ASIN finder now also runs on an eBay-only dispatch.


## 2026-11-06 — eBay and Amazon rows are full price rows, on top, outlined

**Decision (owner: "eBay prices and Amazon prices should function exactly like a normal store price row. So you can also
add to cart … if it's in stock … it just sits on the very top. And it has a different colored outline"):** the eBay row
is always the first row, with a green outline, and Amazon the second, with an amber one. Both carry everything a store
row has: the stock line, the store thumbs (one tally per eBay / Amazon domain, `ebay.com.au`, `amazon.com`…) and the
cart button. They are "manual" cart lines on their own tagged links (`src/lib/cart-list.ts`), never a Shopify checkout;
an Amazon line's price is dropped from the visitor's list after 24 hours (Amazon's licence), and the cart then says to
see today's price on Amazon. With no Amazon price the row reads "Also check on Amazon", a tagged link. Unchanged: neither
is counted as a store, "Best price", a deal, an alert price or the reference price; TCGplayer and Cardmarket stay
references (no thumbs, no cart line); no Amazon link in a pop-up.
Here (follow-up to the pinned-row redesign): a priced eBay row and Amazon's own listing get "In stock", thumbs and the cart list; eBay keeps the green border, Amazon's priced row takes the amber one, the unpriced "Also check" rows keep the accent tint, and the quick view's Amazon row stays an internal link to the product page.

## 2026-11-06: "Smells like": every product's notes in plain words, from the stores' own note lists

Owner (Bill): shoppers in a store "get a few samples and test it out"; online they can't, so give them "a very fun,
quirky place where … it smells like this combined with this" to make an informed choice.

- Source: the note lists stores print in their own product descriptions ("Top notes: … / Heart notes: … / Base notes:
  …", Fragrantica's "Top notes are …; middle notes are …", "Key notes: …"). The importer already downloads every
  description in `products.json`, so it costs no extra request. Probe 2026-11-06 (`probe/notes.mjs`, 4 pages of every
  store): 79k of 178k descriptions mention notes, and the parser reads a list from about 40k; on the catalogue that was
  about 10,600 products from the partial sample (the daily import reads every page).
- `lib/notes.ts` `readNotes`: only a label written as a label counts (prose like "opens with a burst of bergamot"
  never does), only notes in its vocabulary are kept (~130 notes in 11 families, so an odd word never becomes a "note";
  an unknown note is dropped, never guessed), and a description with two pyramids (a set, two products) is skipped.
- `consensus`: one store's list as it is; two or more stores, only the notes at least two of them name (so one
  store's copy-paste mistake can't put the wrong notes on a bottle). On the probe, stores sharing a barcode agreed in
  97% of cases. `data/public/notes.json` (barcode → pyramid + how many stores agree) is written by the import; a
  barcode no store described today keeps yesterday's entry. A size with no list borrows another size's (same
  `familyKey`) only when every size that has one agrees.
- The panel (`components/SmellsLike.tsx`, server HTML, no script) sits under the price card: the headline is two or
  three vivid notes, one per family ("lemon + lavender + jasmine"), a wear line built from the top and base layers
  ("Opens bright and zesty, then dries down woody"), a family bar, and the pyramid in plain labels (first spray, after
  an hour, all day on skin). No list, no panel. The words are templates over the listed notes; nothing describes a
  scent the stores didn't list.
- SEO: "What does X smell like?" leads the product FAQ (FAQPage JSON-LD), the meta description leads with "X smells
  like …" when it fits, and `/notes` plus `/notes/<note>` (every note on 8+ products, about 120, prerendered, in the
  sitemap, top 24 per section) answer "perfumes with vanilla" searches. Linked from the side nav.

## 2026-11-06: "Lowest store price", sold-out rows without a price (from KaeYoung)

Ported from KaeYoung's underperformer fixes (owner: every KaeYoung change also goes here). The headline and its row say
"Lowest store price", since partner feed rows and eBay are never the best price; sold-out store rows stay at the bottom
with no price.

## 2026-11-06: The quick view carries the tagged Amazon link (owner)

Since 2026-11-02 the quick view showed no Amazon link (or, on KaeYoung and ScentCompare, an "Amazon" row that opened our
own product page), read as Amazon's ban on links in pop-ups. The owner noticed the quick view sends nobody to Amazon and
chose (2026-11-06) to put the product page's own tagged Amazon link there. Amazon's Participation Requirements, item
(o): "You will not post or serve any Special Links … within any pop-up or pop-under windows, transitional page ads, or
layer ads, except for pop-up windows in conjunction with your Site promoting Products closely associated with the
materials on your Site." A quick view the visitor opens for one product, showing that same product, fits the exception;
the owner accepted the remaining risk. The quick view shows the link only (the item's own page where the ASIN is known,
else the tagged search), never Amazon's price: that stays on the product page under the 24-hour licence. Uninvited
overlays (a phone ad dock, a corner card, an exit pop-up) still never carry Amazon, and an Amazon page is never framed
(item (n)).

## 2026-11-06: Stores beyond Shopify: product-page and WooCommerce readers

Owner (Bill): "we are missing a ton of stores … if it requires new scrapers, we need to build these scrapers", and
"missing a cheap store … people will lose confidence". Google's top results for popular bottles in every region were
probed (`probe/page-candidates.txt`, `probe/pages-summary.md`, `probe/candidates-round.txt`): most of the shops we
missed are not on Shopify, or have closed `products.json`.

- **`platform: "pages"`** (`lib/import/pages.ts`, `lib/import/jsonld.ts`, `lib/import/robots.ts`): the store's sitemap
  lists its product pages, and each page's schema.org Product (JSON-LD) gives the name, the GTIN the shop prints, the
  price, its currency and the stock, as a search engine reads it. The barcode rule is unchanged: a page without a valid
  EAN-13/UPC-A gives nothing; a product with two codes and offers that name none (a bundle, a shade card) gives nothing.
- **Polite by construction:** only paths robots.txt allows (the `*` group, wildcards, longest match), one request about
  every 1.2 s, a page budget per store per run (1,500 by default), and three bot-wall answers in a row (403, 429, a
  challenge or captcha page) stop the store for the run, never worked around.
- **Rolling reads:** a page costs a request, so each run reads pages whose barcode is already on the site first (up to
  60% of the budget, oldest reading first), then never-seen pages, then the rest oldest first; a page with no barcode is
  asked again after 30 days. `data/state/pages/<store>.json` keeps every reading; a listing is published only while its
  reading is at most five days old, and only in the region's own currency.
- **Where it runs:** `import.yml` now has eight `pages` jobs (90 minutes each, every Nth page store) before the import;
  their state files are laid over `data/state/pages/` and committed with the data. A store whose job failed keeps its
  old readings until they age out and shows as failed in meta.json. Ops check "Page readers": amber when a store has not
  been read for 2.5 days, red when none has.
- **`platform: "woocommerce"`** (`lib/import/woocommerce.ts`): the Store API (`/wp-json/wc/store/v1/products`) where
  robots.txt allows it, barcode from the SKU or the product page. None added yet: the WooCommerce fragrance shops found
  put no barcode in SKUs or pages.
- **Shopify-only checks** (delivery quotes, multi-buys, the checkout link) read `SHOPIFY_STORES` only.
- **A partner that becomes a store** loses its partner search row in that region (`isListedStore`): its priced row
  replaces the search link.
- **Added:** round 4 (Google's top results in every region), pages: Druni, Arenal, KICKS, Perfumes Club (EU, UK),
  Parfimo, Tendance Parfums, Parfumwebshop, Parfümerie Seuren, Maison des Fragrances (EU); Paco
  Perfumerías, Perfume UK, The Fragrance Counter (UK); Luckyscent (US); Feeling Sexy, TerryWhite Chemmart (AU).
  Shopify: Fresh Beauty Co (AU), Fragrance.com EU, Haarspullen, Profumi di Nicchia (EU). Round 6 (US discounters a
  visitor named, 2026-11-07): The Perfume Spot (pages, BigCommerce), Fragrance Nevaeh, Aura Fragrance (Shopify);
  Olfactory Factory, Perfumania, PerfumeBox and allbeauty were already read. Left out: ÉCLAT (its own "inspired by"
  line), Parfum-Zentrum (the same shop and stock as Parfimo), Parfumdreams (stays a partner row until its Awin template is set, so its row can carry our tag).
- **Not read** (`probe/pages-summary-round5.md`, `pages-summary.md`): 403 or a challenge page: Sephora (UK, AU),
  Macy's, Boots, Superdrug, The Perfume Shop, Notino, Flaconi, Selfridges, Chemist Warehouse, Adore Beauty, Farmers,
  Shoppers Drug Mart, Hudson's Bay, David Jones, FragranceNet, FragranceX, Perfume.com, FragranceShop, Perfume
  Emporium, Elite Fragrances, FragranceBuy, The Fragrance Shop. No barcode on their pages: Sephora US, Ulta,
  Nordstrom, Jomashop, Myer, Mecca, Priceline, MaxAroma, Gift Express, Luxury Perfume. The partner rows link the
  ones with programmes.
- **A shop's own wrong barcode:** one GTIN on two pages that name different products (Luckyscent pastes one code
  across a range) publishes neither. A bottle's cap sold alone under the bottle's barcode is refused by title.

## 2026-11-07: The sitemap lists a lean core

The owner's Search Console and Bing audit (2026-11-07) found the family's young domains stuck in "Discovered – currently
not indexed": Google knows thousands of templated product URLs and, with few links pointing at the site, samples a few
instead of indexing them. The sitemap now lists ~400 URLs instead of thousands: the hubs and guides as before, the 300
most widely stocked products (`SITEMAP_PRODUCTS`, the head of `prebuiltProducts`, so every listed page is a prerendered
static file), and only the brands that carry one of them. Category page 2+ left it too. Nothing was noindexed, removed
or moved: every other product, brand and hub page stays live, indexable and linked from its category and brand pages,
and IndexNow submits the same core. Widen `SITEMAP_PRODUCTS` once Search Console shows the core mostly indexed
(recheck ~25 Nov). `tests/seo.test.ts`.
## 2026-11-07 — Black Friday strip and Cyber Monday page (owner: "capture all of the Black Friday SEO")

Black Friday is 27 November 2026 and Cyber Monday 30 November. Three additions, this site:

- **`/cyber-monday`**, its own URL for its own searches ("perfume cyber monday deals"), kept every year like
  `/black-friday`, listing the same real store deals. In the sitemap and footer; the two pages link each other.
- **The holiday strip**: one line under the header on every page, in the server HTML, linking `/black-friday`
  from 1 November to the Saturday after it, then `/cyber-monday` to the day after Cyber Monday, then nothing
  (`saleStrip` in `lib/black-friday.ts`, tested). The same link leads the nav while it shows. A link, never a
  pop-up (pop-up policy: no uninvited interruption on a visit's first page), never a countdown or "ends soon".
- **More on both pages, nothing taken away**: the URL, title and h1 of `/black-friday` are unchanged; below the
  existing tiles come four visible questions (the dates, whether stores have sales, shipping, how often it updates). No FAQ rich-result markup:
  Google shows those only for government and health sites since 2023, so the text is what ranks.
## 2026-11-07 — The low-traction cull: a product must be widely stocked today, or found through search

Owner, 2026-11-07: apply Compare Empire's focus cull to every site ("any products that are not trendy, or very low traction or
conversion, we probably want to get rid of"). The merge's two-stores-in-one-region rule counts stores that list a product sold out,
so most pages compared nothing anyone could buy. `lib/focus.ts`, applied by `scripts/import.ts` after the merge, lists a product
only when, counting stores that can sell it today, one region has three or more or two regions have two or more (the sitemap's
first tier from 2026-11-03, now the existence rule), or when Search Console shows a click or 10+ impressions on its page in 56 days
(the `demand` branch, written daily by RiftCompare's sister-demand job). ≈37,530 → 12,570 products (products.json ≈34 MB → ≈12 MB).

- products.json, the eBay pass, search, lists and the sitemap see only listed products. history.json keeps every merged product,
  so one that qualifies again returns at the same URL (slugs are kept forever) with its chart.
- `data/public/culled.json` (slug → category): a culled product page 301s to its category (`lib/culled.ts`).
- The import's half-size guard compares the merge's count before the cull (`meta.merged`).

## 2026-11-07 — The reviews branch exists (it was never created)

ScentCompare was copied from KaeYoung's engine, but not its `reviews` branch, so `src/lib/reviews-store.ts` found no
`reviews.json` and every review a shopper sent failed (the ops monitor's "Ratings and reviews" check warned). Found in
the all-keys check. `.github/workflows/reviews-branch.yml` creates the branch, empty (`reviews.json`, a README and a
`vercel.json` that turns deployments off), when it is missing, and does nothing when it exists, so a stored review is
never touched. It runs once when it lands on `main` and on demand. The empty `shipping.json` now reads "no quotes yet"
in the monitor instead of "20,764 days ago".

## Black Friday indexing push (2026-11-07)

Owner: get every Black Friday page indexed. The daily IndexNow ping sent only the hubs it named, so the sale pages
(`/black-friday`, `/cyber-monday`, the other seasonal pages) and the blog posts never went out; they are named now
(the sitemap already listed them). A Black Friday blog post goes live on 8 November (on 7 November for Figure; Scent's,
written for the 14th, moved up because it is only useful before the sales) and the two sale pages link to it once it is live. Every price in it is a live table of
the day's prices; no countdown, no "was" price.

## 2026-11-08 — Christmas is one quiet line, not a costume

Owner: "some of the christmas themes on our websites are a bit too much - the theme must match the domain". The
2026-11-01 Christmas look (falling snow, a strand of lights, trees, presents, candy canes, stockings, a Santa hat on the
logo, candy-cane stripes and seasonal palette swaps) is gone, with its art in `public/xmas/`. The season keeps at most ONE
touch, drawn in the site's own colours: "The Holiday Edit" line above the hero (`.sc-holiday-pill`), a plain pill on the site's own hairline. The snow canvas (`HeroSnow`), gold glints and snowflakes, tree, cane and stockings, header hairline and warm wash are gone. It still starts and ends by itself (`lib/season.ts`, 1 November to
Boxing Day), and the tests pin that nothing else comes back. Black Friday and Cyber Monday (strip, pages, nav) are
unchanged. The same rule went to every sister site: the site's own identity first.

## 2026-11-08 — "Smells like X, costs less": real bottles with the same notes, never dupes

Owner approved the competitor scan's search-by-need hubs (2026-11-08). KaeYoung's version is ingredients and skin
concerns; a perfume shopper's need is "I love X but it costs too much". `/smells-like/<slug>` takes one of the 250
most widely stocked scents (a scent = one fragrance across its sizes, `familyKey`) and lists the fragrances from OTHER
houses whose store-listed notes overlap most with it (`lib/smells-like.ts`: rarer notes weigh more, at least 3 shared
notes and 0.3 weighted overlap, same shelf or unisex) and that cost at least 15% less per ml in a region.

- Never dupes, clones or "inspired by": those never get a product page (`lib/title.ts`), so every alternative is a
  house's own bottle with its own barcode. The copy says sharing notes is not smelling the same. Aftershaves, body
  products and gift sets are not scents here.
- Each region shows only the alternatives cheaper per ml there (`altsIn`, `.rp-XX`), so the promise holds for the
  visitor's region.
- A reference has a page only with 3+ alternatives (owner: 3+), ≈235 pages, all prerendered. The sitemap lists the 40
  best-known (`SITEMAP_SMELLS_LIKE`) to keep the lean core under 600 URLs; the rest are linked from `/smells-like` and
  from the product page's "Smells like" panel ("Real perfumes with these notes for less").

## 2026-11-08 — Store badges, free price data and My collection (competitor scan)

The owner approved the competitor scan's ideas (Collectr and PriceCharting keep people coming back with "what is my
collection worth"; Scryfall grew on free data credited with a link; price sites earn links from the stores they list).
- **Store badge.** `/list-your-store` ends with "Already listed? Add our badge": a plain-HTML (`lib/store-badge.ts`) "prices compared on"
  badge (an ordinary link: no iframe, script, image or tracking) and its code to copy. `ListYourStore.tsx` takes it as the
  optional `badge` prop and stays the same file in every site. Stores see it when they come to us; nobody is emailed about it
  (cold outreach stays stopped).

## 2026-11-08 — "Is this a good price?": paste a store link

Owner, 2026-11-08 (the competitor scan's gap #7, "implement all of this"; the same feature runs on MTG Compare, DexCompare and the
card sites): a visitor pastes a store's product link at `/is-this-a-good-price` (`components/LinkChecker.tsx`,
`lib/link-check.ts`) and sees whether it is a good price.

- `/check/<host>`: one static JSON per store we read, written at the release's build like every page (force-static,
  `dynamicParams = false`; any other host is the static 404). No function runs and the pasted page is never fetched. Each of the
  store's listings comes with the product's cheapest and median in-stock store price in the store's region (Amazon, eBay and
  partner retailers never count).
- A link is keyed by host and path (`linkPath`: a Shopify product is `/products/<handle>` from any collection or market prefix); two
  products under one path need the `?variant=` to tell them apart, or there is no answer (a wrong product is worse than none).
- Verdict (`priceVerdict`): within 1% of the cheapest in stock is the best price; under the median fair; within 3% of it typical;
  above it "you can pay less", with the saving. A listing that was out of stock says so instead. Amazon, eBay, marketplaces, stores
  we don't read and unmatched pages offer a search with the link's words.
- A link pasted into the header search opens the checker (`#link=` in the fragment). Linked from the footer and the sitemap.

## 2026-11-09 — Navigation audit (Bill): sections one swipe away, brands on a section, the niche's own filters

Bill: a collector or someone deep in a space must reach it fast. Here a fragrance shopper goes by who it is for (women, men, unisex), then house, then concentration (EDP, EDT, parfum) and bottle size, or by scent note. One change for the KaeYoung / ScentCompare / MotorCompare
engine (FigureCompare's variant has its own entry), made in step in the three repos.

- **Quick row** (`components/CategoryStrip.tsx`, `quickLinks` in `lib/nav.ts`): below lg, where the side panel is not drawn, a swipeable row
  of the sections, this niche's second way in and Brands sits under the header on every page, in the server's HTML, the current one
  marked. It is a subset of the sidebar's own list, so the two never disagree (`tests/nav.test.ts`).
- **Brands on a section** (`CatHub`): "Shop <section> by brand", the twelve brands with the most products there (only brands that have
  a page), each a link to `/brands/<slug>`, and "All brands".
- **The niche's filters** (`content/facets.ts`, `lib/browse.ts`, `components/Browse.tsx`): beside brand and rating, Concentration (EDP, EDT, parfum, cologne, aftershave) and Bottle size (ml; oz converted). Each reads only the
  product's name that /search-index.json already holds, so nothing is fetched and nothing is guessed: a name that does not say has no
  value. Fixed lists show before the index loads; the counts appear once it has.
- The header search's short placeholder now names what it finds (brand, product, barcode / part code). "Smells like" and "Shop by scent note" moved out of "Save" into their own sidebar group, "Find a scent".
- Unchanged: every URL, title, description, canonical, h1 and JSON-LD. Not done: brand-within-section hub pages (a new indexable
  page per pair needs its own thin-page rule), and the side rails and corner rating card (owner, 2026-11-06 / 2026-11-03).

## 2026-11-09, Header mega menus replace the side panel (Bill)

Bill: navigation is very important, prefers dropdown menus, wants the best modern pattern across the family.

- **`components/HeaderMenus.tsx`** (lg up): Shop (women, men, unisex and extras), Scent notes (notes + the find-a-scent pages), Houses, Deals & more. Panels are plain
  links in the server HTML (closed ones only hidden by CSS), opened by hover with a ~90 ms intent delay, click or tap, and keyboard
  (ArrowDown/Enter open, Tab walks, Escape closes and refocuses); `aria-expanded`/`aria-controls`; no library, no layout shift.
- **One source**: `headerMenus()` in `lib/nav.ts` takes the same `navGroups` the phone menu draws, plus `menuFacts()` (`lib/menu-facts.ts`,
  data already loaded): the 14 commonest notes with pages and 14 houses. Each link carries the markets that have products and is
  drawn with the engine's `rp rp-XX` classes, so a visitor sees only what their market lists; a link with none anywhere is dropped.
- **Side panel removed** (at Bill's 2026-11-09 direction): the menus carry every destination it
  had; the page is flush. Below lg the quick row and the phone menu are unchanged.
- Unchanged: every URL, title, canonical, h1, JSON-LD. No new fetch, no revalidate change.

## 2026-11-10: Explore layer, PriceRunner-style (ported from KaeYoung the same day)

Diagnosis (9 Nov weekly report, 8 Nov traffic check): 89 visitors a week, 1 Google click, A$0 earned against A$3.51
of Vercel in its first week; Google had only met the site (166 impressions). Same design answer as KaeYoung, files
identical (`components/explore/`, `lib/explore.ts`): section photo tiles on the home page under a shorter hero,
"Recently viewed" kept in the visitor's own browser (`sc-recent`), and "Similar <section>" beside the price table
(same section, most shared notes first, other houses first, each with its lowest store price). No URL, title, meta
description or price order changed.

## 2026-11-10: Category page 2 and later are noindex, follow (site review X4)

Search Console showed the paginated hubs competing with their own hub: kaeyoung.com/serums/page/23 had 806 impressions
and /serums/page/11 had 262 in 56 days, both with 0 clicks. Page 2+ was self-canonical and indexable. It is now
`robots: { index: false, follow: true }`: the page and its links stay crawlable, so every product it lists is still
found, but only the hub (page 1) competes for the category's searches. Page 2+ was already out of the sitemap. The
canonical stays self (pointing page 23 at page 1 would claim they are the same content). Pinned in `tests/seo.test.ts`.

## 2026-11-10: eBay cap 2,500 to 4,800 (owner)

The eBay review (`/mnt/project-files/strategy/ebay-api-distribution-2026-11-10.html`) found ScentCompare alone on its keyset
and spending half of it: 2,500 calls a day while 31,252 of its 40,307 eligible product and region pairs had never been
searched, and US searches find a listing 75% of the time. The owner approved 4,800 (200 spare for a manual run). That no
other site is on the keyset rests on elimination, not on the portal: its 2,500 calls are missing from the Cyberpunk and Rift
keysets' own counters and every other keyset is too full to carry them. If the pass starts stopping on eBay's 429 before
4,800, another site is on this keyset: lower the cap again. `EBAY_DAILY_CAP` can still only lower it.

## 2026-11-10: The Beauty Store UK joins as a feed-only Awin partner

Awin accepted us on The Beauty Store UK (advertiser 116255, UK, GBP; Bill got the welcome email 2026-11-10). A discounter
of designer fragrance, so, like Stylevana, a priced row appears only on the bottles its feed (F1761, Google format, ~5,900
products, `gtin` + `price` as "15.55 GBP") lists by exact barcode, in the UK only, never as a search link. The secret is
`AWIN_FEED_BEAUTYSTORE` (the key-bearing download URL; GitHub secret only). Google-format feeds have no currency column, so
`keepRow` now reads the currency from the price's suffix and prefers a lower `sale_price`; a price in another currency still
maps to no region and is dropped. Same guards as every partner row: in stock, 60–160% of the UK store median, never a store,
never the cheapest, never re-ranked. Until the secret exists the step is a quiet no-op.
## 2026-11-10: The nearest paid price under the cheapest store (hero and phone buy bar)

The zero-earnings diagnosis (10 Nov) found 14 buy clicks in 30 days, 4 of them to a link that can earn:
the hero and the phone buy bar name only the cheapest store, which usually pays nothing. RiftCompare's rule
(`lib/paid-alternative.ts`, owner 2026-10-27) is ported: when the cheapest orderable store is not a paid link, a second
line names the cheapest paid row of the same table (eBay's delivered listing, Amazon's own listing, a partner's feed
price for this barcode, or a store on a joined programme) when it is within 20% of that store's price: "or US$19.95 on
Stylevana +11% (ships worldwide) →", labelled "Paid link". It is the row's real price, never called cheaper, never the
best price, and nothing is reordered; when the cheapest store already pays, nothing is added. Amazon's price follows its
24-hour licence in the browser too (`PaidAlt`), so `tests/amazon-api.test.ts` now lets `lib/paid-alternative.ts` read
`amazon-live` beside the price table. Clicks are `buy_click` with placement `hero_alt` / `buybar_alt` (and the same in
the sub id). On the day's data it shows on 5,687 of 56,028 product-region pairs (eBay 5,685, Stylevana 2). Ported from KaeYoung the same day (same files).

## 2026-11-10: Hub pages under 300 KB (zero-earnings diagnosis, fix 3; ported from KaeYoung)

The note hubs were up to 1.1 MB of HTML (musk 1,106 KB) and the smells-like pages up to 324 KB: every product tile
was drawn twice (HTML, then again as the RSC payload), with all six regions' prices and "Save" chips under long class
strings. Same fix as KaeYoung's entry of the same day:

- `TileGrid` (every product grid) hands the client component `Tiles` one compact row per product, computed on the
  server at build; the HTML still holds every tile, name, price and link, the payload carries numbers. Tiles use short
  classes (`.pt-*` in `globals.css`, the same Tailwind values) and an empty `data-qv`; the quick view reads the slug
  from the href and the name, brand and photo from the tile. `ProductTile` (one tile) draws through the same path.
- A smells-like page's six per-region lists ("Closest notes, lower price per ml") are drawn by `AltCards` from
  compact rows (each bottle once, then per region its rank, saving and price). Same markup and text as before.
- A note hub shows the 12 most popular products per section instead of 24, with the same "Showing the N most popular"
  line and search link.

Result: note hubs 95 to 197 KB, smells-like pages 87 to 171 KB. URLs, titles, descriptions, canonicals, JSON-LD, the
h1 and h2 outline and the intro text are unchanged. Brand pages, the home page and the sections shrink too (Lattafa
2,201 to 552 KB, home 692 to 345 KB, Men 449 to 183 KB) without losing a tile; product pages (up to ~550 KB) are
heavy for other reasons and were left.

## 2026-11-10: KaeYoung's per-region eBay ceilings ported, none set (owner)

KaeYoung now holds its EU eBay searches to 160 a day (`EBAY_REGION_DAILY_CAP`, `meta.ebay.qregions`, a longer EU
empty recheck), so its calls follow its visitors. The owner's split brief (2026-11-10) keeps ScentCompare as it is: its
calls already go about 91% to the US (2,275 of 2,500 measured), the US first. The same code is here so the two engines
stay alike, with `EBAY_REGION_DAILY_CAP` and `EBAY_EMPTY_RECHECK_SCALE` empty: the planner behaves exactly as before.
The cap stays 4,800 a day.

## 2026-11-10: Heavy pages: lighter price rows on product pages

After the hub change of the same day, product pages were the heaviest left (ScentCompare up to 556 KB, KaeYoung up to
816 KB): the price table is drawn for six regions, and every store row carried two inline-styled thumbs buttons with
full SVG paths (StoreVote), a full cart SVG, long class strings, and its own copy of the row in the RSC payload for
each of its client islands (cart button twice, thumbs, link).

- `PriceRows` is a client component: each region's rows reach the page once as data instead of as a server tree.
  The quick view already drew it on the client.
- The thumbs and the cart icon are defined once per page (`IconSprite`, in the layout) and placed with `<use>`; the
  thumbs' inline styles are classes in `globals.css` (`.sv`, `.sv-b`, pressed state from `aria-pressed`).
- The row's repeated class strings are short component classes (`.pr-*`, the same Tailwind values).

Same look, compared side by side on desktop and phone, including a pressed thumb and a cart add. Same URLs, text,
links, titles, meta and JSON-LD. Result: ScentCompare product pages 556 to 372 KB at most, KaeYoung 816 to 481 KB.
Brand pages were left: they list every product of the house (Lattafa 345 tiles, 552 KB; TIRTIR 408 KB), already a
quarter of what they were this morning, and going lower would mean listing fewer products, which is a content change.

## 2026-11-11: the old EBAY_DAILY_CAP variable no longer reaches the eBay pass

The cap went to 4,800 in code on 2026-11-10, but that day's scheduled run still spent 2,500 of 2,500: the
repository variable `EBAY_DAILY_CAP` (2,500, from the site's first week) is passed to the step and can only
lower the cap. The workflows no longer pass it, so the code's 4,800 applies. To lower the cap again, set
`EBAY_DAILY_CAP` in the eBay step's `env` in `import.yml`.


## 2026-11-12: Paid rows easier to see, hubs and brands submitted to Bing (owner approved the site verdicts)

The 11-11 verdicts (KaeYoung RETHINK, ScentCompare pause (only the shared fixes here)) asked for slimmer hubs, a Bing submission and more visible
partner rows. Hubs were already cut on 2026-11-10 (196 to 256 KB skin-concern hubs, 88 to 238 KB ingredient hubs), so
that part stands; brand pages with 300+ tiles stay as they are (listing fewer would be a content change).

- Pinned eBay and Amazon rows with a price get a faint green or amber wash behind their existing outline and an
  "Ad · Paid link" chip; the partner buttons under "Big retailers that deliver" are filled (`btn-buy`) when paid.
  The "or A$X on eBay" line is a bordered pill, not a bare link. Same labels, same order, never counted as a store,
  the cheapest or a deal; commission still never sets the order. No pop-ups, no floating rails.
- The daily IndexNow ping now sends every non-product page the sitemap lists (hubs, guides, brands, notes, smells-like) as well as
  categories, posts and new products, still at most 1,000 URLs.

## 2026-11-12: The homepage and hero feature higher-priced products

Owner: promote the pricier items so a click earns more commission; cheap ones stay findable but are not featured.
The 2026-11-06 US$20 floor already kept the cheapest items off the front page, but on the real data it was too low: the median product is US$60, so US$20 left 87% of US products featured; US$75 keeps 4,838 of 11,027 in the US (AU 6,790, UK 2,087 at the local equivalents).
`HOME_MIN_MINOR` / `isHomeFeatured` / `homeFeaturedIn` (`lib/featured.ts`) set a higher floor on the cheapest in-stock
price in the region, per currency, about US$75 (fixed minor-unit table, never converted at runtime): the homepage rows
(Popular, Biggest savings, New arrivals), the hero pair, the share card and the eBay pass's homepage set read it. The
eBay pass's own US$20 floor (`isFeatured`) is unchanged. `/deals`, `/popular`, `/new`, sections, brands, search, blog
blocks and every product page still list everything. Store rows stay in price order, commission never ranks; URLs,
titles, meta and JSON-LD are unchanged.

## 2026-11-12: A tasteful festive layer on the holiday window (owner: "more festive again")

On 2026-11-08 the owner had the snow, glints, tree, candy cane, stockings and warm wash stripped ("the theme must match
the domain"); on 2026-11-12 he asked for it to be more festive again. Decision: accents only, inside the same window
(`lib/season.ts`, 1 November to 26 December by the visitor's date, `data-season="christmas"`), nothing from the list that
was removed.

- The home page's "The Holiday Edit" pill becomes a one-line gift-guide banner: a gift icon in `currentColor`, "Christmas
  gift guide" (a `<b>`, not a heading, so the h1/h2 outline is unchanged), a short subline from `sm` up, a 3px cranberry
  left border. Same link as before (the gift-sets post, else `/deals`); no URL, title or meta changed.
- A 3px two-tone hairline (cranberry then pine, a hard stop, no stripes) at the top of every page, from
  `html[data-festive] body::before`; the Black Friday strip and the pill take the same two colours through the
  `--xmas-red` / `--xmas-green` tokens (lighter pair under `data-theme="night"`). The site's own palette is untouched.
- ONE off switch: `CHRISTMAS_FESTIVE_LAYER` in `lib/season.ts` gates the banner markup and the `data-festive` attribute the
  CSS keys on. False, or 27 December, removes it all. `data-festive` is set by the existing boot script before first paint,
  so no layout shift. CSS only: no animation, image, font, request or client script beyond a few characters.
- `tests/season.test.ts` pins the layer and that motion, flakes, canvas, candy stripes, `url()` and palette overrides stay out.


## 2026-11-12: the festive layer is released urgently (owner)

The owner said to deploy the festive layer urgently once every site had it, so this merge carries `[deploy] [urgent]` in its subject: one production build now, instead of waiting for the next release. No other change.


## 2026-11-12: a calmer price table (owner)

The owner opened DexCompare and its quick view and said there was too much going on: too many colours, a colour per row. DexCompare's
rule now applies here too: the accent is for the one thing to press, green is for money (the best price), everything else is neutral.

`PriceRows.tsx`: the eBay, Amazon and "check" rows lose their tinted backgrounds and coloured borders; only the best in-stock store row is tinted (the savings green). The pinned marketplace rows keep their place above the stores, their "Ad" / "Paid link" label and a filled button; the best store row keeps its filled button; every other store button is a neutral outline.

Order, labels, links, tags, URLs, titles, metadata and headings are unchanged; commission still never decides order. Measure outbound
clicks per placement on 19 November against the week before: if the pinned eBay row's clicks fall, strengthen its button before
bringing any outline back.


## 2026-11-12: Jomashop is a search link in the US (Reddit feedback)

Three comments under the ScentCompare posts in r/Colognes and r/FemFragLab asked whether the discounters are compared
("Olfactoryfactory, The Perfume Spot, Jomashop, Fragrance Nevaeh, and Fragrancenet"), and one found Black Orchid 100 ml
cheaper at Jomashop. Olfactory Factory (1,184 prices) and The Perfume Spot (1,078) are already store rows; FragranceNet
is a search link; Fragrance Nevaeh is read daily but none of its 1,463 listings matches (1,439 carry no barcode, it sells
mostly decants). Jomashop's pages carry no product data, so it joins FragranceX and FragranceNet as an always-shown plain
search link, US only (`PARTNERS`, `always`). Unpaid, no price, never a store, the best price or a deal.

Testers stay out for now. The same commenter asked why: the import refused 62,356 tester and unboxed listings on
11 November across 230 stores. Showing them would need a barcode lookup for each (Shopify's feed has none) and proof that a
tester carries the boxed bottle's barcode, which we do not have. Decide it from that evidence, not from one comment.

## 2026-11-12: Amazon's row only with a real price

Owner: "we just want eBay and TCGplayer as the paid links at the top. That is why our revenue is declining." The pinned Amazon row is
drawn only when this build's Creators API lookup found the product's price (never the "Also check on Amazon" search row, never in
the quick view). `tests/paid-rows.test.ts` pins it.

## 2026-11-13: urgent release

Owner asked for every site to be released now: the unpriced-Amazon fix, Fetch as an ordinary store row and the blue TCGplayer button had been merged without a deploy marker. One build, via this commit's subject.

## 2026-11-13: the side rails are off; the ads are the strips inside the page

Owner: visitors looked down, the side banners "don't look as good" and spoil the site's look, so the eBay and TCGplayer (or Amazon) rails come off every site and the page column gets the side space back. The ads that stay are the horizontal strips inside the page and, on small screens, the phone dock (after a scroll, never on a product page). The rail code stays behind one constant (`SIDE_RAILS = false` in the rail component, or `SITE.sideRails` on MotorCompare): nothing is rendered or fetched while it is false, and the CSS that narrowed the column for them is gone. Measured before the change (Vercel Web Analytics, unique visitors, Oct 30 to Nov 5 against Nov 6 to Nov 12, the rails having shipped Nov 6): DexCompare 4,200 to 4,972 with bounce 57% to 43%; RiftCompare 3,399 to 3,179 (its fall was Oct 29, a week before the rails); OP Compare 1,123 to 1,016. The measure to watch next is clicks per placement for the strips, not visitors. Never re-add rails, a floating banner or a gutter ad without the owner.


## 2026-11-13: one native horizontal ad block in place of the side rails

Owner (ported from KaeYoung): the side rails are off, so replace them with ONE bigger, subtler ad block inside the page that looks like part of the site. `components/InlineAds.tsx` (the rails' data, `lib/side-rails.ts` and the static `/rails/<region>`, unchanged in shape) draws a full-column section in the site's own card, hairline and text tokens, a small muted "Ad" label, an eBay row first and an Amazon row second, up to ten larger tiles each (about six visible on a desktop, 150-160px pictures, a two-line title, the price) that scroll sideways on a phone. This is the owner's explicit exception to "no banner ads" (2026-10-30), written into CLAUDE.md and the public disclosure.

- One block per page, below the main content: the home page between sections (not the hero), the product page under the price table and details, every list after its grid (category hubs, popular, deals, new, brand pages). Never beside a buy button or above a price, never fixed or floating, no side space, no pop-up. The page's existing paid rows (pinned eBay and Amazon rows in the price table) are not strips and stay.
- Browser only like the rails: the section's height is reserved in CSS (`.inline-ad-empty`), tiles are fetched from `/rails/<region>` after hydration; nothing reads a cookie or header and no function was added (`tests/cost-rules.test.ts`). The rail columns, `RailSlot`, `SIDE_RAILS`, the sticky column CSS and the rail scroll CSS are deleted.
- New tags: `sc-<region>-inline-ebay-<ean>` and `ascsubtag=sc-<region>-inline-amazon-<ean>` (were side-ebay / side-amazon); the click event placements are `inline_ebay_<page>` and `inline_amazon_<page>`. Every link rel sponsored. Amazon tiles still carry no price and are never in an overlay. Never a store row, best price, deal or alert.
- The phone dock stays (eBay only), now phones only (below 768px; it showed under 1440px while the rails existed), and it yields while the block is on screen. Its tag is `dock-ebay`, derived from `inline-ebay`.
- Measure clicks per placement (`inline_*` against `dock_ebay` and the price table's pinned rows) a week after the next release, before changing the block. Never re-add rails or a second block without the owner.


## 2026-11-14: Product and brand pages say their prices in words; one offer in the Product block

Why. Search Console on 10 November showed ScentCompare with 333 pages "Crawled, currently not indexed", 298 of them
product pages: Google read them and passed. Measured on a build of the real data, a product page's only text of its
own was the answers inside the closed Questions list (about 1,900 characters on the Afnan 9pm page, none of it visible without opening a question); everything else a visitor could read was either on
every product page or a table of prices. A brand page had one sentence. KaeYoung runs the same engine, so both sites
get the same change.

What, all of it server HTML computed from `products.json`, `history.json` and `meta.json` (no script, no fetch, no
new page, nothing typed in, no currency converted):

- **Price summary** on every product page, under the price table (`components/ProductFacts.tsx`,
  `lib/product-facts.ts`): a paragraph (how many fragrance stores list it and where, the lowest in-stock price and store per
  region with the date of the check, the price per 100 ml / 100 g / oz, where stores disagree most, and what the
  lowest price has done since we first recorded it), then one row per region (lowest, highest, stores in stock, per
  unit). Where the same product comes in several sizes, "Sizes compared" lists each size's lowest price and price per
  unit for the visitor's region, links the other sizes and marks the best value when one size stands alone.
- **Computed questions** join the Questions list and its FAQPage block: how far stores' prices differ, the price per
  unit, the best-value size, and the last price change. Each appears only when the data answers it.
- **A price per unit is refused rather than guessed** (`unitOf`): volumes and weights only, never a set, a multi-pack,
  a refill, a name with two amounts or a count ("30 sheets": one store title that says 30 for one sheet would print a
  price thirty times too low).
- **The Product block carries one AggregateOffer in one currency**: the first region, US first, where a store can sell
  it today (`schemaRegion`). It listed one per region, up to six currencies in one block, which a results page cannot
  show as one price range. A barcode that starts with 0 is written as `gtin12`. Both blocks on the page are written through `JsonLd`.
- **Brand pages** end with "<brand> prices at a glance" (`lib/brand-facts.ts`): the most widely stocked product, the
  in-stock price range in the brand's three biggest regions, and the product its stores disagree on most (three or
  more stores in stock, a gap of 10% or more).

Result on the same build: the Afnan 9pm page goes from 1,899 to 3,699 characters of its own text (about 900 of them visible in the summary), 355 to 369 KB of HTML; Creed's brand page from 628 to 1,552 characters, 174 to 176 KB. URLs, titles, descriptions, canonicals, robots and the sitemap are unchanged; no
ad or paid link was added; the new text is not region-switched except the sizes table, which uses the price table's
own CSS classes, so nothing moves after load. `tests/product-facts.test.ts`, `tests/brand-facts.test.ts`.

Looked at and left alone: the sitemap tier (already a lean core of 300 products since 2026-11-07, and since the
2026-11-07 cull no listed product has fewer than three stores); the product page's links (20 to 36 followed internal
links each); ratings in the Product block (already only from our own reviews file, which is empty today).


## 2026-11-14: Product titles fit 60

Why. The 2026-11-06 `fitTitle` dropped the store count and the site name to fit, but never shortened the name, so on the
committed data (14,851 products) 51.1% of product titles still ran past 60 as rendered (median 61, longest 209), and
42 titles were shared by two pages (the same name under two barcodes, or the same name for men and women). Ported from
KaeYoung, where 99% ran past 60; the two sites use the same file.

What. `lib/titles.ts`, a pure function over the product data, read once for the whole catalogue through
`productTitle` in `lib/data.ts`. The first that fits 60 as rendered wins, in this order:

1. the full name with the site name: `<name> price: compare N stores`, `<name>: compare N stores`,
   `<name> price comparison`, `<name> price`, each followed by " | ScentCompare" (the 2026-11-06 order, unchanged, so a
   title that already fitted is the same);
2. the same without the site name (also as before);
3. new: the name shortened one step at a time: the house said twice ("Gentleman by Givenchy" under Givenchy, "4711 by
   4711"), the same size in the other unit ("100ml/3.4oz" keeps the size the data reads), filler ("Eau de Parfum
   Spray" keeps "Eau de Parfum", "in Manufacturer's bottle"), Eau de Parfum / Toilette / Cologne as EDP / EDT / EDC,
   then "for Men" / "for Women" / "(Unisex)";
4. new: a cut at words: the house, the last word that says what it is ("Parfum", "Cologne"), the size and anything in
   brackets stay, the words before that last word go, and "…" marks the gap.

Nothing is typed in: every word is the name's own, plus "price" and the store count. Titles are unique across the site
(ignoring case): when two pages land on the same title the older page keeps it; one whose name differs (often only "for
Men" against "for Women") takes its other cut, else steps back to its last richer title, past 60 if it must (6 pages);
one whose name says the same as the other's ends in its barcode's last four digits, " · …1234", as the size picker
already labels it. A size is never cut.

Result on the committed data: past 60 51.1% to 0.04%, median 61 to 56, shared titles 42 to 0 (50 barcode tails, 1,503
cuts); 7,617 of 14,851 titles change, the rest are as they were. Brand and section titles already fit and are unchanged.
h1, URL, canonical, description, robots and the sitemap are unchanged. `tests/titles.test.ts` (the same file as
KaeYoung's) pins the order and, on the committed data, at most 2% past 60, a median within 60, no shared title, every
title starting with its product's name and the size kept in 99%.

## 2026-11-14: The price rows' cart button says "Add to cart"

The owner, opening the price rows: "there needs to be an add to cart button ... right now, it just sends it to the site". The
cart button was already on every store row, but as a bare grey cart icon on a computer (lost on the tinted best-price row) and
as small coloured text on a phone, so it read as decoration. `CartAddButton` now carries its words by default ("Add to cart",
"In cart" once added; "Add" beside the icon below 640px where a row has no room), with a firmer neutral border, and the phone's
text button (`inline`) is drawn as a bordered button (`cart.css`). Neutral, never a new colour: the buy button stays the one
filled action and the calm three-colour rule holds. Nothing else moved: which rows can be added (open store rows, eBay and
Amazon with a live price; never a marketplace or a search row), the line's buy link and its affiliate tag, the row order, the
buy button and every placement are unchanged. A caller can still ask for the bare icon (`label={false}`).

## 2026-11-14: Every page brought up to the home page's look (owner: "make all the other pages more aesthetic as well")

The home page's language is the spec: the pastel-wash page header, Fraunces headings on one scale, white cards with hairlines,
40px round controls, the brand colour only for the one thing to press and green only for money. What changed, per page type
(the same change on KaeYoung and ScentCompare, each in its own colours):

- **Product pages.** On a phone the photo is smaller (200px plate) and Share sits on the brand line, so the price card starts
  about 100px higher; the h1 is a little tighter. A store's name wraps to a second line instead of being cut ("Pasteur Pharm…").
  The method note under the price table ("Prices are what each store's own site showed…", with its basket link) is folded into
  a native `<details>` ("How these prices are checked"): still in the server HTML, one tap away.
- **List, brand, category and search pages.** The filter bar is one control height (40px) and one shape, in an even two-column
  grid on a phone instead of a ragged wrap. Search holds its results' room from the first paint (layout shift on a desktop
  0.19 to 0.03), and a search with no result says so in words and offers a way on: clear the filters, the five biggest brands,
  Popular.
- **Guides, posts and static pages (about, terms, privacy, contact, disclosure…).** `Prose` is no longer a card: one article
  measure (68 characters), one heading scale, styled lists and links (`.article-body` in `globals.css`, touching only
  unclassed elements). The page header is tighter on a phone, its line held to 62 characters. Breadcrumbs stay on one line, the
  last name cut with "…" (the whole name is still in the HTML and the BreadcrumbList).
- **Blog post step cards (KaeYoung).** On a phone the price goes under the product's name instead of squeezing it to a
  quarter of the width.
- **404.** The same h1 and line, plus the site search and four ways back (home, Popular, Deals today, All brands).
- **Shared.** Every product photo sits on one light plate (`.plate`): on the night theme the old white-to-grey gradient ended
  in the page's dark grey and read as a smudge. The home hero's creators badge is the inline pill at every width (from `md` it
  sat on the "Popular in the US" heading). Pager links and Share are 40px tap targets. Filled rose or blue controls with white
  words on the night theme (region chips, the pager's current page, a creator's tip button) take the page's dark colour, as
  `btn-buy` already did (white on the night accent read 2.5:1).
- **KaeYoung's day accent** is a shade deeper, `208 56 114` (was `222 72 126`): white button words on it read 4.7:1, they read
  3.9:1. Same hue; every button keeps its place, words and fill.
- **ScentCompare only.** The search page's line spoke of "snail or centella" (KaeYoung's); it now names houses, perfume names
  and barcodes. The footer's and the creators pill's lower-case starts are capitalised.

Nothing paid moved: no paid link, pinned eBay / Amazon / partner row, ad block, affiliate tag or placement name was added,
removed, reordered or reworded, and store rows stay in price order, so the 19 November clicks-per-placement recheck is
unaffected. No URL, redirect, title, description, canonical, robots, Open Graph, JSON-LD or h1 changed: checked on ten sampled
pages per site, server HTML of `main` against this branch with scripts off (same metadata, structured data, h1, internal links
and paid rows in the same order with the same words and hrefs; the only text differences are the added summary line, the 404's
links and, on ScentCompare, the capitalised words and the search page's line). No new font, library, client script, data read
or revalidate. Left as they were: the home page's structure and the "How it works" tints, the price rows' "Add to cart" size
(owner, today), the store thumbs' size (owner's call), and ScentCompare's guide-page shift on a phone while Fraunces loads
(0.14 on `main`, a font-swap re-wrap of the h1, not from this change).

## 2026-11-14: Review of the day's design pass, and two small finishes

An independent review of the "every page up to the home page's look" pass, `main` against the commit before it (fixture
build, ten page types at 390×844 and 1440×900, day and night): no horizontal overflow, no new console or hydration error,
no new text under 4.5:1, focus still drawn, no animation running under reduced motion, layout shift no worse than 0.04 on
any sampled page. Server HTML of every prerendered page compared with scripts off: titles, descriptions, canonicals, robots,
Open Graph, JSON-LD, h1 and h2 identical; no internal link or indexed word lost (ScentCompare's search page, `noindex`,
lost only the copied "snail or centella" line); paid links in the same order with the same hrefs. Sitemaps list only
indexable 200 pages, robots.txt blocks only `/api`, `/admin`, `/search` and query strings, and an unknown product 404s.

Two finishes, both page styling only:

- **Shared page components inside an article** (how we pick stores, list your store) style their spacing inline and relied
  on the old Prose card for their list markers. With the card gone their bullets and the numbered "How it works" steps
  disappeared. `.article-body` now gives any unclassed list its disc or number and any unclassed h2 the heading face.
- **Home page "How it works" text** was soft grey on the pastel tints at 4.3–4.5:1; it is the ink colour at 75%, over 4.5:1
  on every tint in both themes. Same words, same blocks.

No paid link, placement, URL or metadata changed, so the 19 November clicks-per-placement recheck is unaffected. Left as it
is (money, owner's call): KaeYoung's outlined "+ Add to cart" in the cheapest row reads 4.2:1 on its green tint.

## 2026-11-14 — Product pages no longer run the whole "smells like" scan (Vercel cost cap)

Vercel's billing put ScentCompare's Fluid Active CPU at the top of the team on 13 Nov ($0.67 a day), and Observability
showed `/product/[slug]`: 1.9K invocations, 3 h of Active CPU in 12 h. The page's "cheaper scents that share its notes"
link called `smellsLikeForProduct`, which built the full index behind `/smells-like` (250 references × ~9,400 scents,
`allNotes` rebuilt for every pair): ~11 s of CPU on every cold function instance. Now the scan builds each scent's note
set once, scans only the scents that share 3+ notes with a reference (a note → scents index, in the same order), checks
the per-ml saving before the overlap, and a product page computes only its own reference (`smellsLikeFor`). The maps in
`lib/data.ts` also append in place instead of copying the list on every product. A cold product page now spends ~0.5 s
here; the `/smells-like` pages and every product's link are byte-identical to before (checked against the full output).
`tests/smells-like.test.ts` fails if the product lookup calls the full index again.

## 2026-11-16: A small unpriced "Also on Amazon" line under each region's price table

The 2026-11-12/13 rule (Amazon row only with a real price) took Amazon buy clicks to zero on every site from 13 Nov (Amazon's own reports fell
with them), because almost no row has a live API price. Not a row: `AmazonAlso`, one line under a region's table on the product page, only where
Amazon's own listing was matched to this exact barcode (committed ASINs), unpriced, labelled paid, hidden when the priced row shows, never the
quick view, never ranked, best, a deal or an alert. Placement `also_amazon`. Read Amazon clicks per day against 7-12 Nov.

## 2026-11-16: The native ad block on guide pages

Amazon clicks fell to zero on 13 Nov (the priced-only rule), and the guides were the one content page without the page's single native
ad block (`InlineAds`: an eBay row and an Amazon row of tagged tiles, no price, browser only, height reserved). One block, after the guide's
content, once a page; same rules as everywhere (rel sponsored, never in the dock, never counted as a store). `tests/guide-ad-block.test.ts`.

## 2026-11-16: urgent release of the "Also on Amazon" line

Amazon clicks were about 0 a day since 13 Nov. The owner approved one urgent production build (subject carries the urgent marker) so the unpriced matched line goes live now instead of waiting for the next daily release. One build, no previews.

## 2026-11-17: "Check on Amazon" is a row again, an ordinary last one

Owner: "even if there are no Amazon prices available, we should have an option to check on Amazon in our price rows." With no live
Amazon price `priceRows` adds an unpriced Amazon row (brand amazon, `check`: the item's own page where the daily ASIN pass matched this
barcode, else the tagged search) at the END of the store rows, on the product page and in the quick view. Never pinned, ranked, the best
price, a deal or an alert; a priced Amazon row still pins. It replaces the 2026-11-16 line under the table (`AmazonAlso`, removed).

## 2026-11-17: URL freeze, and no surprise navigation

Owner, from the Grok growth report (item 5): URLs are frozen and nothing navigates a visitor unasked. A repo-wide check found no
pop-under, no `window.open` on load, no cross-host redirect and no interstitial here. Rule added to CLAUDE.md: no mass path change
without a redirect map that 301s every old URL, agents never flip hosts (the one change in force is DexCompare to dexcompare.io), and
the only automatic navigation is a same-host market choice.

## 2026-11-17: Fiverr first-time-shopper review of DexCompare, applied here (owner)

The owner bought a professional first-time-shopper QA review of DexCompare and asked for every finding that generalises to reach every site.
Applied here (the full reasoning is in DexCompare's DECISIONS.md, same date):

- **Cart hand-off:** the cart drawer opens with "You pay each store on its own site. We never take payment." (normal-size text, first thing in the
  drawer); "Total before postage" became "Estimated total (before postage)"; the add button's tooltip says you pay at the store. The label stays
  "Add to cart" (owner, 2026-11-14: a literal "Add to cart" on every row).
- **The quick view sets the tab title and description while it is open** and restores them on close (the tab used to keep the list's title).

## 2026-11-18: The quick view shows "Smells like"

The quick view's static JSON (`/q/<slug>`) now carries `smells`, the headline notes in one line ("bergamot + jasmine + vanilla"), read from `notesOf` and `headlineNotes` (the same agreed notes as the product page's panel, so nothing is guessed or added from outside). The panel draws it under the name only when present. No new data, no new request, no paid row touched; the file stays a build-time static JSON. Site loop backlog item 3, first half (the note filter on section hubs is still unbuilt).

## 2026-11-18: cart checkout opens every store or none (owner)

Checkout (`openAll`, `src/lib/cart-checkout.ts`) opens one blank tab per store inside the click, and only when every one opens does it send each to its store's own tagged link. If the browser refuses any, it closes the ones that opened, visits nothing, and the drawer shows the allow-pop-ups steps and a "Try again" button. Before, the first store opened and the rest were refused, which left the visitor with one tab. Chrome 157 on dexcompare.io and on url-opener.com (the owner's model, which does the same close-and-ask) both give one tab until pop-ups are allowed for the site; with them allowed, all open. No browser API grants that permission from a click, so the steps stay.


## 2026-11-18: Home pages rank items by demand (owner: "the most popular items should be on the homepage in that order")

The owner wants every site's home page to lead with the items most likely to earn a click, revenue and a purchase. Each home list
(shelf, grid, picks, deals, pre-orders, popular cards) is now ordered by `src/lib/home-rank.ts`, the same pure file in every repo:

- **Demand**, real numbers only: each item's product page views and buy clicks, last 28 days plus the last 7 again (recent counts
  twice), from Vercel Web Analytics through RiftCompare's public `/api/demand/<site>` (`src/lib/analytics/item-demand.ts` there; top
  100 product pages a window, `buy_product` events by product where a site sends them). A buy click weighs 20 views. Log scale, so
  one runaway item cannot take the list.
- **Value**, from the item's own facts: in stock and at how many stores, a paid row with a price, the price (commission is a share of
  it, on a soft curve), a release in the last 30/90 days or an open pre-order, a price under its usual.
- `score = value × (1 + log(1 + views + 20 × clicks))`.
- **Safe fallback:** under 30 views and clicks across a list, demand is ignored and value alone decides; equal scores keep the list's
  old order. `NEXT_PUBLIC_HOME_RANK=off` (Vercel variable) turns it off without a code change.
- **No feedback loop:** the 4th slot, and every 8th after, goes to the best-valued item with no demand yet, so a new item is seen
  before it can be clicked; the 7-day weight lets a leader fall when it stops being clicked.
- **Data path, no database:** the daily data job runs `scripts/pull-demand.sh <site> <file>`, which commits the demand file to
  `main` with no deploy marker (it rides the release). That file's git history is the log of what the ranking saw each day.
- Heroes stay words, search and ways in (owner, 2026-11-13): the ranking orders the lists, it adds no product to a hero.
- Measure: buy clicks per visitor sitewide and on home pages, the week before (11-18 Nov) against the two weeks after the release;
  a demand file under 30 views for a list means that list ran on the fallback and is read apart.
- Here: the home page's deals and "popular now" rows rank a 24-item pool by `/product/<slug>` views and value and show 8; "new in" stays newest first. Site key `sc`, written into the daily import's data commit.

## 2026-11-18: Phone bottom nav, opt-in first (owner)

The owner tried TCG Prices' bottom nav on his phone ("looks good … a bit of lag") and asked for it on every site, smoother.
This is that bar (`src/components/BottomNav.tsx`, the same file on every site that has it; this site's tabs and switch in
`src/lib/bottom-nav.ts`): Home, Search, Deals, Cart, Menu. Below 768px only, browser only (nothing in the server HTML, so SEO, the first paint and CLS are
untouched). It sits flush at `bottom: 0` and moves on `transform` alone; it never measures the address bar (the cause of
RiftCompare's deleted bar, 2026-09-18). The scroll handler reads `scrollY` and writes two attributes, nothing else: no layout
reads, no React re-render, no backdrop blur (each repaints every scroll frame on a phone). It hides on scroll down, returns on the
first 4px upward flick, and stays away while zoomed, typing, over a dialog, the menu or the open cart, over a buy bar, and over
any Add to cart button in its strip. The phone ad dock yields while it shows (`html[data-bottomnav]`): one bar at a time.
The menu tab clicks the element marked `data-bn-menu`. `BOTTOM_NAV` is the switch: "optin" (only `?bn=1`, kept in
localStorage) until this site passes the phone tests, then "on"; "off" is the rollback. `?bn=0` always opts a visitor out.
`tests/bottom-nav.test.ts` pins all of it.

## 2026-11-18: Phone bottom nav on for everyone (owner)

The opt-in build passed the phone tests (iPhone SE, Pixel 7, Z Fold cover: flush to the bottom, hides on scroll down, returns on
scroll up, hidden while typing, zoomed, over the cart or menu, never over Add to cart, CLS 0, no slower scrolling) and was checked
live with `?bn=1`, so `BOTTOM_NAV` is "on" (the owner asked for the bar on every site). `?bn=0` still opts a visitor out, and "off"
is the rollback. It ships with the next daily release, not its own build.

## 2026-11-18: Feedback asks: "Was this page useful?" in the footer, a /feedback page, counted by the daily triage (owner)

The owner: "We need more feedback so can we find a way to get more". One RiftCompare visitor's note (sort the movers by %
gain or loss) became a feature the same day, but across the network three weeks brought about 58 star ratings and fewer than
ten written notes. Rift's own record also holds "too many popups asking for my opinion", so every ask here is inline.

- `components/FeedbackAsk.tsx` (the same file on every site): one line at the top of the footer, "Was this page useful?
  Yes / No". The tap is sent at once (a vote alone counts); only then does an optional "What would make it better?" box
  open. Never a pop-up, nothing fixed or floating, hidden for the rest of the visit on a page already answered, and in no
  quick view (the Dex / MTG quick-view A/B, 20 Nov to 3 Dec, is untouched).
- `/feedback`: the full form (an idea, something wrong, something missing) and "You asked, we built it", the changes
  visitors' notes have led to; add a line there when a note leads to a change. noindex, linked from the footer and the menu.
- Both post to `/api/report` as kind `feedback` (`lib/reports-github.ts`). A note is an inbox file like any report; a bare
  vote is `votes/<site>/<day>/<time>-up|down-<rand>.json`, counted from its file name by RiftCompare's daily *Reports
  triage*, which now prints a 7-day feedback table per site and flags every note for a look. No email address is asked
  for or kept: the thanks shows the site's inbox for anyone who wants a reply.
- This site had no `reports` branch of its own (its report and feedback forms could not save), so its reports now file
  on RiftCompare's (`SITE_REPOS`: `Specifxx/TCGEmpire`, under `inbox/<site>/`), where the triage already reads.
## 2026-11-18: an eBay or Amazon row may carry the lowest price (owner)

The owner withdrew "eBay and Amazon are never the best price": a row that is genuinely the cheapest says so, whichever row it is. In
`priceRows` (`components/PriceTable.tsx`) a priced eBay or Amazon row strictly under the cheapest in-stock store, and not more than 25% under it
(`BEST_MAX_UNDER_STORES`: that is a wrong product, not a deal), takes the highlight and "Lowest price"; the cheapest store then loses its tint
and keeps "Lowest store price". Row order is unchanged (eBay, Amazon, other affiliate rows, then the stores). The alert feed, deals, JSON-LD and
list tiles still use the cheapest STORE price (alerts and structured data are not promises about an ad's price). Unpriced "Check" rows never win.
`tests/best-price-paid-rows.test.ts`. Disclosure and "How we pick stores" copy updated.

## 2026-11-18: the Amazon button is amber, and the quick view's "See full page" is a real button (owner)

Decision (owner): the Amazon row's button, priced and the unpriced "Check Amazon" search row alike, in every price list and quick view, is
Amazon amber (`.btn-amazon` in `globals.css`: #F5A524, hover #DC8A0B, 1px #B7791F border, dark #111 text in both themes) so it reads as
different from the site's own buy button and from eBay's. Only the colour changed: link targets, `rel="sponsored"`, tracking, the "Ad" and
"Paid link" labels, row order, prices, badges and the Cheapest logic are as they were. The quick view's pinned bottom link is now a button at
least 44px tall reading "See full page: price history and details" (it was the same link, slightly smaller, with shorter copy); it stays one
button, not two. `tests/amazon-button-quickview.test.ts`.
## 2026-11-18: Share for a deal (owner)

Owner: "share this link and get a free deal … it's all free, but we'll give you something else to look at if you share", for every
site. `ShareThanks.tsx`: half of browsers (`share_arm` in localStorage, `pickShareArm`) see "Share · get a deal" on the share
button; after a share completes (share sheet or copied link) a small card opens under the button, on the visitor's own tap and
closed with ✕, pointing to `/deals`. Nothing is withheld or gated; the other half is the control. Events `share { medium, arm }`
(two properties, Vercel's limit) and `share_unlock { medium }`. Read the share rate per arm after two weeks; keep it only if it
raises sharing.

## 2026-11-18: the amber of the Amazon button is not Amazon's own orange

The first cut used #FFA41C, which is Amazon's brand orange. Amazon's Associates agreement bars styling that could pass for Amazon, so the button is now a distinct, calmer amber (#F5A524, hover #DC8A0B, border #B7791F, dark text #111): still clearly different from the site's normal buy button, not Amazon's colour.
## 2026-11-18: The cart A/B: half of the visitors see no cart

Owner, 2026-11-18: "I never intended the cart to be like a very big feature … we cannot sustain click leaks." On OP Compare the
share of visitors who clicked a buy link fell from 20-31% (1-13 Nov) to 11-12% on 14-15 Nov, the day a labelled "Add to cart" went
on every price row, with visitors flat (Vercel); OP Compare and Compare Empire have the cart switched off. Here it is a test:
`cartArm()` in `lib/cart-list.ts` puts each visitor in localStorage `cart-arm` "on" or "off" (50/50; storage that fails is "off").
The "off" arm sees no Add to cart button, and no header or bottom-nav cart unless its cart already holds lines. Every `buy_click`
carries `cart_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm (the arms are equal halves of visitors). Keep the cart
only if the "on" arm is not lower; otherwise `cartArm()` returns "off" for everyone. Not on Dex or MTG Compare (their quick-view
A/B runs to 3 Dec).

## Deals page: share button and its own link preview (owner, 2026-11-18: "we need more shareable artefacts")

`/deals` gets a share button (medium `deals`, `utm_source=share&utm_medium=deals`) and `src/app/deals/opengraph-image.tsx`:
the guide card's look (`lib/og/guide-image.tsx`) titled with the page's own title, five rows of the biggest gaps between
the cheapest and the dearest store for the same product in the default region, from `dealsIn` (or, on a thin day, the
same `shareRows` rule over every product with two stores up). A static route drawn at the day's build, like every page.

## The weekly Hot 100 at /hot-100 — 2026-11-18

**What.** `/hot-100`, prerendered like every page, one chart per region (CSS shows the visitor's, `.rp-XX`): the products whose
cheapest orderable price rose most over the last seven days, biggest first, up to 100, each with its place on the chart seven days
earlier (▲ / ▼ / New). Pure `lib/hot100.ts` over the committed `history.json` and today's products. Two or more stores sell it in
the region today, a rise of 1% to under 50% (a bigger jump is a store selling out). A short week is the Hot 37, never padded
(RiftCompare's Hot 40 rule). Link preview: the site default for now.

**Why.** Owner, 2026-11-18: one stable URL per site to post on Reddit once a week as a link and title (tagged
`utm_source=reddit&utm_medium=social&utm_campaign=hot100-<site>-<date>`). Rides the daily release. `tests/hot100.test.ts`.

## 2026-11-18: The product 301 map is sticky, so a product that leaves the catalogue never 404s

Search Console listed 806 product URLs as "Not found (404)" on 18 Nov (crawled 14 Nov). They were products that fell out of
the merge entirely (fewer than two stores anywhere), so they were neither listed nor in `culled.json`, which the import rewrote
from today's merge only. That breaks the URL freeze ("an old URL never 404s") and throws away pages Google had indexed.
`stickyCulled` (`lib/focus.ts`) now keeps a 301 target for every product URL ever published: today's culls, yesterday's map,
yesterday's listed products that are gone, and every slug in `state/slugs.json`, its category read from the slug's own words
(`categoryOf`). A product listed again leaves the map and is a live page at the same URL. The map grows from ~25,400 to ~27,400
entries (1.7 MB). `tests/focus.test.ts`. Same change in KaeYoung.

## 2026-11-18: The dock A/B: the phone ad dock stays up above the bottom nav for half of the visitors

Owner, 2026-11-18: "right above the nav bar, we should have those ads show up … very, very visible for mobile phone users." Since
the phone bottom nav went on (18 Nov) the eBay/TCGplayer dock (`AdDock.tsx`) yielded to it: one bar at a time, the dock only while
scrolling down. `dockArm()` in `lib/dock-arm.ts` puts each visitor in localStorage `dock-arm` "on" or "off" (50/50; storage that
fails is "off"). "On": the dock no longer yields to `html[data-bottomnav]`; it is lifted 57px (the nav's height) with `translate`
while the nav shows, so both bars are visible and neither covers the other (dock 64px + nav 57px, about 15% of a phone screen,
under Better Ads' 30% line). Every other dock rule stands: never on the first screen or a product page, yields to other ad units,
the footer, dialogs and the keyboard, ✕ for the visit, labelled Ad, rel sponsored. "Off": unchanged. Every `buy_click` carries
`dock_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm. EPN's Network Agreement (Exhibit A §1.4, §2.5) puts any
promotional method it does not expressly permit under prior written approval; the dock has run since 2026-11-06, this changes only
when it shows. Not on Dex or MTG Compare (their phone A/B runs to 3 Dec).

## 2026-11-18: A plain store's best price gets a small "Best price" tag, not the green highlight

Owner, 2026-11-18: when the cheapest row is just a store that pays us nothing, do not colour it green (green ground and edge, bold
green sub line, accent price, buy-coloured button) because the loudest row on the page should not be the one that earns nothing.
`priceRows` (`PriceTable.tsx`) now marks that row `plainBest`: a small neutral "Best price" chip (`BestTag.tsx`) and the price in
the normal ink, with an "i" hint (title, aria-label, tap-to-show line on a phone) reading "Prices and stock change: also check
eBay", shown ONLY when the list has an eBay row, and naming only rows it has; it never says eBay is cheaper. When the cheapest row
is an affiliate or paid row (eBay or Amazon winning, or a store that pays us) it keeps the full highlight exactly as before.
Same on the product page and the quick view (one `PriceRows`). Unchanged: row order, sorting, `rel="sponsored"`, tracking, labels,
the hero price box (already neutral), deal and price-drop badges, JSON-LD, feeds, alerts. `lib/best-tag.ts`,
`tests/best-price-tag.test.ts`. Verdict: paid clicks per 100 buy clicks before and after (`buy_click` events, `source` paid or
not), because the green on a non-paying store was pulling clicks from our paid rows.

## 2026-11-18 — The bottom nav is a floating pill, and closing the cart gives it back

Owner, 2026-11-18: "after you open the cart and then you close it, the little bottom navigation disappears", and the nav should be
"the little football field kind of shape … floating above the bottom a little bit" (Catchback's), with the eBay / TCGplayer ad dock
sitting on top of it.

- **The bug.** A header that mounts the cart button twice (desktop and phone copies) mounted two `CartDrawer`s. Only one draws, but both
  ran the scroll-lock effect: the second saved the first's `overflow: hidden` as "previous" and put it back on close, so the page stayed
  locked and `BottomNav` (and the ad dock) read it as an open dialog forever. Now only the drawer that draws locks scroll or checks
  live prices (`mounted` in both effects). Sites with one header button never hit it, but carry the same guard.
- **The pill.** Geometry only, colours stay the site's own: 12px from each side (at most 460px wide), rounded ends, a soft shadow, and
  `bottom: var(--bn-gap)` where `--bn-gap` is `max(8px, safe-area − 14px)`, so it floats above the home indicator without the old full
  safe-area band. `--bn-h` (54px) and `--bn-space` (height + gap) are on `:root`; the stacked ad dock, nudges and toasts sit
  `var(--bn-space)` + a small gap up, and the body's bottom padding follows it. Hidden, it slides fully off-screen (transform only, CLS 0).
- **Measured** (local build, dock stacked): Pixel 7 412×915 nav + dock take 129px (14.1%); iPhone 15 393×852 with a 34px safe area
  143px (16.8%); iPhone SE 375×667 129px (19.3%); the old flush bar took about the same plus the full safe area.

## 2026-11-19: Index only the core and what search already finds; fewer links on every page; who runs the site

The November core update took ScentCompare from ~480 impressions a day to ~15 (12 Nov). 14,659 near-identical product pages
asked Google to index them; in 56 days Google showed 651 and only 19 earned a click or 10+ impressions. Now a product page
asks to be indexed only when it is in the prebuilt core (the 500 most widely stocked, `prebuiltProducts`) or Search Console
shows people finding it (`data/public/search-demand.json`, written by the import from the `demand` branch's gsc-pages.json:
a click or 10+ impressions in 56 days). Every other page stays live, linked and `noindex, follow` (`asksToBeIndexed`,
`productIndexed`). A page that starts earning impressions returns on the next import.

The footer listed every section, seasonal sale, blog post and side project on every page; it now lists nine links
(who runs the site, how it is paid for, how we pick stores, stores, guides, blog, contact, privacy, terms). The header
menus carry 8 houses and 8 notes (was 14 and 14).

`/about` and `/disclosure` now say who runs ScentCompare (co-founders Bill and George, no outside owner or sponsor), that AI tools
help write the code and guides from the day's store prices, and what the price guides cost to run (about A$790 a
month, our own books, 30 days to 15 November 2026). Owner, 2026-11-19: "be very clear how we make money, how much the site
costs us to run".
## 2026-11-19: a failed store's prices are carried for 72 hours, not forever

A store that failed to read kept its previous offers so one timeout would not drop a product under the two-store rule.
That carry had no end: each run copied the last file's rows forward, so a store blocked for days kept showing its old
prices "in stock" (ScentCompare, 18 Nov: 104 offers from two stores failing for up to 6 days, 13 of them the cheapest row)
under a page that said "Checked today". Now every store records its last good read (`lastOkAt` in `meta.json`), and its
offers are carried only while that read is under 72 hours old (`src/lib/import/carry.ts`, `tests/carry.test.ts`), the
same limit the card sites use. A store with no known good read is never carried. The import also pushes a store's
listings with a loop, not a spread: a store with 100k+ variants overflowed it ("Maximum call stack size exceeded",
three MotorCompare stores unread since at least 14 Nov). The home page's "Checked … ago" is now corrected in the browser
(`LiveAgo`): worked out at build, it froze for the whole release.

## 2026-11-19: fonts through next/font with display "optional", and a hero that slides instead of fading

Speed pass before Google's core update ends (owner, 2026-11-18: "speed and mobile"). Lighthouse mobile on the live pages
measured layout shift 0.07 to 0.13: the text was laid out in the fallback face, @fontsource's `font-display: swap` then
dropped the web font in, the lines re-wrapped and everything below moved. The fonts are now the same latin variable files
bundled in `src/app/fonts` (OFL) and loaded through `next/font/local`: preloaded, drawn first in a fallback sized to
match, and `display: "optional"`, so a face that is not there in time is never swapped in under a reader. The card
sites made the same choice for the same reason. Only the latin subset ships: other scripts use the fallback face.
The home hero's entrance (`.mo-enter`, where the site has one) also no longer fades from opacity 0: a browser does not
count an element as painted while it is invisible, so the fade held the largest paint back ~1.1 s
(`tests/hero-lcp.test.ts`).

## 2026-11-19 — A calmer home page on a phone

Owner, 2026-11-19: "way too much going on in the mobile version of the home page". Below md the home page is now the
headline, one line and the gift link; then the categories, the popular shelf and the savings shelf of the visitor's region,
each ONE sideways row (`rail` on `TileGrid` / `CategoryGrid`, `.phone-rail` in globals.css); the ad block, brands (one
sideways row) and the questions. The creators pill, region chips, second search box, count chips, the two hero products,
"New arrivals", "How it works" and the guide list show from md up only: the header already carries the search, the
categories and the region, and the menu and footer reach the rest. Measured on a 390px phone: about 10,500 px tall
before, about 4,200–4,500 after. Layout only: the server HTML, URLs, titles, headings and structured data are the same at
every width (Google's core update was still rolling out), and the desktop page is unchanged. Before adding a block to
the phone home page, say what it replaces.

## 2026-11-19: The dock A/B ends: the phone ad strip sits above the bottom nav for everyone (owner)

The owner, 2026-11-19: "I want it for all the sites, so people have like an ad on their phone right there." The dock A/B of
2026-11-18 (`lib/dock-arm.ts`) ends early with its "on" arm for every visitor: the eBay (and, where the site has it, TCGplayer) dock is
stacked just above the phone bottom nav whenever it shows, instead of taking turns with the nav. Its own rules are unchanged: after a
scroll, labelled "Ad", ✕ for the visit, never Amazon. `dock_arm` on buy_click now always reads "on".

## 2026-11-19: Search-engine-first audit after the November 2026 core update

Google's core-update guidance asks whether a page exists mainly to help people or mainly to catch a search, and names
content "spread across a large network of sites" and re-dating pages to look fresh as warning signs. What changed here:

- **Seasonal sale pages.** The same template put Boxing Day, January sales and Lunar New Year (and Valentine's Day where
  a site has it) pages on every Compare site, indexed all year, each listing the same deals as the Black Friday page.
  `saleIndexable` in `lib/sale-seasons.ts`: Lunar New Year and Valentine's Day pages are never indexed, Boxing Day and
  January sales only from three weeks before the homepage links them until a week after they end; out of season they are
  noindex, follow and out of the sitemap (`withoutOffSeasonSales`). The URLs stay live all year (URL freeze).
- **Product FAQ.** "Where is X cheapest in <region>?" was one question per region, the same sentence reworded for each
  country. It is now one question whose answer names every region.
- **Honest sitemap dates.** About, methodology, store-listing and similar prose pages no longer carry a lastmod of the
  latest import: their words do not change with prices.

Black Friday and Cyber Monday pages are unchanged (in season). Judge the effect on 1 to 8 Dec against 3 to 9 Nov.

## 2026-11-19: Homepage products get eBay and Amazon first; Amazon waits out a rate limit

Owner, 2026-11-19: "all the items on the homepage … they're the priority items and they must get eBay quota and they must
have eBay prices and Amazon prices first." `lib/home-shelves.ts` is now the one list of what the homepage shows in a region
(the hero's pair and the Popular, Biggest savings and New arrivals shelves); the page, the eBay plan, the Amazon ASIN search
and the build's Amazon price fetch all read it. Before, the eBay plan's tier 0 rebuilt the shelves its own way (unranked
popular, deals and new), so it could differ from what visitors saw.

- **eBay.** Tier 0 is the homepage's own list, searched every day found or not (`EBAY_EMPTY_RECHECK_DAYS[0]` 2 → 1). About
  120 pairs a day of 4,800. Measured 19 Nov: every homepage pair in every eBay region was already searched; local listings
  exist for US 21 of 24, UK 13/25, AU 7/25, CA 4/23, EU 2/25. Coverage there is limited by local sellers, not calls: every
  one of the 42,908 eligible pairs was searched in the last 13 days.
- **Amazon ASINs.** Homepage products are searched first in each region, and a homepage miss is retried after 7 days
  (`RECHECK_HOME_MISS_DAYS`), others after 30.
- **Amazon prices at build.** Homepage products first, and `AMAZON_BUILD_CALLS` 30 → 60 (600 products a region, about 35
  seconds more build a region with ASINs). US had 1,947 ASINs and priced only 300.
- **Rate limit.** A 429 used to end the region for the run: on 18 Nov the US search stopped at its first call (the US
  credential is one request a second for every site's runs together). It now waits 3, 10 and 30 seconds and tries again
  before giving up (`RATE_LIMIT_WAITS`, `lib/amazon-creators.ts`).

## 2026-11-19: eBay rows take overseas sellers who ship to the shopper

Owner, 2026-11-19 (decision card: "Yes, every region"; "coverage is the most important"). Measured that day: every
eligible (product, region) pair had been searched in the last 13 days, yet only 14% of searched pairs in Canada, 22% in
Australia, 23% in the EU and 38% in the UK had a row, against 71% in the US. Homepage products: AU 7 of 25, CA 4 of 23, EU 2
of 25. The limit was the local-sellers rule (2026-10-31, from WargameCompare visitors' complaint about overseas postage),
not the 4,800 calls.

`ebayPick` now keeps any seller the search returns (it already asks eBay for delivery to the region and prices in its
currency), except China and Hong Kong, still only with postage eBay states and priced delivered, so the postage complaint
is answered by the price itself. A seller outside the region is recorded (`EbayPick.c`) and the row says "New, ships from
the US, incl. postage". Pairs searched empty on or before 18 Nov (`OVERSEAS_SELLERS_FROM`) are due again as the oldest
checks, homepage products first: about 27,600 pairs at 4,800 calls a day, so roughly a week. Read the coverage per region
on 26 Nov against the 19 Nov numbers above, and eBay clicks per region against 12 to 18 Nov.

## 2026-11-19: The one ad block on the pages that had none

Owner, 2026-11-19: ScentCompare is now the focus site, so monetise its traffic. The rules of 2026-11-13 stay (ONE native
block per page, below the content, labelled Ad, never beside a buy button or above a price, browser only, height reserved).
Search, Black Friday, notes, smells-like, Hot 100 and blog posts had no block. Each now carries `InlineAds` after its
content, the same as the lists, guides and product pages. No new ad type, no second block, and no pop-ups.
## 2026-11-19 — Accounts, Premium and alerts

**Owner (2026-11-19):** "we want accounts for every single one of our compare sites now", with a Premium "like Rift Compare … with
the deals and everything". ScentCompare is the first site outside the card side to get them.

- **One shared account service**, the one the card sites use: sign in on `/account` with Google, Discord or an emailed 20-minute
  link (no password); the browser keeps one signed token in localStorage (`scent_premium_v1`, `lib/premium-member.ts`), never a cookie,
  so every page stays one static file for everyone. Nothing about an account is stored here.
- **Alerts for everyone, free**: "Email me when the price drops" and, where a region is sold out, "when it's back in stock", under each
  region's price (`WatchPrice.tsx`). A visitor confirms an address once; a signed-in member's account names it. The service reads
  `/alert-feed.json` (force-static, `lib/alert-feed.ts`) once a day: the barcode, the name, the path and the lowest IN-STOCK store price
  per region (never eBay, Amazon, a partner row or a conversion), and the week's three biggest store gaps per region for the weekly email.
- **Premium** (`/premium`, US$4.99 a month or US$39.99 a year, 14 days free, Stripe): no banner ads (the in-content block and the phone
  dock, which is not even drawn), up to 200 alerts instead of 25, and the watch list at `/watches` on every device. The cheapest price,
  every store row, their order and `/deals` stay free and unchanged.
- **No other site named.** The pages, the privacy note and the alert emails say "our shared alert service", never the card site that
  runs it (ScentCompare is on the other side of the network).
- Header: Sign in on phones too; day/night moved into the phone menu below `sm` so it fits beside the wordmark. Premium from `lg`.

## 2026-11-19: Google AdSense site review

Owner, 2026-11-19: "lets get scentcompare authorised for adsense as well". The owner's one AdSense account
(pub-6842128782879909, the sister sites' too) already lists riftcompare.com (Ready), dexcompare.app (Getting ready) and
lorcanacompare.com and gundamcompare.com (both refused as "Low value content").

- For the review the site carries only the `google-adsense-account` meta in every page's head and `/ads.txt`
  (`public/ads.txt`, `lib/adsense.ts`). **No AdSense script loads**: it is ~250 kB, and the sister sites had it removed for
  speed on 2026-11-19. `tests/adsense.test.ts` fails if `adsbygoogle` appears in `src/` before a placement is decided.
- The privacy page names Google's advertising cookies, Ads Settings, aboutads.info and Google's partner-sites page, and
  says Google's own consent message asks first in the UK, EU and Switzerland (AdSense → Privacy & messaging, a certified
  CMP: no banner of our own). About says one labelled ad block sits below the content.
- After approval: the ad unit goes INSIDE the one existing in-content block (`InlineAds`), loaded after idle, never a
  second block, never beside a buy button or above a price, never for Premium members (`data-adfree`).

## 2026-11-19: Sign in is a filled button at every width, and the sign-in flow never names another site

Owner, 2026-11-19: "there should be a login or sign up button, very visible for new … or non-logged in users … I don't want them to
redirect. I don't want the [RiftCompare] logo to appear on any of the site signups."

- Signed out, the header's account link is a filled button in the site's own colour reading "Sign in" from 340px wide (the icon alone
  below that). Every header was measured at 360, 390, 430, 768, 1024, 1280, 1440 and 1536px: the button is on screen with no
  sideways scroll at each. Where the row was full, other items stepped aside (the Premium pill, a sections row or a sponsored link
  move to a wider breakpoint; the menu carries them), never Sign in.
- Copy on the sign-in, account, Premium, watches, alert and privacy pages says "our shared alert service" and "all our price
  comparison sites", never the name of the site that runs the shared account service.
- `next.config.js` rewrites `/account-service/alerts/(confirm|manage|unsubscribe)` and `/account-service/oauth/(google|discord)[/callback]`
  to the shared service, so alert emails and (once the owner registers the redirect addresses) Google and Discord sign-in keep the
  visitor on this site's own address. A rewrite is not a redirect: the address bar never changes.
## 2026-11-19: [urgent] needs eight hours too: a network ceiling of 57 builds a day

[urgent] in a commit subject used to skip the 12-hour gap altogether. On 17 and 18 Nov the network built production 94
and 137 times a day, almost all of them [urgent] (about eight builds per site per day), and Vercel reached $10.27 a day
against the $6 cap: every build rewrites the ISR cache and burns build CPU. `scripts/vercel-ignore-build.sh` now builds an
[urgent] commit only when production last built at least `URGENT_MIN_GAP_HOURS` (8) ago; a plain [deploy] still waits 12.
So one site builds at most three times a day, and the 19 production projects at most 57 a day (normally about 25).
Batch urgent changes into one release instead of one per merge. Pinned by `tests/deploy-gap.test.ts`. The same change
went to every Compare site's gate.

## Amazon API allowance: mostly ScentCompare, card sites at zero (owner, 2026-11-19)

Amazon's Creators API limit is per Associates account (one a country), shared by every site on it: 1 call a second and
8,640 a day for the first 30 days (the US until about 8 Dec 2026), then 1 a day per US$0.05 of shipped revenue the API
referred in 30 days. The owner: "be very frugal", no Amazon calls for card sites ("people aren't buying on Amazon"), and
half or more for ScentCompare, the best performer. Each site's daily calls (environment variables can only lower them):

| Site | searchItems a day (US / other) | getItems at build (US / other) |
|---|---|---|
| ScentCompare | 2,000 / 600 | 200 / 100 |
| KaeYoung | 600 / 300 | 100 / 60 |
| DexCompare | 300 | 30 |
| MTG Compare, WargameCompare | 100 | 20 |
| Compare Empire | 100 | 30 |
| CamCompare | 150 (AU only) | about 30 (AU only) |
| Rift, OP, YGO, Lorcana, Cyberpunk, Gundam (and kits), Bandai, SportsCardCompare, TCG Prices, Figure, Motor | 0 | 0 |

US total at most about 3,600 calls a day (ScentCompare about 61%, ScentCompare and KaeYoung together about 81%), against
8,640 until about 8 Dec 2026 and a revenue-based limit after it (1 a day per US$0.05 of API-referred shipped revenue).

Here: `AMAZON_BUDGET` in `src/lib/amazon-asins.ts`; regions on separate accounts run side by side (`byAccount`), so
the US's 2,000 searches fit the import and its 200 price calls (2,000 products, homepage first) take about four minutes of build.

## 2026-11-20: the home page's people sections lead in this week's demand order (merch)

"Shop by section" still leads with women's, men's and unisex (owner, 2026-11-05: every gender), but those three now
follow their own pages' views in the last 7 days, then 28 (`peopleSectionsByDemand`, `lib/home-demand.ts`): this week
/men had 54 of its 88 views against /women 18 of 39, and men's bottles (Stronger With You Intensely 44 of 48) lead the
product pages, so men's cologne goes first for Black Friday. Ties keep the given order; under MIN_SIGNAL views in all,
or with `NEXT_PUBLIC_HOME_RANK=off`, the order is the owner's. Read 27 Nov: views of /men and /women and buy clicks per
home visitor against 11-18 Nov.

## 2026-11-20: A Santa hat on the logo and lights under the header

**Owner, 2026-11-20:** "change the logo for all of our websites so that it's Christmas themed now. Put a Santa hat on top
of the logos … and add some decorations here and there, like some Christmas lights … and yeah, Santa Claus." The owner
asked for hats and lights by name, so they come back after the 2026-11-08 tone-down, kept to the header.

- The logo mark wears a Santa hat (class `xmas-cap` on its wrapper), a string of lights hangs under the sticky header
  (`xmas-garland`), and the home page's gift-guide line, where there is one, gets a small Santa. All of it is the
  `xmas-logo` block in `globals.css`, the same block on every Compare site (RiftCompare's DECISIONS has the history).
- CSS only: three inline SVG data URIs (~2.5 KB of stylesheet), no request, no script, no animation. Every piece is
  `position: absolute` and `pointer-events: none`: no layout shift, no tap caught, nothing in the server HTML changes
  but two class names, so titles, metadata and structured data are untouched. Favicons and share images are unchanged.
- Off switch: `CHRISTMAS_FESTIVE_LAYER` (`lib/season.ts`, the `data-festive` attribute on `<html>`); the Christmas window
  also ends it on 27 December by itself. Remove after New Year: delete the block and the two classes.

## 2026-11-20: HottPerfume joins as a US Awin partner (search row now, priced row with its feed)

Awin accepted us on HottPerfume (advertiser 87957, US, USD; 12.5% a sale, 30-day cookie; applied 2026-11-19). Checked
before wiring: the Awin API lists it as joined (compareempiretake2 `data/awin/programmes.json`, 2026-11-20 05:16 UTC), the
store ships only within the US and Puerto Rico (ground US$5 + US$1 an extra item), runs BigCommerce (no `products.json`,
no barcodes on its pages, so it cannot be a store row), and its prices are in line with the discounters (Dior Sauvage EDT
from US$99.99). It sells open-box, no-box and tester bottles beside boxed ones, and a 2021 r/fragrance thread called it a
seller of fakes against 4.4 stars on PissedConsumer: so it is a partner row, never a store, never the cheapest, never
re-ranked, labelled "Paid link" like FragranceX.

- US only: a tracked search (`hottperfume.com/search.php`) through `awinDeepLink(87957)`. A partner with an `awinMid` now
  links through that id directly instead of waiting for the domain in the programmes list.
- `AWIN_FEED_HOTTPERFUME` (the key-bearing Create-a-Feed CSV URL, GitHub secret only): once set, the row shows its own
  price on bottles its feed lists by exact barcode, in stock, 60–160% of the US store median. Until then the step is a no-op.
- Every partner feed row now goes through `readTitle` first (not only the by-name fallback): an open-box, unboxed, tester or
  pre-owned bottle shares the boxed bottle's barcode in some feeds and is never priced as the product.
- KaeYoung: no fit (Korean skincare only).

## The bot-or-human audit passed; the gift test runs to 14 December (boardroom, 2026-11-20)

The boardroom (2026-11-19) made more Scent effort conditional on its traffic being mostly people. Vercel Web Analytics,
7 days to 19 Nov, read through RiftCompare's `/api/demand/sc?audit=1` (`traffic-audit.yml`): 2,001 visitors, 76% from
the US, Canada, the UK and Australia and 81% with NZ, IE and the EU added; 85% on phones, 68% on iOS; GNU/Linux
(the usual headless crawler) 1.4%. Web Analytics only counts browsers that run its script, and this mix is a person's,
so well over half is human. The referrer and buy-click queries were refused that run (the API wants a `by` on every
query and has another name for the referrer); RiftCompare's endpoint is fixed so the 15 Dec read has both.

So the gift test runs: `giftTestEans` (`lib/home-shelves.ts`) adds the 20 most popular gift sets per region to what
eBay and Amazon search first (`priorityEans`, read by `ebay-import.ts`, `amazon-asins.ts`, `fetch-amazon-prices.ts`)
until 14 Dec, inside the same eBay cap and Amazon budget. Read on 15 Dec: green at A$150+ or A$0.08+ per human visitor;
red under A$40 and under A$0.03, which freezes Scent investment with no extension. After 14 Dec it adds nothing.

## 2026-11-23: A header dropdown's label is a link

Owner, 2026-11-23: "every time I click on the drop downs, I expect it to be a link and … take me somewhere … when I click on
one of the drop downs, it doesn't do anything. It just drops it down." Each label of `HeaderMenus.tsx` is now a `<Link>` to the menu's own "all" page (`m.all.href`, the link at the foot of its panel). Hover still opens the panel after the same
intent delay; the chevron beside the label is now the button that toggles it (click, tap, Enter, Space, ArrowDown), with
`aria-expanded` and its own label. The panels stay in the server HTML. `tests/nav.test.ts` pins it.

## 2026-11-24: Sephora through InRewards, US only

InRewards (Dealmoon group's network) accepted us on 2026-11-20 and turned on Stylevana, iHerb, Sephora, Ulta, Sobelia and
Escentual with Open API access (owner's exception to "Impact + Awin only", for ScentCompare and KaeYoung). Its links are
one `inrwd.me` short link per retailer URL, made by `POST …/advertiser/conversion/link` (header `x-ir-authorization: Bearer`,
body `originalUrl`, answer `data.shortLinks`), 60 requests a minute.
- `scripts/inrewards-links.ts` (import.yml, after the partner feeds) converts each InRewards partner's search URL once and
  keeps it in `data/public/inrewards.json`; best-stocked products first, at most `INREWARDS_MAX_CALLS` (600) a run, ~27 a
  minute so KaeYoung can share the key. A refused URL waits a week; five refusals with nothing made stops the run as a
  request-format problem. A no-op until `INREWARDS_API_KEY` exists. Pages only read the file (`partnersFor`, `lib/inrewards.ts`).
- Regions: US only (`Partner.inrewards`) until InRewards confirms which merchants pay outside it (Sobelia and Escentual,
  both European, wait for that). Sephora's US row is the InRewards link once it exists, else as before; Canada unchanged.
- Order is unchanged: partner rows stay in their own labelled group after eBay and Amazon, never ranked, never the best price.
  Ops monitor "InRewards links" is amber on a stopped run or a stale one; `tests/inrewards.test.ts`.

## 2026-11-26: The header's string of Christmas lights is removed (owner)

Owner, 2026-11-26: "I don't really like the Christmas lights on the very top." The string of lights hanging under the header
(2026-11-20) is removed on every Compare site: the `.xmas-garland::after` rule is gone from the `xmas-logo` block in `globals.css`
and the class is off the header. The Santa hat on the logo stays, and nothing else of the Christmas layer changes.

## 2026-11-26: the phone's home page, tidied (what the 19 November cut left)

**Owner, 2026-11-26:** "we should still tidy up the landing page for our sites a little bit, because I think there's just too
much going on, especially for mobile phone."

**Measured at 390px before:** 4,301px tall. The page was already cut hard on 19 November, and the first shelf began just under the
first screen. What still repeated: the Christmas gift pill directly under the Black Friday strip (two promos), a three-line
sub-paragraph under the headline (the header's search and sections are on the same screen), and a note under each shelf title.

**Now, below 640px only:** the headline, the sections row, then the popular shelf, with the first products on the first screen;
then savings, the ad block where it was in the order, the brands and the questions. 3,921px. Hidden on a phone: the gift pill
while the sale strip is showing (one promo a page; it comes back by itself when the strip ends), the hero's sub-line and the
shelves' notes. The sections sit 2rem apart instead of 3rem. Nothing else needed doing.

**Unchanged:** the HTML is the same at every width, so a crawler, find-in-page and a desktop see every block; no URL, title,
heading or JSON-LD changes; the one ad block is not moved, restyled or reordered. CSS only, in one block at the end of
`globals.css` ("The phone's home page, tidied"); the hooks are `home-gift`, `home-sub`, `home-flow` and `sec-sub` (`Section.tsx`).
The questions stay open: collapsing them would change the HTML at every width.

**Read:** phone bounce and buy clickers per 100 on the home page, the week after release against the week before.

## 2026-11-26: "The price to beat" on the Black Friday and Cyber Monday pages

Owner (26 Nov): a big Black Friday push. Google had crawled `/black-friday` on 24 Nov and left it "Crawled - currently not
indexed": the page was the `/deals` tiles plus generic FAQ, nothing of its own. It now carries a table built from the day's
data (`lib/price-to-beat.ts`, `PriceToBeat.tsx`): for each region, how far the cheapest in-stock store typically sits under
the median store across every product four or more stores sell (US K-beauty on 25 Nov: 1,084 products, median 20%, 49% of
them 20% or more), and the 15 products the most stores sell with the cheapest and the typical price. Same barcode, in stock,
item price before shipping, the region's own currency; never eBay, Amazon, a partner row, a "was" price or a conversion.
Server HTML, one region shown by CSS like every price; links stay internal. Same code in KaeYoung and ScentCompare.

## 2026-11-26: discount-code pages for the stores that pay us, with "worked / didn't" votes

**Asked:** the OzBargain study's move 3, approved by the owner ("implemented ASAP … designed in a very, very nice way …
tested"): a page of discount codes per store that pays us commission, where shoppers say whether each code worked.

**Now:** `/codes` and `/codes/<store>` for the Awin partners in `src/content/code-stores.ts` (HottPerfume, Fragrance
Click, Perfume Market, Paco Perfumerías, The Beauty Store, Opulensi, My Perfume Shop). `scripts/codes.ts`, a never-fatal
step of the daily import, reads Compare Empire's `data/awin/promotions.json` and writes `data/public/codes.json` through
`mergeCodes` (`lib/codes.ts`):

- **Real codes only.** A code is the advertiser's own `code` field on an Awin voucher; a deal is an Awin promotion with
  no code. Nothing typed by us or copied from coupon sites. Feed wording is decoded and trimmed of the store's name and
  the repeated code; a tester, unboxed bottle, decant or sample deal is refused (the site never lists them either).
- **Honest history.** A code keeps the day we first saw it; one that leaves the feed or passes its end date moves to
  "Recently ended" (45 days, struck through). A code ending within 12 hours of the build is left out, since the page
  lives until the next release; an end date over three years out is shown as no end date.
- **Order is never votes or commission:** codes first, then deals, newest published first.
- **Votes** (`components/codes/CodeList.tsx`): "Worked", "Didn't" and "Expired?" under each code, kept by RiftCompare's
  `/api/code-votes` in one tally for every site, read once per view in the browser; nothing at build or on the server.
  The code is shown in full (no reveal gate); Copy only copies and the store link only opens the store. After a copy,
  that one card asks inline whether it worked, once per visit: no modal.
- Pages are prerendered (`dynamicParams = false`); a slug is kept forever. A store with nothing live renders, noindex,
  out of the sitemap. Links in the "Save" menu and on `/deals`. The ops monitor's "Discount codes" check warns when the
  file is over 54 hours old or empty.

**Read:** buy clicks from `/codes/*` (placement `codes-store`, `codes-deal`), code_copy and code_vote events, and Search
Console impressions for "<store> discount code", three weeks after release.

## 2026-11-26 — Member rewards on the account page

Owner (26 Nov): "we really, really need a loyalty system ... on all of our Empire websites", one that never runs at a loss. The
shared account service keeps one points balance (RiftCompare `lib/loyalty.ts`, `/api/loyalty`, DECISIONS there, "Compounding daily
streaks, and member rewards"); this site draws it in its own name on the account page (`components/account/MemberRewards.tsx`),
posting the member's token as every other account call does. A daily check-in is 1 point on day 1 of a streak, one more each day in
a row, up to 10 a day; points buy 7 days of Premium (300 points, once a month, never for paying subscribers). It loads after render,
opens nothing by itself and shows on no other page (one prompt a visit at most). Points have no cash value and never change giveaway
entries.

## 2026-11-27 — Black Friday mode for one day (owner)

Owner, 27 Nov: "for one day, have the site turn into Black Friday mode … advertising way more about products and links". For
Black Friday in every time zone (00:00 UTC 27 Nov to 10:00 UTC 28 Nov, `lib/bf-mode.ts`) the promo line under the header becomes
one bold Black Friday bar: the Black Friday deals page. Same
place as the line, in the server HTML, never a pop-up, fixed or floating; ✕ hides it for the visit. The browser re-reads the
clock, so a cached page reverts on time with no build; the files can go after Cyber Monday.

## 2026-11-27 — Black Friday mode runs to the end of TCGplayer's sale (owner)

The owner asked the same day for "a lot more effort this weekend into Black Friday and Cyber Monday … capture this
opportunity with TCG Player", so the bar (`lib/bf-mode.ts`, `BfModeBar`) no longer stops at 10:00 UTC on 28 Nov: it runs
until 04:00 UTC on 1 Dec, when TCGplayer's sale ends (11PM 30 Nov New York). Its label follows the weekend (Black Friday,
Cyber Weekend from 28 Nov 10:00 UTC, Cyber Monday from 30 Nov 05:00 UTC), and on Cyber Monday it links the Cyber Monday page.
Same place, same ✕, no pop-up; it still switches itself off with no build. Delete the files after the sale.

## 2026-11-27 — Amazon's own Black Friday saving on the Amazon row

Owner (Black Friday): "is there any special Black Friday thing that Amazon does … we can get a shit ton of sales there."
Amazon runs Black Friday Week through Cyber Monday, and an Associates click pays on the whole basket bought within 24
hours, so a reason to click the Amazon row is worth more this week. Amazon's deals page and category searches stay out
(the 2026-11-02 Operating Agreement rule: every Amazon link goes to one specific product).

- The build's getItems call also asks for `offersV2.listings.dealDetails`; if Amazon refuses that resource on the first
  batch, the run retries without it, so prices never depend on it. `price.savings` already came with the price resource.
- `amazonSaving` (`lib/amazon-creators.ts`) keeps Amazon's stated percentage when it is 5 to 80, in the store's currency
  and measured against a price Amazon recently charged (was-price or typical price, never a list price) or part of a live
  deal; and a deal badge only for a deal open to everyone (`accessType` ALL; a Prime-only deal drops the percentage too),
  started and not ended, plain words of 40 characters or fewer. The deal's end time rides along and the browser hides both
  when it passes. The build drops the deal resource only when Amazon's error names it.
- Shown only on the product page's Amazon row, above Amazon's price, inside `AmazonPrice`, so it disappears with the price
  after 24 hours. Amazon's claim in Amazon's words ("Black Friday Deal · 20% off", else "20% off at Amazon"): never a
  deal list, a sort, the cheapest badge, an alert, history or the quick view, like the price itself.
Released at 14:13 UTC on 27 Nov once the 8-hour gate opened: the bar through Cyber Monday.

## 2026-11-28 — The offer calendar: the sale bar and card keep running after Cyber Weekend

The owner, 28 Nov: the Cyber Weekend bar and TCGplayer's sale card brought a record day of TCGplayer earnings, so "keep the
banners going and the pop-ups going" after the sale. From the end of TCGplayer's sale (`BF_MODE.end`, 04:00 UTC 1 Dec) the same
bar, and on the card sites the same card, carry `lib/offer-calendar.ts`: the season in New York time (Christmas from 1 Dec, last
orders from 14 Dec, after Christmas from 26 Dec, the new year 1-7 Jan, everyday deals the rest of the year), a site's own dated
event when it names one, our own page for each, and only a partner offer its own help pages state as standing (TCGplayer: free US
shipping on Direct orders over $50, help.tcgplayer.com "Buying from TCGplayer Direct", read 28 Nov). Never an invented discount,
code, credit or countdown (`tests/offer-calendar.test.ts`). The card keeps its rules: once a visit, the visit's one prompt slot,
never while typing; after the sale its ✕ keeps it away for 7 days instead of for good. Both re-read the clock in the browser, so the
switch needs no build. Change a partner line only after reading its page again.

## 2026-11-28 — eBay's Daily Deals link in the offer bar, after Cyber Weekend

Owner, 2026-11-28: "for the other websites, we should think about doing something with eBay and Amazon, like the websites
without TCG Player." The offer calendar's bar (lib/offer-calendar.ts) now carries ONE paid link on this site too: eBay's own
Daily Deals page in the visitor's region, EPN-tagged (`offer-bar` placement), rel sponsored, labelled "Ad". It names no price,
discount, code or date, because eBay runs that page every day and it is always true. It lives inside the one existing bar,
so this is not a new strip, box or pop-up, and the no-pop-up rule stands. Amazon gets no bar link: the Associates rule of
2 November bars deals and category links, and Amazon's channel stays its own live deal badge on the product's Amazon row.
eBay was not contacted (owner's standing rule).

## 2026-11-28 — The deals card: real Amazon and eBay products in a corner pop-up (owner)

Owner, 2026-11-28: "the sites without TCGplayer … can we have some eBay or Amazon pop-ups, especially with Black Friday deals
… with actual products … it might use a bit of the quota, but that's fine." This overrides, on the owner's explicit word, the
family's no-pop-up line for this site. `components/DealsPopup.tsx` is a small corner card (not a modal) with up to four real
products from our own catalogue: Amazon items the build priced (`lib/deal-picks.ts`, the same live file the product page's
Amazon row reads), each with its price's time, dropped in the browser after 24 hours (Amazon's licence) and with Amazon's own
deal badge only before Amazon's own end; eBay's delivered Buy It Now price from the daily import to fill. Links are the item
itself (/dp/ or /itm/), tagged `deals-popup-amazon` / `deals-popup-ebay`, rel sponsored, labelled Ad. Never a deals or
category page, no "was" price, no saving of ours, no countdown.

Amazon's Participation Requirements (o) bar Special Links in pop-ups "except for pop-up windows in conjunction with your Site
promoting Products closely associated with the materials on your Site": the card shows only products this site compares,
and the owner accepted the remaining risk (as for the quick view, 2026-11-06).

Prompt rules kept: once a visit, sharing the visit's one prompt slot with the rate-us card (`srv_rate_seen`); never before
nine seconds on the page, never while typing or over another dialog; ✕ and Escape close it (for the visit during Black
Friday, for a week after). Premium members never see it where Premium exists. The rate card's "we don't run pop-ups" line
became "We keep ads light", so it stays true. Released urgently on the owner's word.

## 2026-11-29: Amazon-priced rows link Amazon's own vended URL, unchanged

The owner asked Amazon for a higher Creators API limit. Amazon's "API rates" page sets it by formula: 8,640 requests a
day for a credential's first 30 days (the US one ends about 8 December), then one a day per US$0.05 of shipped revenue
"from orders resulting from clicks through links you created using Creators API", provided we "retain all the URL
parameters that the API returns" and "do not edit any of the URL parameters" (best practices: "alterations of any kind
to vended links will lead to missing attribution"). Our priced rows linked a /dp/ URL we built ourselves (tag and
ascsubtag, no `linkCode=ogi`), so those sales most likely never counted, and the limit after 8 December could fall far
below the ~2,200 US calls this site uses.

So `fetch-amazon-prices.ts` keeps each item's `detailPageURL` beside its price (`u`, git-ignored with it), and every
row that shows an Amazon price (the price table, the quick view's tagged link, the paid alternative, the deals card)
links it exactly as returned (`amazonPricedUrl` / `amazonVendedUrl` in `lib/affiliate.ts`): https, the region's own
Amazon, this ASIN, our own tag, or our usual tagged /dp/ link stands in. Nothing is appended, so those clicks lose
`ascsubtag`; the earnings reader groups by tracking ID, never by sub-tag, so no report changes. Unpriced Amazon links
(search links, the ad block's tiles, "Check Amazon") are not API-vended and keep their sub-tags.

## 2026-11-30 — The offer calendar knows the year's named shopping days (owner)

Bill (2026-11-30): "make sure we are prepared for these". `offerPhase` (lib/offer-calendar.ts, the same file in every site) now
names the shopping days that have a fixed rule: Black Friday to Cyber Monday (from 2027, the day after the fourth Thursday of
November; the year BF_MODE runs TCGplayer's own sale it keeps the slot), Green Monday (second Monday of December), Boxing Day,
Lunar New Year (published dates in `LUNAR_NEW_YEAR`), Valentine's Day (9 to 14 February) and Singles Day (11 November). The
chip and the TCGplayer card's headline follow it; the words still claim only TCGplayer's standing offer. A sale whose dates its
organiser announces each year (Prime Day, Click Frenzy, EOFY, a partner's own promotion) is never guessed: a standing weekly
watch adds it as a site's OfferEvent or a new BF_MODE once it is published.

## 2026-12-01 — Premium keeps the ads (owner)

The owner found that "no ads" was a Premium perk while most new accounts were on a free pass or the free week, so those visitors saw no eBay or TCGplayer links at all. Those ads are useful to a buyer and are the sites' income, so **members see every ad**. The `data-adfree` flag is never set now (the boot script is empty, the sync only clears a leftover one) and every "no banner ads" / "ad-free" line is gone from the Premium copy. The pop-up rules still hold: one a visit, never while typing, no eBay or Amazon in pop-ups.

## 2026-12-01 — The Popular shelf sits right under the hero (owner, ported from KaeYoung)

Bill (2026-12-01), on KaeYoung's home: "put this stuff higher up, so it attracts people". The Popular shelf now comes directly under the hero, above the section tiles; savings and new arrivals stay below. The 2026-11-07 cull needed no port: it already applies here unchanged. KaeYoung's all-beauty pivot does not apply to fragrance.

## 2026-12-01: The sale bar's paid link is its button

Owner (1 Dec): "make the see the deals underlined and the ad the actual button for all sites". The partner link (eBay Daily Deals or
TCGplayer's standing offer) is the yellow pill with its "Ad" label inside; our own deals page is an underlined link. Released urgently on the
owner's go (decision card, 1 Dec 07:36 UTC).

## 2026-12-03: The Premium trial copy is gone (owner)

Owner, 3 Dec: the Premium card trial converted badly and the free week / 3-day pass already give a taste, so it is off network-wide. RiftCompare's checkout (which this site's Premium panel opens) now charges the plan at once (TCGEmpire, `PREMIUM_TRIAL_DAYS` = 0), so every "14 days free", "Start free trial" and "not charged until day 15" line here is replaced by plain Premium copy (US$4.99 a month or US$39.99 a year, cancel any time). Trials already running are unchanged. Merge with the TCGEmpire change so the copy and the checkout agree.

## 2026-12-03 — Pop-up ads off on every site (owner)

Bill (2026-12-03): "are the pop up ads getting any clicks on our websites? if not then get rid of them as they cause annoyance".
Measured in Vercel Web Analytics and the earnings tags. Since TCGplayer's sale ended (2 Dec 06:00 UTC to 3 Dec 21:00 UTC) the
corner card brought 9 buy clickers across Rift, OP, MTG and Dex together (Rift 0, OP 2, MTG 2, Dex 5) against about 640
buy clickers on those sites; the eBay vs TCGplayer test (from 3 Dec 03:00 UTC) showed the card to about 500 visitors for 5
clicks (1%: TCGplayer arm 3, eBay arm 2), far too few to ever read by 10 Dec. In 30 days, pop-up tags carried 5 TCGplayer
sales (A$52.54, nearly all in the Cyber Weekend sale) and no eBay sale; the deals pop-ups (KaeYoung, Scent, Figure, Compare
Empire, Cam, Motor, Wargame, Wax) and BrickCompare's corner promo send no click event and carried no tagged sale. Threshold:
a pop-up stays only if at least 2 in 100 visitors who see it click, or it earned A$20+ in tagged sales in the last 7 days
outside a sale. None passed, so the switch (`CORNER_CARD_ON` / `DEALS_POPUP_ON` / `PROMO_POP_ON`) is false. The sale bar,
in-page offers and price rows stay. The test ends early with no winner. Turn one back on only for a real sale, and measure it.


## 2026-12-03: Ad placements that get no clicks are switched off (owner)

Bill (2026-12-03): "can we also remove any of the other ads that aren't getting clicks pls", after the pop-ups went the same day.
Measured over 19 Nov to 3 Dec in Vercel Web Analytics (buy_click by placement) and over 30 days in the earnings tags. The banner
pairs, gutter columns, phone docks and strips drew about 1 clicking visitor per 1,000: DexCompare 21 of 20,352 visitors for its
banner pair and 15 for its gutters, MTG Compare 23 of 41,525 and 5, RiftCompare 18 of 6,473 and 4 (dock 3). Their 30-day earnings
across every site were about A$70, most of it in the Cyber Weekend sale; most sites' blocks earned nothing. The bar is the pop-ups'
one: a placement stays only at 2+ clicks per 100 viewers or A$20+ a week outside a sale. None of these passed, so each has an
`*_ON = false` switch at the top of its component (mounts left in place, so turning one back on is one line). What stays: the price
rows with eBay and TCGplayer at the top, the sale bar, the quick view's eBay and TCGplayer pair where it earns (DexCompare: 186
clicking visitors and about A$100 in 30 days), and the heavy-ad test's own placements until it is read on 10 Dec. Ads that stay are
shown to everyone, Premium included.

## 2026-12-04: The offer bar shows only on dated sale days

Owner, 2026-12-04 ("yep lets change it then please"), after the 3 Dec read of the top bar. Over 30 days the bar's paid
TCGplayer button drew about one click per 1,000 visitors (Dex 6 of 9,184 visitors in the sale and 4 of 5,977 after it,
MTG 4 of 4,830 and 1 of 1,914, Rift 4 of 961 and OP 3 of 355 after it). Its tagged earnings were A$0. What the bar was
worth came from sending visitors to the deals pages during the sale (Dex deal pages ~1,100 visitors with 287 buy
clickers, MTG ~950 with 112), and that traffic fell away once the sale ended.

So `offerBarDue` (lib/offer-calendar.ts) now decides whether the bar shows at all. It shows for the site's own event,
on a named sale day (Black Friday, Cyber Monday, Boxing Day), or, on a TCGplayer site, while TCGplayer's Christmas
order-by date is still ahead. Any other day there is no bar. `offerBarPaid` allows the paid button only beside that
order-by date. The TCGplayer sale card (pop-up) is unchanged. This replaces the 28 Nov rule that the bar runs all year.

2026-12-05, owner (Bill): paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no coloured or larger pinned rows. The quick view's larger pinned rows (2026-12-02) and the "Sponsored" labels are gone; the in-content block's label is "Ad".

## 2026-12-06: side rails back, fixed in the gutters from 1600px (owner)

Bill (6 Dec): ad cards on the left and right of the pages, blended in, disclosures in very small print. Supersedes the 13 Nov
"no side rails" rule for Scent (as on KaeYoung). `src/components/SideRails.tsx` reads the existing `/rails/<region>` file:
eBay on the right, Amazon on the left, two each, no Amazon price, rel sponsored, a tiny "Ad" line. `position: fixed`, shown
only from 1600px, so the page never moves. The in-content block and the phone dock are unchanged. Test: tests/side-rails.test.ts.

## 2026-12-07: Lead with what is hot now

The owner: "(on KaeYoung, and every KaeYoung change also goes to ScentCompare) "there's probably a billion different skincare and beauty products, and we only really want to care about the ones
that are the hottest right now … an unknown product from ten years ago is not going to get any clicks at all." Until today
"popular" meant "stocked by the most stores", which is what shops carry, not what people are buying this week, and our own
traffic is thin (159 products with a buy click in 28 days), though it does point at the same names the viral lists do.

- **Two signals** (`src/lib/hype-score.ts`, pure). (1) The shops' own best-seller lists: after the price read the import asks
  each store for its collection list and the first page of at most two best-seller / trending collections
  (`src/lib/import/bestsellers.ts`: the same public Shopify JSON, the same pace, a refusal leaves the store alone, never
  fatal, eight minutes at most) and writes the top 60 per store, by the barcodes the import already matched, to
  `data/public/hype.json`. A list is used for 7 days. (2) A dated seed (`src/content/hype-seed.ts`) of products that
  best-seller and viral lists name and that our own visitors open and click; each entry lapses 60 days after it was seen.
  Hot = a live seed, two shops' lists, or one shop's top ten.
- **What it orders:** a "Hot right now" shelf leads the home page (no US$30 floor: what is hot is what earns the click; the
  12 Nov floor still holds for the hero and the other shelves); popularity (the hero pair, Popular, /popular) counts a hype
  point as three stores; /deals and the home savings shelf show hot products first; the 500 prebuilt pages, the 300 in the
  sitemap and the index core take hot products first (a hot product needs only the 2-store indexable rule); the homepage
  products are the ones eBay and Amazon are asked about first (`homeEans`), so hot products get those prices first.
- **What it never does:** match a listing, order a price table, pick the cheapest, feed the alert feed. No URL changes and
  none is removed: a product that is not hot keeps its page, as before.
- The seed is by hand; the trend run refreshes it. The ops monitor's "Hype lists" check warns when neither signal is live.

## 2026-12-07: Two blog posts on what is hot (owner: more guides on every site)

`/blog/viral-perfumes-priced` and `/blog/cherry-perfumes-priced`, written as data in `blog-advice.ts`. The names come from the hype
seed (viral lists and our own buy clicks; Very Cherry leads the clicks). Tables are live picks, so every price is a store's own. No
"dupe" or copy claims. The vanilla post links both and carries `updated`; the blog test now lets a revised post link a post that was
out by its `updated` day (it compared against the first publication date only).

## 2026-12-08: only eBay and Amazon stay above the stores

Owner: "all the affiliate price rows are kinda flooding the price rows where you have to scroll a bit to find the actual prices …
leave just eBay and Amazon". Live on 8 Dec a US product page opened with seven rows before the first store price: eBay, Amazon,
FragranceX, FragranceNet, Jomashop, Sephora and HottPerfume, five of them with no price and three of them (FragranceX, FragranceNet,
Jomashop) plain unpaid searches. Thirty days of buy clicks to 8 Dec (Vercel `buy_click`, 3,056 in all): the search-only partner rows
took 62 (2%), 53 of those to the three unpaid ones and 9 to the two that pay; eBay 220, Amazon 208.

So `PriceRows.tsx` now draws: eBay and Amazon at the top (the cheaper first when it carries the Best price tag); the stores by
delivered total, with a partner's own feed-priced row ranked among them like a store whose delivery is unknown (by item price, after the
stores with a known delivered total) and never above the cheapest in-stock store; then
the search-only partners as one "Also search" line of links under the prices. `priceRows()` and `lib/row-order.ts` (shared with
the family) are unchanged, and every link keeps its href, rel, `Paid link` label and `buy_click` event (`table_overseas`,
`quickview_overseas`), so the before and after click share is readable. No A/B test: at 2% of clicks and near-zero earnings the
downside is smaller than a test could measure. Read `source` and `placement` again on 22 Dec. This overrides the 2026-12-05
"every paid row at the top" rule for ScentCompare and KaeYoung only.

## 2026-12-09: only products with demand are listed (the cost trim)

Owner: "trim scentcompare … and also optimise it a bit so that its only targeting the demand". ScentCompare was the dearest small
site on Vercel (US$10.60 on 1-8 Dec: Fluid CPU 3.88, ISR writes 3.53) against A$31.25 earned in the four weeks to 8 Dec. The cost
is pages, not visitors: 14,159 products were listed, the build prebuilds 500, and every daily release empties the page cache, so
crawlers re-render the other ~13,600 product pages (and `/q/<slug>`) one by one, each a function run and a cache write, and every
function bundles the 20 MB products.json. The 2026-11-07 stocking rule (3+ stores in a region, or 2+ in two) no longer separated
anything: 14,153 of 14,159 passed it.

`lib/focus.ts` now lists a product only when it has demand: Search Console shows it found (as before), our own visitors viewed or
clicked it in 28 days (`data/demand.json`, `ownDemandSlugs`), the shops' best-seller lists or the live seed call it hot
(`isHotScore`; the import now merges hype.json before the cull), or 7+ stores sell it today in one region (`CORE_STORES`, the
stocked core that gives search something to find). Measured on the 9 Dec data: 1,986 of 14,159 listed, and all 984 buy clicks of
the last 28 days were on listed products. Culled pages 301 to their category through the sticky culled.json (URL freeze); history
keeps every product, so one that gains demand comes back with its chart on the next import. Read the Vercel charges for
scentcompare a week after the first release with this (from ~17 Dec) and the buy clicks on 22 Dec.

## 2026-12-09: review of the demand cull: old URLs really redirect, hub pages keep a redirect, the core does not flap

The Fable review of the cull above (owner's big-change rule), tested on a local production build of the 9 Dec data before the
first release with it. Four things were wrong or fragile, all fixed in one change:

- **Every culled product URL answered 404, not a redirect.** `product/[slug]/layout.tsx` called `notFound()` for any slug the
  release does not know, and it decides the status before the page's own `permanentRedirect(culledTarget(...))` can run. This
  was already true for the ~30,000 slugs culled before; the demand cull would have added 12,173 more that night. The layout now
  redirects a culled slug itself, then 404s the rest (`tests/cost-rules.test.ts`, `tests/focus.test.ts`).
- **780 hub pages would have become 404s**: 431 brand pages (a brand page needs three listed products; `/brands/chanel` was one),
  7 note pages, 90 "smells like" pages and 252 category `/page/<n>` URLs. 2 to 6 a day were already vanishing before the cull.
  `scripts/hub-pages.ts` (import.yml, before and after the store import) keeps `data/public/retired-hubs.json`: what is live,
  and every hub URL ever published that is not live now. `next.config.js` turns the retired ones into a dozen permanent redirects
  to their index (`retired-hub-redirects.js`, many slugs per rule). Config redirects on purpose: a real Location at the edge and
  no function. A page that throws a redirect while it is prerendered is stored by Next 14.2 as a 308 with no Location header.
- **The stocked core flapped.** 880 products sit at six stores and 540 at seven; over 4-8 Dec 14 to 50 a day crossed the line
  each way, so their URLs would have swung between a page and a redirect. A product in the core now stays until it falls under
  five stores (`CORE_KEEP_STORES`; `data/state/focus.json` carries yesterday's core): on those five days none would have left.
- **A broken demand reading would have culled the pages that earn.** With the Search Console branch unreadable, or the demand API
  answering with a few rows, demand slugs with under seven stores would 301 until the next good read. When today's demand is
  under half of the last run's, the last run's is kept as well (`steadyDemand`), with a warning in the import log.

The ops monitor's new "Old URLs redirect" check asks four culled products and one retired brand, note and "smells like" page
every run and fails on a 404, or on a redirect with no Location. Still to confirm on the live site after the first release: that
Vercel keeps the Location header when it serves a culled product's redirect from its cache (Next's own cache drops it on a
repeat visit; the check above reads exactly that).

Search risk, measured from the 56-day Search Console file: the site had 40 clicks and 2,568 impressions in all. The culled
product pages had 0 clicks and 1,078 impressions; the retired hubs 0 clicks and 143. Google had not opened the December core
update on 7 Dec; the cull is a structural change, so nothing else structural ships here until that rollout has ended.

## Phone ads at the top, in the first screen (2026-12-10)

Owner: "Mobile phone ads for our websites must be near the top … not near the bottom … should appear without having to scroll."
Phones had no ad block here since 2026-12-03 (the in-content block, dock and strips are off); the only ads were the eBay and Amazon
rows of a price table, a scroll down. Below 768px ONE eBay-only line now sits at the top of every page, under the header, never
Amazon (no Amazon in strips), small Ad label, rel sponsored, its own tag so it reads apart, never fixed, no prompt. It supersedes, on
phones only, the 2026-11-13 rule that the one ad block sits below the main content. Placement only, no copy, URL or metadata change
(Google's spam update runs to about 22 Dec). Switch: `PHONE_TOP_ON` / `DEAL_STRIP_PHONE_ON`. Read 22 Dec with the other sites' phone read.

## 2026-12-10: demand is remembered for 28 days, and read before the import (live check of the cull)

The first culled release (2,195 of 38,316 merged products listed) checked out live: culled product URLs and retired hub URLs
redirect with a Location on first and repeat visits, the top-clicked pages show prices, the sitemap lists only live pages.
One thing was wrong. RiftCompare's demand API answers with about 160 clicked products, and about a third change from one
day to the next: 48 left the 9 Dec reading and 22 came in, most with a buy click that same week. The import also read the
file BEFORE the workflow refreshed it, so 22 products people had clicked that day were culled. A product that earns was
going to be listed one day and redirected the next.

- `rememberDemand` (`lib/focus.ts`): every slug a demand reading names stays for `DEMAND_KEEP_DAYS` (28) after the last
  reading that named it (`seen` in `data/state/focus.json`; seeded from the last run's demand slugs).
- `import.yml`: "Home page demand" now runs before "Stores", so the cull reads today's clicks.
- `steadyDemand` still guards a collapsed reading. `tests/focus.test.ts`.

## 2026-12-11: "Lowest price in N days" on the product page (competitor review, owner: "do it all")

The competitor review (11 Dec) found PriceSpy and Keepa flag a price that is the lowest in a while, and that no
perfume site does it across stores. The product page's price card now carries a small green "Lowest price in N days"
chip under the big price (`lib/low-badge.ts`, `tests/low-badge.test.ts`), read only from `history.json` (the lowest
orderable price per product and region, one point per change):

- today's lowest orderable price equals the history's last point (they come from the same import; if not, nothing);
- N is 90, cut to the days tracked; under 30 tracked days, nothing ("lowest in 9 days" is not worth trusting);
- today's price is at or under every price in the window AND at least 5% under the window's highest (a wobble is not news);
- the drop to today's price happened in the last 30 days (a launch-week artefact that sat still for a month is not a fresh low).

On the 11 Dec data: 1,482 of 11,055 product-regions get it (US Baccarat Rouge 540 70 ml, Mancera Cedrat Boise…), all
reading "36 days" or less until the history passes 90 days. No new URL, no title, no sitemap or link change; the
chip is plain text inside the existing price card. Never a sort, a deal, an alert or structured data.


## 2026-12-11 — Weekly releases; the site is on autopilot (owner)

The owner approved the traffic-first focus plan (strategy/traffic-first-plan-2026-12-11): DexCompare, MTG Compare and RiftCompare get
the growth work, and this site runs on autopilot until 18 Jan 2027 (imports and fixes only, no new features). Vercel was at about
A$12.75 a day against a A$6 cap. So the import still runs and commits every day, but only Monday's (UTC) data commit, or a manual run,
carries `[deploy]`: one production build a week. Amazon rows older than 24 hours fall back to their search link, as designed.
`tests/weekly-release.test.ts` pins it. The ops monitor reads the committed data, so its freshness check is unchanged.

## 2026-12-11: One-off Premium passes on the Premium page, and no trial copy left

Owner (11 Dec): "once-off premium access, like one day premium access for like $1 … 1 day access, 1 week access … like gym
memberships … on all of our compare websites", and no trials on any subscription. The shared Premium service (RiftCompare
DECISIONS.md, same date) now sells a Day Pass US$0.99, a Week Pass US$2.99 and a Month Pass US$6.99 to every member not on a
subscription: one Stripe payment each, never renewed, time added to the end of what is left. Here `PassOffers.tsx` draws the
passes the service sends (title, price, line), so a price changes only there: signed-in members get their own list from
`/api/sister-premium/status`, signed-out visitors the public `/api/sister-premium/passes` and a "Sign in to buy" button. A
member whose Premium is a pass (`source: "pass"`) sees "Your Premium pass", the end and the time left, no Manage billing
(there is nothing to bill), and can add time; a cached membership stops the minute its end passes (`stillActive`). The plan
notes no longer say "after your 14 free days": checkout has charged at once since 3 Dec. The funnel event keeps its name
`premium_trial_click` so the reads stay comparable.

**Review fix, the same day.** `production-deploy.yml`'s 22:00 UTC fallback released whenever no `[deploy]` commit had landed in
20 hours, so it would have built production every evening from Tuesday to Sunday and the weekly release would have stayed daily.
It now looks back 7 days: it only fires when Monday's import did not release (that same Monday evening), or by hand.
## 2026-12-11: A pass holder can subscribe from the member card, and a repeat purchase shows its new end

Review of the one-off passes (same day). The shared Premium service always let a pass holder subscribe, but the member card had
no button for it: it now offers "Subscribe for US$4.99 a month or US$39.99 a year" under "Add more time". After paying while
already Premium (more pass time, or a plan), the page reloaded at once on the cached end and could show the old one for up to an
hour; it now waits for the new end or source. A cache written before the `source` field is asked again, as the comment said.

## 2026-12-11: The Premium plan card, its passes and the price-rise note are on the first screen

- **Owner, 11 Dec:** "the actual prices and plan and note that premium is increasing is at the very top so people can see it
  without scrolling … there should also be one off passes - it should look like how riftcompare does it"; "could be another
  tab here that says one off passes, and also have the note that premium is increasing soon there".
- **The card** (`PremiumPanel`): the price-rise note first (`PriceRiseNote`: Premium rises to US$5.99/month or US$49.99/year
  for new subscribers on 1 January 2027, the shared service's decision of 8 Dec, RiftCompare DECISIONS.md; hidden from the
  cutover, 31 Dec 13:00 UTC, on), then the tabs **Monthly / Yearly / One-off pass**, the price, the button, a "or a one-off
  pass from US$0.99" link to the tab, then the features. `?plan=passes` opens the tab (the way back from signing in to buy).
- **The passes** (`PassOffers`) are stacked rows, name and length on the left and one button carrying the price on the right:
  the three side-by-side cards squashed the price into the name and the button into three lines in the card's column.
- **The page** puts the card beside a short title on a desktop and straight under it on a phone; the sentence, features and
  comparison follow it. A member still sees their own card. No trials, passes never renew, Premium keeps ads, the cheapest
  price is never paywalled.

## 2026-12-12: Premium page review fixes (the plan stays on a phone's first screen; the card follows the price rise)

Review of the 11 Dec change that put the plan card, the passes and the price-rise note at the top of `/premium` (owner: "at the very top so people can see it without scrolling"), run at 390px and 1440px.

- **The phone top ad strip is off on `/premium`** (`PhoneTopAd`): at 390px it sat above the plan card and pushed the price and the button off the first screen. Every other page keeps it (owner, 2026-12-10).
- **The plan card shows the new prices from the rise** (`usePremiumRisen`, `PLANS_RISEN`): from 31 Dec 2026 13:00 UTC the shared Premium service charges a new subscriber US$5.99 a month or US$49.99 a year, and the card kept saying US$4.99 and US$39.99 ("−33%") once the note had hidden itself. It now reads US$5.99, US$49.99, US$4.17 a month, "−30%" from the same instant. Still to do before then: the other places that spell the old price (`PREMIUM_PRICE_LINE`, the account hub line).

## No pop-up ads for Premium members (owner, 2026-12-13)

A paying member wrote in, angry that a TCGplayer pop-up kept coming back. Owner: Premium members (plans, passes, lifetime and
granted Premium) never get a pop-up ad. `NoPopupsForPremium` wraps every pop-up surface (the takeover tests, the sale / eBay
pop-up card, the deals pop-up, the floating phone dock) and renders it only once the browser knows the visitor is signed out or
free. Price rows (eBay, Amazon, partners) and the in-content ad block still show to everyone: the 2026-12-02 "Premium sees all
ads" rule now excludes pop-ups. /premium lists "No pop-up ads". Ad test reads (takeovers, pop-up arms) now exclude members.

## 2026-12-13: Meta AI's crawler is allowed; every AI assistant's visits are counted

Owner, 13 Dec: "we need to get visitors from gemini, claude, muse, grok, etc. as well". Vercel's referrers (28 days to 13 Dec, all
sites) show ChatGPT far ahead, then Meta AI (l.meta.ai, ~32 visitors), Perplexity (~30), Gemini (~10), Claude and Copilot (1 each),
Grok none. Every site had blocked Meta's crawler (meta-externalagent) for cost since 2026-10, yet Meta AI, and its Muse agent
(Sept 2026), was already sending visitors. It is now allowed everywhere (CDN-cached static pages). `tests/robots-ai.test.ts`.
Grok fetches with ordinary browser strings, so robots.txt neither helps nor blocks it; Claude's search reads Brave's index; Gemini
and AI Overviews read Google's; Copilot reads Bing's. Those are worked on through search, not robots.txt. Bytespider stays blocked.

## 2026-12-14 · The ad block's Amazon tiles go through our own redirect (SteerCo action A11)

- 7-9 Dec Amazon Associates AU counted 651 clicks on scentcompare-22 with 0 items while our own `buy_click` events showed ~0 Amazon
  clicks: something read the tagged Amazon links straight out of the static HTML and `/rails/<region>` JSON. KaeYoung runs the same
  block, so both sites change together (Revenue and Affiliates SteerCo, 14 Dec, action A11).
- An Amazon tile now points at `/api/go/amazon?r=<region>&a=<ASIN>|q=<name>&s=<sub-ID>`; the route builds the same tagged
  `/dp/` or `/s?k=` link with `lib/affiliate.ts` and 302s to it. A self-declared crawler or script, no User-Agent, or a script's TLS
  (no ALPN AND no Sec-Fetch-Mode) gets the same Amazon page untagged (`lib/bot-click.ts`, Rift Compare's rules). Owner,
  2026-11-22: zero false negatives, so a real person always keeps the tag; an old iPhone, a pasted link or no Accept-Language is a person.
- It is the site's one new function, on purpose: only an Amazon tile press reaches it (a handful a day), it reads no data file,
  sits under `/api/` (robots.txt already disallows it), is never cached (`private, no-store`), and only ever redirects to the
  region's own Amazon with one of our own sub-IDs. The price table's Amazon row and the phone dock are unchanged.

## 2026-12-16: the takeover pop-up, eBay only

Owner, 16 Dec: "apply the optimal recommendation to all our other sites too", "deploy these urgently. All sites should have popups",
"Depending on what they have access to" (this site: eBay; never Amazon in a pop-up), "Turn them on - the core update is not
important". An explicit override of the 2026-10-30 "no pop-ups, no interstitials" line. The shared kit (`lib/takeover-kit.ts`,
`components/TakeoverKit.tsx`, the same files on every site; DexCompare's 11-16 Dec "h3" rules: every page, 5 s close lock, once
more 45 s after a close, at most 12 a visit, never while typing, never Premium) through `components/SiteTakeover.tsx`, 16 Dec to
16 Jan 2027: the rails' live eBay tiles for the region (static /rails/<region>), tagged `<site>-<region>-takeover-ebay-<ean>`.
Event `takeover` {k, v: "ebay:<device>:k1…"}. Off: `SITE_TAKEOVER_ON = false`.

## 2026-12-17 — A member still sees the plans on /premium

Owner, 17 Dec: "for all our sites we should still have the prices and page home despite saying you're premium so people have
the option to change plans etc". A member saw only their membership card. Now the plan card (Monthly / Yearly / One-off pass,
today's prices) sits under it, their plan marked "Yours" (read from the shared service's `api/sister-premium/plan`). A member
checkout would refuse never gets a checkout button: their plan reads "Your current plan", a monthly plan gets "Switch to yearly"
(an in-place Stripe update through the same route, never a second subscription), anything else opens billing. A pass holder,
whom checkout accepts, keeps the ordinary buttons and the price-rise note; nobody already paying sees that note. Passes a member
cannot buy show as prices only. `tests/premium-member-plans.test.ts`; RiftCompare DECISIONS.md, 2026-12-17.

## 2026-12-18: The cull to what people buy (owner: "do a big cull and focus on what people actually are buying")

The 15 Dec freeze (gift test RED) is not a pause: the site keeps its weekly release. Data on 17 Dec (data/demand.json, 28 days;
the Growth report of 17 Dec): 917 buy clicks went to 155 products, every one of them a product our visitors or search already
named. 1,271 of the 2,338 listed products were there only because seven shops stock them (the stocked core) and had no buy click
or view in 28 days; 642 more were listed only because a shop's best-seller list named them, also with none. Earnings: A$17.36 in
four weeks (sc eBay, 9 orders in 30 days, 781 eBay clicks at 1.2% conversion against the network's 5.7%), Vercel A$36.36 over the
same four weeks but A$3.55 in the last week (after the 9 Dec trim and weekly releases), so last week netted +A$0.92.

- `STOCKED_CORE_LISTS = false` (lib/focus.ts): the core is still worked out and kept in state/focus.json, but no longer lists a
  product by itself. One line switches it back.
- `HOT_ONLY_MAX = 200`: hot products with no demand of our own are capped at the 200 hottest (more shops' lists, then points).
- `CAT_FLOOR = 12`: a section under 12 products is topped up with its hottest, then most stocked, culled products (no thin page).
- About 2,338 → 645 listed (simulated on the 17 Dec data). Culled URLs 301 to their category through the product layout, and
  brand, note, "smells like" and category page URLs that stop being pages go to their index (retired-hubs.json), as on 9 Dec.
- The ad rails and so the eBay takeover pop-up lead with best sellers: our own buy clicks, then hot, then most stocked
  (lib/best-sellers.ts). Never a price order, the cheapest or what is listed. eBay and Amazon stay the only rows on top (2026-12-08).
- Live with the next Monday release (21 Dec). Profit reads on the Growth report's ScentCompare line: 4 Jan (14 days) and
  18 Jan (28 days). If the 4-week net (earned minus Vercel) is still negative on 18 Jan, propose pausing the site the way
  MotorCompare was paused (Vercel project paused, workflows disabled, nothing deleted).
- KaeYoung not mirrored: 32 tracked buy clicks and A$1.43 in four weeks, too little to show a cull would change anything.

## 2026-12-18: Ad placement impressions (boxes and cases programme, W1)

No placement here sent an impression, so no click rate per placement could be worked out. `lib/ad-seen.ts` (the same file in every
repo of the programme) watches every element with `data-ad` or `data-place` and sends ONE `ad_seen` {k: placement, w: 5} per page
view when it is half in view, from 1 page view in 5 (Vercel bills per event; a reader multiplies by w). `AdSeenTracker` in the
layout starts it on each page view. Hidden placements never count. Rift Compare's placement table reads it beside buy_click.

## 2026-12-18: Direct Beauty (UK) listed

Direct Beauty (www.directbeauty.co.uk; DV Supplies Ltd, Luton, Co. 15844869, incorporated 17 Jul 2024, owner Jay Halai wrote to us)
added to the UK list as a `mixed` Shopify store. Vetted: robots.txt allows products.json, GBP, branded fragrance with real barcodes
on `/products/<handle>.json` (3423222106188 on a Zadig & Voltaire 50 ml), normal discount prices (about 40% under RRP). The site's
catalogue was re-created on 27 Sep 2026 (a replatform; the company is 17 months old), so the 3-month rule is read on the company.
Free listing, no link asked; affiliate code and shopper code requested.

## 2026-12-19: calmer pop-ups (owner)

A visitor wrote that a site of ours was "really annoying … mandatory pop up ads, with countdown timers … avoid it". The owner: "make
the pop-ups less mandatory … like 3 seconds". The takeover pop-up now locks its close button for 3 s (was 5), shows at most every
second page, never comes back on a page after it was closed (the 45-60 s same-page repeat is gone), and shows at most 6 times a visit
(was 8-12). Holdouts, Premium exclusion and the window are unchanged. Events carry a new settings version so the old and new periods
read apart.

## 2026-12-22: Crawl audit: pages Google can read whole, and reach

Bill: "I want fully optimised for crawling", and visitors first. From a crawl of the network's sites as phone and desktop Google.

- **The seasonal pages have a way in.** /boxing-day, /january-sales and /lunar-new-year were in the sitemap with no followed link to them. The deals page and the menu links whichever is in season (`salesInSeason`), as one quiet text line. The deals page also links /is-this-a-good-price and /price-report.
- **No link to a page that does not exist.** /other linked /guides/cheapest-other (a 404), and "smells like" pages linked notes too rare to have a page; those notes are now plain text (`hasNotePage`).

## 2026-12-19: Ads and pop-ups wait for traffic (traffic gate)

Owner, 19 Dec 2026: "tone it down, the pop-up ads and like even ads in general on our growing websites, until it reaches ...
consistently 100 visitors a day ... the usual ads. And then pop-ups should be like 200 visitors a day consistently. Whereas our
flagship sites ... can have those pop-up ads." Flagships (RiftCompare, DexCompare, MTG Compare, TCG Prices) are not gated.

- RiftCompare's daily job (TCGEmpire `traffic-gates.yml`, `scripts/traffic-gates.mjs`) reads each growing site's Vercel Web
  Analytics visitors, China left out (script-running bot traffic, no market there), and publishes on/off per site (no counts)
  to TCGEmpire's `traffic-gates` branch. "Consistently" = the median of the last 7 full UTC days at or above the line; once on,
  a switch stays on until the 14-day median falls under 80% of the line.
- This repo reads it once per build in `next.config` (`traffic-gate.cjs`) into `NEXT_PUBLIC_TRAFFIC_ADS` /
  `NEXT_PUBLIC_TRAFFIC_POPUPS`; `src/lib/traffic-gate.ts` gives `ADS_ON` / `POPUPS_ON` (pop-ups never without ads), falling back
  to the committed `src/lib/traffic-gate.json`. Every ad switch (strips, rails, in-content blocks, docks, banners) carries
  `&& ADS_ON`, every pop-up switch `&& POPUPS_ON` (`tests/traffic-gate.test.ts`). The gate only turns things off: a switch that
  is false stays false. Paid price rows, buy buttons and Premium are not ads here and are never gated.
- The site switches on by itself at the first build after it crosses a line. Never hand-edit the JSON to force ads on.

## 2026-12-21: the top banner ad is gone, and phones see the products sooner

Owner, 21 Dec: a visitor opened the site on a phone and saw "a search bar and 21 things I could either click or toggle" before any
product, which "made me not want to delve further"; then "The top banner ad … adds nothing … we probably should just get rid of it
completely". The compact top ad strip of 2026-12-10 is switched off for good (`PHONE_TOP_ON = false`, the same switch pattern as the
other ad switches; set it back only with the owner). It is not moved anywhere else: phones keep the price rows' paid links and the
quick views. Where the home hero had extra rows on phones (the season line, Penny's "Try" chips, the market flags, the rating line and
the sister-sites row), they now show from md (768px) up only, so a phone shows the title, the search, one row of ways in and then the
products. The header keeps the market switcher and the search.


## 2026-12-22: The phone buy bar waits until the price table has scrolled away (owner: "make it better")

After "I want all the intrusive stuff removed", the owner took our recommendation for the buy bar stuck to the bottom of phone
product pages: it no longer covers the hero or the price table. `BuyBarReveal` slides it up only once the price table has gone
above the top of the screen; hidden, it is `data-buybar="hidden"`, aria-hidden and inert. It is one line and one button (the
cheapest price, the store, its button): the paid-alternative line and any second eBay button left the bar (they stay in the hero
and the price table). `tests/buybar-reveal.test.ts`.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: The home, section and sale pages open with a price, a store and a day (AI answers)

AI assistants open these pages more than any other here: ChatGPT opened the home page 77 times and the three people sections 94 times
in the day to 22 December, and free ChatGPT answers from a page's title and about its first 200 characters. Those held no price and
no day.

- **The line** (`src/lib/answer-lines.ts`, `AnswerLine.tsx`): "Cheapest Creed Aventus (50ml) in US stores on 21 December 2026:
  US$284.00 at Fragrance Market." One sentence a region, all in the HTML, CSS shows the visitor's, like every price here.
- **Which product:** the first of the page's own order (hot, then popular; a section's popularity order) whose price is safe to say:
  in stock, the same store cheapest by item price and by delivered total (so the tile and the product page agree), and a second store
  at most a fifth dearer. Never the lowest number on the page: the likeliest wrong one. No product passes: no line for that region.
- "More fragrance" has no line (candles, hair care and sample sets: no one product speaks for it), nor has page 2 on.
- **Sale pages** name the two most wanted deals the same way, then the day in one short sentence. What the sale is, and "check the
  store's page before you buy", stand under the products, so a phone reaches the first product sooner.
- eBay, Amazon and the partners are never the store. No title, heading, description or link changed (Google freeze to 25 December).

## 2026-12-22: Second release of the day, on the owner's yes

A second release of what merged after the first one. The owner asked for urgent release of the 22 December work ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is the second release; no code changes with it.

## 2026-12-22: A product page says the price right under its heading

ChatGPT's own index keeps about 200 characters of a page, from the heading on. Our one sentence with the price, the store and the day stood under the rating
and up to sixty "Other sizes and shades", and said the product's long name before the price: on 31 of 40 product pages read live today the price came too late.

- The sentence moved up, right under the size and the barcode, and says the price first (`productLine`, `lib/answer-lines.ts`): "As of 21 December 2026: US$84.00
  at … is the cheapest in-stock price in US stores for …, 12 stores compared." On all 691 products the price now ends inside the first 164 characters.
- **It says when delivery is counted.** The store it names is the cheapest with delivery, as the table ranks them, but the sentence called its item price the
  cheapest. On 868 of 3,281 product and country pairs another store's item price is lower. Where we know the delivery it now reads "US$35.00 at …
  (US$39.99 with delivery) is the cheapest delivered price we found in US stores for …".
- Same store, price and count as before, and the same six sentences in the HTML with one shown. Titles, headings and descriptions are unchanged (title freeze to
  25 Dec). A small change only: investment in this site is frozen. `tests/answer-lines.test.ts`.

## 2026-12-23: Boxing Day sales take over from Christmas Eve

The owner, 23 Dec: "We need to start re theming the site for boxing day", "I don't think any of the Christmas theme is going to
convert to any money as none will be buying at this time", "We want to leverage as much boxing day promotions as possible".

- **The sale calendar (`lib/offer-calendar.ts`, the same file on every site):** `boxingDay` now runs 24 to 26 December in the
  visitor's own time (Amazon AU and many AU and UK shops open their Boxing Day sale on Christmas Eve), labelled "Boxing Day
  sales"; 27 to 31 December is "Boxing Week" (`afterChristmas`). The bar under the header (`OFFER_BAR_PHASES`) now shows on
  Boxing Day, through Boxing Week and in the January sales' first week (`newYear`, 1 to 7 January), still without the paid button.
  On a site with a Boxing Day page the bar links it on Boxing Day too (`hrefs.boxingDay`).
- **The Christmas look ends on 23 December** (`lib/season.ts`): the hat, the red and green line and the gift card go on Christmas
  Eve, three days early. No palette, snow or new decoration replaces them: the winter look test (wt1, 21 Dec) lost buy clicks.
- Copy says only what is true: Boxing Day sales, our own prices today, TCGplayer's standing offer. No invented discount.
- Undo: `if (d >= 24 && d <= 26)` back to `d === 26`, `OFFER_BAR_PHASES` back to the three sale days, the Christmas window back to
  26 December. Pinned by `tests/offer-calendar.test.ts` and the season tests.

## 2026-12-23: The brand, guide, note and deal lists open with real prices (AI answers)

ChatGPT's own index (OAI-SearchBot) read /brands 218 times in one day, more than any other page here, then the cheapest guides, the "-priced" posts and the
"smells like" pages. It keeps the title and about 200 characters from the heading on, and on these pages those 200 characters explained the page: no price and no
day, so there was nothing to quote.

- **Fourteen kinds of page now open with a sentence of store prices**, one a country, all in the HTML, CSS shows the visitor's (`lib/answer-lines.ts`,
  `AnswerLine`): the brand list (what a typical bottle of the five most stocked houses costs at its cheapest store) and each brand; the cheapest guides (their
  table's own first two rows) and the country guides; "smells like" and its index; the notes; /deals, /black-friday and /cyber-monday; /popular;
  /compare-perfume-prices; the Hot 100 (its two biggest rises); the price report (its two typical prices); and the posts whose address ends in "-priced".
- **What may be named:** only a price a second store backs up (`backedBest`: at most a fifth dearer; a guide's own first row, half again), in the page's own
  order, two different fragrances rather than two sizes of one. "Cheapest" is said only of the row that is the cheapest of the table under it. A typical price
  needs five bottles in stock. A "smells like" page names one of its first three cards; its index, only the closest. A note's page names the bottles called after
  the note first (Oud Wood for oud), else the most wanted that list it.
- **The old intros are cut to one short sentence** to make room: on a phone most of these pages start a line or two lower than before, the sale pages sooner
  (their small print stands under the products). The twelve brand tiles say what a bottle typically costs instead of "products compared".
- No title, heading, description or link changed. Every page is still a static file with no script for this. `tests/answer-lines.test.ts`.
- **Undo:** take `<AnswerLine say=…>` off a page. A small change only: investment in this site is frozen.

## 2026-12-24: Cosmetics Fragrance Direct (Australia) added

The owner of cfdirect.com.au asked to be listed and whether we can match by barcode. A family-run Shopify store in Brisbane, Australian dollars, with an
ABN, address, phone and email on its terms page and products going back to 2019. `robots.txt` allows its product feed. Most SKUs are the barcode on
the box, and many descriptions repeat it. It also sells make-up and skin care, so it is `mixed`: only fragrance products get a barcode lookup.
Undo: delete its line in `src/content/stores.ts`.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down (owner)

Bill, 25 Dec 2026: "It should be bronze. Bronze is free tier. Bronze, silver, gold, and then diamond ... diamond is the LGS functionality, and it
should be quite a lot more expensive", "silver should start at our lowest price currently", "a drop-down menu of premium ... for all of our websites".

- **Plans.** Silver is what Premium was (US$4.99 a month or 39.99 a year, 5.99 / 49.99 for new subscribers from 1 January 2027); Gold US$9.99 / 79.99;
  Diamond, for stores, US$79.99 / 799.99. The shared account bills them; a member keeps what they pay for. Passes give Silver.
- **/premium** is the shared plan page (`components/plans/`, the same files on every site; `lib/plan-config.ts` is this site's own words).
- **Eleven tools** at `/premium/<tool>` (noindex): nine for Gold, two for Diamond. Everyone sees the first five rows.
- **Data: independent stores' own prices only.** eBay's and Amazon's terms do not allow a paid tool built on their data, so their rows never reach
  these files (`tests/gold.test.ts`). `scripts/gold.ts` folds each price update into `data/gold/store-history.json` and writes
  `data/gold/gold-<MARKET>.json`; `lib/gold-source.ts` is where this site's products and stores come from. Seeded from the daily data files in git since 5 November. The site is released once a week, so a member's browser reads the day's file from `main` through `/api/gold/<market>` (`next.config.js`) and the list is never a week old; the pages themselves are static.
  The ops check "Premium tool files" is red when they are over four days old.
- **The header and the phone menu** carry the Premium drop-down with every tool. The cheapest price and every price row stay free.

## 2026-12-25: One full-screen hero, scroll motion and a lit stage

Owner, 25 Dec: the hero should be "just one massive screen, and it filled up the entire screen", with "more scroll animations" and
graphics instead of one flat colour. The home page's hero (`components/home/Hero.tsx`) now fills the first screen: the same headline,
answer line, search and regions, then five wanted bottles of the visitor's region over still water, fanned in 3D and opening as you
scroll, and six ways in. `HeroPicks.tsx` (two cards beside the words) is gone; `lib/hero-picks.ts` still leads the hand and draws the
share card. The gift pill, the ad block, shelves, headings and URLs are unchanged. The creators pill left the hero; /creators keeps its
menu link.

All of the look is one block at the end of `globals.css` (`show:start` to `show:end`). Motion is CSS scroll timelines only: transforms,
nothing fades in or hides, no script, and all of it is off for reduced motion.

## 2026-12-25: The sitemap offers fewer, better pages with true dates (owner: "completely redesign the way we get SEO"; "make sure we redesign the other sites too")

- **Pages for shops, partners and lawyers are not offered** (contact, creators, widgets, embed, advertise, list your store, legal), nor the Black
  Friday and Cyber Monday pages outside 1 October to 7 December. They stay live, linked and allowed. One list: `lib/sitemap-rules.ts`,
  `tests/sitemap-rules.test.ts`.
- **A date is the day something changed.** Every address said "changed today", which teaches Google to ignore the date. A product carries the
  day its lowest price last moved, a brand its newest product's, guides and "smells like" pages none.
- **The 107 note pages are out of Google** (a googlebot tag; every other engine may keep them): lists of the same bottles that had brought no
  visitor in 90 days. Products, brands and "smells like" pages stay.

## The sign-in page: a Google button that is there from the start (2026-12-25)

Owner: "continue with Google always takes a couple milliseconds longer to load … it needs to be the same size". Google's script draws its button inside an iframe, late and at most 400px wide. So our own "Continue with Google" link, the same size as Discord's, is in the page from the start and works by itself (the redirect sign-in); once Google's in-page button has loaded it is laid over the link at the same size (`GoogleLayer.tsx`), and nothing moves. `tests/signin-page.test.ts`.

## 2026-12-25: The product lists get the home page's look (owner)

Bill: "now we've got to focus on our other pages, like our database page … I think it can be designed so it's much nicer. Same as for like
all the other sites." The section lists, brands, notes, smells-like, deals, popular and new pages: a head with three of the list's own
bottles fanned beside it; sections as pills with their drawing; one bar with the search, "In stock near me" and three price caps, everything
else in a Filters sheet (brand, concentration, size, rating); a tile is the store's photo on a lit plate tinted by section, then words, with
no box around it; the same tiles as a price list (`html[data-wall]`, `WallView.tsx`, remembered as `scent_wall`); the top houses and every
perfume to match shown by a bottle; scent notes on a wash of their family's colour. Restyled, not rebuilt: words, titles, h1, JSON-LD, URLs,
links and matching are unchanged, the pages are still fully static, and `Browse` still filters `/search-index.json` in the browser. The
look is the `wall:start … wall:end` block of `globals.css`; the motion moves things and never hides them, and is off for reduced motion.

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  the shared account service's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-25: Product, set and guide pages: the photo leads

Bill, 25 Dec: "Now we've got to focus on our other pages ... So yeah, we got to redesign all the other pages of our websites now
that we got the homepage right."

- **Product page.** The photo stands on a lit plate. On a phone it is beside the name instead of above it, so the price is in the first screen.
- **Lists** (brand, army, category, series and theme pages) were rebuilt earlier today.
- **Guides.** The product photos stand as white cards on a soft gradient, under the title.
- **Unchanged:** addresses, titles, headings, structured data, price tables, paid rows and their order, ads.
- Styles are one block, `stage:start ... stage:end`, near the end of `globals.css`.

## 2026-12-26: Pasteur Pharmacy (United States) added

The owner of pasteurpharmacy.com asked to be listed. A New York pharmacy on Shopify, US dollars, with its company name, street address and phone on
its terms pages and products online since August 2025. `robots.txt` allows its product feed. Most SKUs are the barcode on the box; the few that are
its own numbers fail the check digit and are left out. It sells far more than fragrance, so it is `mixed`: only fragrance products get a barcode lookup.
Undo: delete its line in `src/content/stores.ts`.

## 2026-12-26: No star rating on the home page (owner)

Bill: "I think we can get rid of our rating from our website homepages - i think its pointless for now. 39 is too few and a rating
under 4.5 isnt particularly good". The home page no longer shows the score or the reviews beside it. Visitors can still rate the site
from the footer, and the scores keep being collected, so the block can come back when the number helps. Reviews of a perfume on its own page are not part of this and stay.


## 2026-12-26: One lost script file no longer blanks the page

Google's live test of a DexCompare page (same Next.js version, 25 Dec) came out as an empty `<body>`: two script files did not load and React
wiped the page the server had sent. Broken on purpose, 19 of 26 files blanked a YGO Compare page and 11 of 15 a FigureCompare one.
`src/lib/keep-page.ts`, an inline script first in `<head>`, keeps the page as sent when a `/_next/` script fails and puts it back if it is wiped.
Every browser gets the same; it does nothing while nothing fails. Not proven to be why Google leaves pages out. `tests/keep-page.test.ts`.

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-28: Filters are all in view on a phone

A RiftCompare visitor on a phone could not get at the card filters ("il est plutôt difficile d'accéder aux différents filtres des cartes en
haut"). Checked on every site at 360 and 390px: the rows of pills over the lists scrolled sideways with a hidden scrollbar, so only two or three of them showed and nothing said there were more (on a mouse, some could not be reached at all). Bill asked for the fix on every site at once.

A row that does not fit now ends in a "More" button that opens all of it, wrapped (`src/components/MoreRow.tsx`); a row that fits has none.
Nothing moves on load, every link stays in the HTML, headings and addresses are unchanged. Not chosen: wrapping every row from the start,
which pushed the products down up to 400px. A new row of pills goes inside `MoreRow` (`tests/filters-in-view.test.ts`).

The section row wraps too: on tablets and computers it showed 4 or 5 of 7 sections with no hint of the rest (seen on the live site after
the release). It is hidden on a phone, where the header carries the sections.

## 2026-12-26: A product's name says its house once

49 of today's names said it twice: "Rabanne Paco Rabanne 1 Million", "Estée Lauder Estee Lauder Beautiful", "Clinique Happy by Clinique,
1.7 oz". `tidyName` now drops the house's old name (`OLD_HOUSE_NAMES`), the unaccented spelling, a "by <house>" in the middle and
"- <house>" before a bracket. Names that belong to the perfume stay (Mon Guerlain, My Burberry, Irresistible Givenchy), and a house is only
ever cut as a whole word. Names change with the next import; slugs never do (`data/state/slugs.json`). Real titles in `tests/title.test.ts`.

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- One row on a phone: the search is a button that lays its box over the row (`PhoneSearch`, also what the bottom bar's Search opens),
  the section strip shows on tablets only (the menu and the home page have the same links), and the hero shows its search.
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-27 · Boxing Day look off

The owner, 27 Dec: "boxing day is now over so the sites should now go back to default theme with smarter ad placements".

- **Look:** the Boxing Day and Boxing Week dressing ends on 26 Dec (it was set to run on to 31 Dec, then a January sales bar). The offer bar at the top is gone.
  The `/boxing-day` and January sales pages keep their addresses and plain text links: Reddit posts point at them.
- **Ads:** unchanged here; the in-page fix of the same day was for the card sites' TCGplayer block.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-28: Louder ads on the sites that are not about trading cards

Owner: "For our non-TCG websites, I think we need to go hard on the ads. Go much, much harder on all of the ads ... So much more pop-ups, much more everything.
Whereas for our TCG websites, let's not do that", and the same day "we don't want to hurt the Google ranking ... Or like ChatGPT ... we probably shouldn't have a
timer on it. And they should also look much nicer". The same change is on Compare Empire, ScentCompare, BrickCompare, FigureCompare, CamCompare and WargameCompare.

- **Top shelf** (`TopShelf.tsx`, tag `top-ebay`): one eBay row under the header on every page. 112px on a phone, 90px on a computer, reserved in the server HTML, so
  the page's own heading still starts on the first screen and nothing moves.
- **"Suggested for you"** (`SuggestPanel.tsx`, tag `suggest-ebay`): products like the ones the visitor opened, else the popular ones. A tab at the side on every page; it
  opens itself on pages 2, 5, 9 and 14 of a visit, and on a computer's first page after a screen of scrolling. Minimise holds for the visit, "Don't show again" for good.
- **Where the limit is:** it never opens itself on the first page of a phone visit, because Google marks down a page that covers itself for people arriving from
  search on a phone. Most visitors see one page, so there the shelf does the work. No timer, no backdrop, never over a buy button or while typing, never Amazon
  (its terms), never for Premium members. Account, legal and contact pages have neither.
- The traffic gate (ads only from 100 visitors a day, 2026-12-19) no longer holds this site: `NOT_TCG` in `lib/traffic-gate.ts`. Back on: the in-content block and, from 1600px, the side rails. `PhoneTopAd.tsx` is gone, replaced by the shelf.
- The older takeover, corner deals card and phone dock stay off: the panel took their place.
- Reading it: `suggest` events (k: shown, open, minimise, close, click) and the two tags in eBay's report. No earnings are promised: these sites' audiences are small.

Off switches: `TOP_SHELF_ON` and `SUGGEST_ON` in `src/components/MoreAds.tsx`. Tests: `tests/more-ads.test.ts`.

## The quick view opens on eBay (2026-12-28)

Bill, 28 Dec: the listings "should be at the very, very top of the quick view … on the right side, and they should be above the price rows …
and then you have all the price history, and then you have the price row". Quick view only.

- **Computer:** photo, name and the cheapest price with its store on the left; on the right eBay, the price history as a plain 110px line, the
  price rows, then Share. A phone stacks the same order with a small photo beside the name.
- A product with no stored listing shows one slim tagged "Search eBay" row and claims no price.
- The static `/q/<slug>` file now also carries each region's tagged eBay search and its price history (the product page's own data). No
  eBay call, no Amazon in the block, no change to any page's server HTML. Same placement, `quickview_tile`.

## The Christmas line is off (2026-12-28)

Bill, 27 Dec: "the sites should now go back to default theme". A live check on 28 Dec still found the 3px red and green line at the
top of every page: `layout.tsx` writes `data-festive` into the page all year, and the festive rules asked only for that. They now ask
for `data-season="christmas"` as well, so the visitor's own calendar ends them. On phones the product page's Share button also covered
the photo's corner; it now drops to its own line when the two do not fit.

## Is January a good time to buy perfume, and scroll-driven blocks in posts (2026-12-29)

Bill, 29 Dec: new-year guides on every site, "make them really cool, dynamic, like have some scroll animations". The post answers one
question from our own history: each bottle's cheapest price on 27 to 30 November against 28 December, bottles with 2+ stores in that
country. Every such figure is dated in the text; the price table is live.

- A section may carry `html`, a block from `src/lib/story.ts` (`src/app/story.css`): plain HTML and CSS scroll timelines, no script,
  readable without motion, still for reduced motion.
- The history starts on 10 November 2026, so no claim is made about any other season.

## 2026-12-29 · The home page shows what the site does while you scroll, and the search box can be tried with a tap (owner)

"when you scroll down, it visually like shows you like what our website does ... like the price rows and everything in a very, very like very cool
dynamic visual way", and "some suggestions in the search bar for people to click on ... it kind of auto fills it".

- `components/home/PriceStory.tsx`, right after the ads under the hero: one still stage, four steps set by the scroll (`use-moving-stage.ts`). A
  search is typed, the shops' prices arrive, they fall into order with the cheapest on top, then the price line draws. It answers "is this a shop?"
  by showing: you buy from the store, never from us.
- Every figure is real and in the shop's own currency: a product four or more independent shops have in stock today, five of them spread from the
  cheapest up (none over 1.6 times it, so the gap is not flattering), and its recorded daily prices. No eBay or Amazon price is in it. No
  such product in a market: no section.
- Only opacity and transform move (the line is revealed by a clip). Nothing is pinned under reduced motion or in a window it does not fit: the steps
  are buttons then. The scene is hidden from screen readers; the four steps and the link to all the prices are words in the HTML.
- `components/home/SearchTries.tsx`: up to four searches under the hero's box. A tap types one letter by letter, as keys would, so the box's own list
  opens. It never sends the search. On a phone the box is not focused, because the keyboard would cover the list.
- Counted as `home_moving` `story:step:N`, `story:open` and `story:try:N`. The shared files are the same on every site; `story-site.tsx` and
  `HomeStory.tsx` are each site's own. `tests/price-story.test.ts`.
- Here: one bottle a region, all in the HTML, the visitor's shown (`useRegion`).
- The "Suggested for you" card does not open itself over the story's prices, as over a buy button (`.ps-scene` in `SuggestPanel.tsx`, the same file on the six
  non-card sites); it opens right after, and its tab stays.

## 2026-12-29 · The scroll story sits after the ads and the products (owner)

"the scroll through demo should come after and all the ads and everything should still be the main focus on the homepage"

- `HomeStory` moves from right under the hero to below the ads, the moving prices, the product rows and the guides, just above the page's closing
  text and questions. This replaces the place given in the entry above. The story itself and the searches under the search box are unchanged.
- Never put it above an ad, a price row or a product row again. `tests/home-story-place.test.ts`.

## 2026-12-29 · Amazon's API is shared out by buy clicks (owner)

Bill: "We should give the API based on the ratio of buy clicks a site gets." Every site shares one Amazon allowance per country, and
since about 8 December Amazon sizes it by what the API's links sell. The 28 days to 28 December set each site's share of about 3,300
US calls and 1,000 calls in each other country (searches in one import plus price calls in one build). Here: US 180 searches and 50 price calls, 20 and 50 elsewhere (was 2,000/200 and 600/100). The 500 priced products still cover every ASIN we know today.
The numbers are ceilings: an environment variable can only lower them, and prices, matching and links work as before. This replaces the
splits of 2026-11-19 and later. To change it, take fresh buy-click totals for all sites and change every site together.

## 2026-12-30 · Price charts: 1 and 7 days free, the full history is Premium (owner)

Bill: "for non-premium accounts, they can only see like a 1-day change and a 7-day change. Whereas for premium users, they get the full
price history data. So the site should default to a 7-day change", and a press on 30 days, 3 months or All should "show like, get premium now".

- Every chart opens on 7 days, for members too. 30D, 3M and All are shown with a small padlock; a press opens one quiet line in place with a
  link to `/premium?from=price_history`. It never opens by itself. A range the record cannot fill yet is not offered (3M needs more than 91
  recorded days), and a product with a week or less has nothing locked. Rules: `src/lib/history-access.ts`, `components/HistoryRanges.tsx`.
- Pages and the quick view's data are one CDN copy for everyone, so they carry only the last week and the number of recorded days. A member's
  browser asks for the rest from its own CDN-cached route. The lock is on the page, like the Gold tools: the record itself is no secret.
- **The paid ranges draw the shops' own prices only**, never eBay's or Amazon's: their terms do not let us sell their data.
- Market index charts, a member's own collection chart and guide texts are not changed.

## 2026-12-30 · The item page follows the quick view (owner)

"I want that structure for our item pages as well. Right now we have the best price on the item page. I don't like that ... We don't need to
have that there. Yeah, have the same format, please."

- Left: the photo and the name, TCGplayer's listings, the price alert. Right: eBay's live listings, the price history, then the price rows. A
  block with nothing in it is not drawn. A phone reads one column: product, eBay, TCGplayer, history, alert, rows.
- The best-price box and the jump links are gone. The one-line answer under the name stays (search and AI assistants quote it), with one link
  down to the price rows.
- The listings are the quick view's own blocks and data: no new call to eBay or TCGplayer, never a price row, a rank or "the cheapest".
- Unchanged: addresses, titles, the h1, JSON-LD, the order of the price rows.
- Here: no TCGplayer. eBay is the day's stored listing or a tagged search, tagged `item_ebay`. The box's paid alternative line, its "lowest in N days" tag and its big shop button went with it.
- `tests/item-page-order.test.ts`.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: On phones a price row takes two lines

The name, votes, stock line, price and button shared one line, so on a 390px screen "Amazon" broke into "Amaz / on" and its stock label ran
to seven lines. Below 640px the name and stock line now take the full width and the price and button sit under them. Computers are unchanged.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30 · No page spotlights the best price or the store that has it (owner)

"we should not have like an area saying like just specifically spotlighting the best price, like buy from, like cheapest at this site [...] It should be like
a non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top [...] I think it should be like global
standard."

- Gone everywhere: a box, sticky bar, button, tile line, answer sentence, FAQ answer, share text or link picture that names one store as the cheapest.
- In their place: "From $X · N stores" and a link to the price rows. On a phone the bar at the bottom says "See all prices" and goes to the rows.
- Kept: the rows themselves with the small Best price tag, paid rows on top, lists of deals on several products, carts and basket plans, price alerts.
- Expect fewer one-tap clicks to stores from the release date: the short cuts to one store are gone. It is not a fault.
- `tests/no-price-spotlight.test.ts`.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2026-12-31 · A fast scroll speeds the home page's scroll animations up and skips none (owner)

"if I scroll relatively or moderately fast then it skips a lot of the animations which sucks - it should just speed it up but not skip them".
Measured: even a steady 500 pixels a second showed step 1 and then nothing until the scroll rested, because a passing scroll was kept from
changing anything (2026-12-29) and then went straight to the last. That rule is gone.

- `components/home/use-moving-stage.ts` (the same file on every site): the steps follow the scroll one after another, up or down, none left out.
  When the scroll is quicker than they are, every animation on the stage runs quicker (its playback rate, at most 6 times, no step under 240 ms)
  and is back at its calm pace once it has caught up. A tap still goes straight there; reduced motion is unchanged.
- The stage stands still a little longer (56% of a screen for a step of the story, was 42; 44% for a board of moving prices where there is one,
  was 38), so that a quick scroll has room for all of them.
- The story's search results had been there before the search was typed (the CSS variable they wait for was out of their reach). They now arrive as
  it is typed, and the typing is a fifth quicker.
- Checked at 500 to 5,000 pixels a second, with thumb flicks on a slowed phone and with a wheel: every step shows up to about 1,500 a second and
  on repeated flicks. A single sweep of three or more screens a second can carry the stage off the screen before its last step.
  `tests/price-story.test.ts`.

## 2026-12-31 · Google reads a short list; every other engine keeps every page (owner: "less is more")

- Bill: "lets cut down on stuff to make our SEO better - less is more". In 90 days Google had shown 28 of the 300 products we listed, 5 of 55 brand pages and
  4 of 41 "smells like" addresses (no clicks).
- Google is asked to read the 150 most widely stocked products (`GOOGLE_PRODUCTS`, `lib/index-tiers.ts`; by store count, not hype, so a page does not flip with the
  week's hype), every product search already finds, their brands, the categories, guides and blog. The other products and the "smells like" pages say noindex to
  Google by name only.
- They stay live, linked and open to Bing and the others; IndexNow still sends the longer list. Off switch `GOOGLE_CORE_ONLY`. `tests/google-core.test.ts`.

## 2027-01-01: The region row is on the phone home page (owner)

Owner: "On mobile phone we should include the region switcher on the home page to pick a region".

- It replaces the phone rule that hid the row (26 November and 21 December, to cut clutter above the products): one line under the
  search, flag and code, every region in view, no second row and no sideways scroll.
- `globals.css` `region-strip` is the same block on every site; the header keeps its own region menu. Nothing changes at 640px and up.
  `tests/phone-region-row.test.ts`.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: Hidden from Google no longer means hidden from Brave and Claude

Owner, 1 Jan: "we need to capture all of these AEO opportunities". A page held back from Google alone carried
`<meta name="googlebot" content="noindex, follow">`. Brave, one of the indexes Claude answers from, has no sitemap or IndexNow: it meets
pages through its own browser, and that code (`brave/web-discovery-project`) throws away a page when the letters "noindex" stand anywhere
in its `<head>`, without asking which engine they name. Read live the same day: seen on our other sites; this one builds the same tag.
The tag now says `none`, Google's documented short form of `noindex, nofollow`. Google's answer is the same, the page stays out; the only
difference is that it no longer follows that page's links, and the pages we want in Google are linked from the home page and the
sitemap. Not a header (`X-Robots-Tag: googlebot: noindex`): we could not confirm that Bing reads the name in it. Brave still has to meet
each page, so this opens the door and promises nothing. Undo: write `{ index: false, follow: true }` back.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: eBay and Amazon always open the price rows; one "View deal" button

Bill, 2 January 2027: "EVEN IF THERE ISNT A PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY
"CHECK ON XXX"", "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN", on all our sites. TCGplayer does not sell what this
site compares, so here it is eBay, then Amazon.

- Both rows are always drawn, each a tagged link; with no price the button says where it goes and no number is made up.
- The partner stores with their own feed price stay ranked among the stores (8 December) and wear the grey button.
- One button, two colours, same words: `lib/buy-button.ts`, pinned by `tests/three-rows.test.ts`. Green is no claim of being cheapest: the small tags still say that.

## 2027-01-02: small region switches where prices are read

Bill: "there should be some more small areas that helps the users switch regions in our websites". The header and the home page had the switch; someone who
landed on a list, an item or a quick view had to scroll back up for it. `src/components/RegionLine.tsx` is one line, a flag and the region's name with the browser's own
menu behind it, and it now stands on lists, by the price rows, in the quick view and in the footer wherever one was missing. It is 4 files here.

- The choices are the site's own `ACTIVE_REGIONS`: a region added or closed changes every switch with no edit.
- It uses the header's own way of switching, so the pick is remembered and the page reprices or moves to the same page in that region.
- Never a pop-up, a banner or a heading, and no price is converted. 32px to the eye, 44px to a finger.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.

## 2027-01-02: Premium leads with the price lock

Owner: "Please make it clear that the prices are locked in for premium and it wont go up if you pay today when the prices go up"; "this is a big
selling point". The promise was the last clause of a small grey note.

- Under the plan page's main button there is now one plain box (`components/plans/PriceLock.tsx`): the lock first, then the March rise and what
  waiting costs. Each paid plan says its own price is locked in, and so do the padlock offers.
- It always names the normal price, never the New Year one: that 20% lasts a year, then the joined-at price applies.
- What is true in the billing: a running plan stays on the price it was bought at, monthly or yearly. Changing plan or billing, or cancelling and
  joining again, takes that day's price, and a pass is paid once and locks nothing. The page says so under "Will my price go up?".
- So never move a member's running plan to a dearer price: the page promises it. The dated box goes by the clock on 1 March 2027; the lock stays.
- `tests/price-lock.test.ts`.

// Advice and opinion posts, written as data and drawn by the advice layout in
// src/app/blog/[slug]/page.tsx, so every pick is a live price table for the
// reader's own country.
//
// Rules (DECISIONS.md "Advice posts"): one question per post; opinions rest on
// what a product's own name says it is, how widely it is stocked and what it
// costs, never on invented reviews or figures we have not measured; written as
// the ScentCompare team, for anyone who wears fragrance.
import { storyBars, storyFigures, storyTimeline } from "../lib/story";
import type { Post } from "./blog";

export const ADVICE_POSTS: Post[] = [
  {
    slug: "is-january-a-good-time-to-buy-perfume",
    title: "Is January a good time to buy perfume? We checked the prices",
    short: "Is January a good time to buy?",
    description: "In the US, two bottles in three cost the same on 28 December as at Black Friday, or less. In Australia it was about half. What to buy now, and what to leave.",
    date: "2026-12-29",
    art: "unisex",
    sections: [
      {
        p: [
          "Yes in the US and Canada, if the bottle you want is still at its Black Friday price, and most are. On 28 December 2026, 68% of the bottles we compared in the US cost the same as their Black Friday low, or less. In the UK it was 55% and in Australia 52%, so there you need to check the bottle first.",
          "We compared each bottle's cheapest price from 27 to 30 November with its cheapest price on 28 December, in every country we cover. Only bottles that two or more stores sell in that country count.",
        ],
        html: storyBars("Bottles that cost no more on 28 December 2026 than at Black Friday", [
          { label: "United States", value: 68.5, show: "68%", note: "433 of 632 bottles" },
          { label: "New Zealand", value: 68.3, show: "68%", note: "140 of 205" },
          { label: "Canada", value: 67, show: "67%", note: "347 of 518" },
          { label: "Europe", value: 55.8, show: "56%", note: "332 of 595" },
          { label: "United Kingdom", value: 55.3, show: "55%", note: "302 of 546" },
          { label: "Australia", value: 51.7, show: "52%", note: "307 of 594" },
        ], 100),
      },
      {
        h: "How much more does a bottle cost now if you missed the sale?",
        p: [
          "When a price had gone back up, the typical rise was 14% in the US, 11% in the UK and 17% in Australia. That is worth waiting out if you aren't in a hurry. It isn't a reason to panic if you need the bottle this week.",
          "Some went the other way. Of the 632 bottles in the US, 122 were cheaper on 28 December than they had been at any point over the Black Friday weekend.",
        ],
        html: storyFigures([
          { show: "122", label: "US bottles cheaper than at Black Friday" },
          { show: "311", label: "the same price, within 1%" },
          { show: "199", label: "dearer, by 14% in the typical case" },
        ]),
      },
      {
        h: "Which bestsellers got cheaper, and which went back up?",
        p: ["Four that fell and four that rose, all among the bottles most US stores stock. The pale bar is the Black Friday price. These are dated prices, so open the bottle's own page for today's."],
        html: storyBars("Cheapest US store price on 28 December 2026, against Black Friday weekend", [
          { label: '<a href="/product/creed-virgin-island-water-100ml">Creed Virgin Island Water, 100 ml</a>', value: 289, show: "$289.00", before: 348, beforeShow: "$348.00 at Black Friday" },
          { label: '<a href="/product/creed-silver-mountain-water-100ml">Creed Silver Mountain Water, 100 ml</a>', value: 275, show: "$275.00", before: 324.95, beforeShow: "$324.95 at Black Friday" },
          { label: '<a href="/product/maison-francis-kurkdjian-baccarat-rouge-540-edp-70ml">Baccarat Rouge 540 EDP, 70 ml</a>', value: 259.99, show: "$259.99", before: 269.99, beforeShow: "$269.99 at Black Friday" },
          { label: '<a href="/product/mancera-cedrat-boise-120ml">Mancera Cedrat Boise, 120 ml</a>', value: 68.98, show: "$68.98", before: 77.98, beforeShow: "$77.98 at Black Friday" },
          { label: '<a href="/product/creed-aventus-50ml">Creed Aventus, 50 ml</a>', value: 284, show: "$284.00", note: "up from $249.99" },
          { label: '<a href="/product/tom-ford-black-orchid-eau-de-parfum-spray-100ml">Tom Ford Black Orchid, 100 ml</a>', value: 137, show: "$137.00", note: "up from $125.44" },
          { label: '<a href="/product/jean-paul-gaultier-le-male-elixir-parfum-for-men-125ml">Le Male Elixir, 125 ml</a>', value: 107.99, show: "$107.99", note: "up from $94.98" },
          { label: '<a href="/product/jean-paul-gaultier-le-beau-eau-de-toilette-spray-125ml">Le Beau EDT, 125 ml</a>', value: 83, show: "$83.00", note: "up from $68.98" },
        ]),
      },
      {
        h: "Is the 100 ml bottle worth it over the 50 ml?",
        p: [
          "Usually, and it can save you more than waiting for a sale. We found 47 scents that US stores sell in both sizes. The 100 ml typically costs 39% more than the 50 ml, for twice the perfume. In the UK it was 33% more across 42 scents, and in Australia 28% more across 40.",
          "Tom Ford Oud Wood is a clear case: $149.99 for 50 ml and $184.98 for 100 ml in the US on 29 December, counting only sizes that two or more stores had. Buy the small one when you haven't worn the scent for a full day yet. Half a bottle you don't like is no saving.",
        ],
      },
      {
        h: "What do the bottles most stores stock cost today?",
        p: ["These prices are live, and in your own country's currency. The product page shows each bottle's price history, which is how to tell a sale from its usual price."],
        picks: { title: "Bestsellers {region}, cheapest first", match: ".", limit: 10 },
      },
      {
        h: "When are the next big perfume days in 2027?",
        p: ["These are the gift dates that come next. Our price history starts on 10 November 2026, so we can't yet show you whether shops cut prices for them. We will be recording every one."],
        html: storyTimeline([
          { when: "14 February", title: "Valentine's Day", text: "The next big gift date. Check delivery times before you count on a store you haven't used." },
          { when: "7 March", title: "Mother's Day in the UK", text: "Two months ahead of most other countries." },
          { when: "9 May", title: "Mother's Day in the US, Canada, Australia and New Zealand", text: "Look at 100 ml bottles of a scent she already wears." },
          { when: "20 June", title: "Father's Day in the US, UK and Canada", text: "Australia and New Zealand hold theirs on 5 September." },
          { when: "26 November", title: "Black Friday", text: "Our first chance to compare one year with the next.", soon: true },
        ]),
      },
      {
        h: "What we'd do",
        p: [
          "Look up the bottle you want and read its price chart. If today's price sits at its low, buy it now. In the US and Canada there was a two in three chance of that at the end of December.",
          "If it has gone back up by 10% or more, leave it and compare the other size. If you're buying for the first time, get the smallest bottle or a [travel spray](/blog/travel-sprays-and-minis-priced) and keep the saving for the size you'll finish.",
        ],
      },
      {
        h: "Do perfume prices drop after Christmas?",
        p: ["Some do. Between Black Friday and 28 December, 122 of 632 bottles in the US got cheaper and 199 got dearer. The rest didn't move. The total for all our bottles did not fall by even 1% between 14 and 28 December in any country we cover."],
      },
      {
        h: "Should I wait for the next Black Friday?",
        p: ["Not for a bottle you want now. Taken together, the 632 US bottles were 2.5% dearer on 28 December than over Black Friday weekend. The gap between two stores on the same day is often larger than that, and [today's biggest savings](/deals) lists the widest ones."],
      },
    ],
  },
  {
    slug: "mens-colognes-every-store-stocks-priced",
    title: "The men's colognes every store stocks, priced at the cheapest one",
    short: "Men's colognes, priced",
    description: "Sauvage, Bleu de Chanel, Aventus, Eros, Le Male, 1 Million, Acqua di Giò: the men's fragrances the most stores carry, at the cheapest store in your country today, and how far the same bottle's price spreads.",
    date: "2026-11-05",
    art: "men",
    sections: [
      {
        p: [
          "A handful of men's fragrances account for most of what fragrance stores sell, and because every store stocks them, they are also the bottles with the widest price gaps. The same 100 ml of Sauvage, matched by the barcode on the box, can cost a third more at one shop than at another on the same day. This post lists the bestsellers the most stores in your country stock, cheapest store first, and refreshes every day.",
          "Two things to check before you buy. The concentration: Sauvage alone comes as an eau de toilette, an eau de parfum, a parfum and an elixir, and they are different products at different prices, so make sure the row you click is the one you want. And the size: a 60 ml is rarely a better deal per millilitre than a 100 ml, but it is the right buy if you own ten bottles already.",
        ],
      },
      {
        h: "The designer bestsellers",
        p: ["The names people type into our search most: Dior, Chanel, Versace, Jean Paul Gaultier, Rabanne, Armani and Yves Saint Laurent. Each row is the exact bottle at every store that has it in stock."],
        picks: { title: "The men's bestsellers {region}", match: "sauvage|bleu de chanel|eros|le male|1 million|one million|acqua di gi|dylan blue|stronger with you|spicebomb|invictus|the one|\\by\\b.*(edp|eau de parfum)|bad boy|phantom|le beau|wanted|code|boss bottled|allure homme|terre d'hermes|man in black", cat: "men", limit: 12 },
      },
      {
        h: "The niche men's favourites",
        p: ["Creed Aventus, Parfums de Marly Layton and Herod, Xerjoff Naxos and Tom Ford's Oud Wood are the ones that make a cheaper store worth finding: at this price, a 10% gap is real money. Many of these are sold for anyone, so the ones labelled unisex are in the [unisex section](/unisex)."],
        picks: { title: "Niche favourites for men {region}", match: "aventus|layton|herod|naxos|oud wood|green irish tweed|percival|althair|pegasus|erba pura|tobacco vanille|ombre leather", limit: 10 },
      },
      {
        h: "Aftershave and the rest of the line",
        p: ["An aftershave balm or lotion from the same house is usually the cheapest way into a scent, and the deodorant and shower gel are where a gift set earns its price. Those are in the [body section](/body); the houses' boxed sets are in [gift sets](/sets)."],
        picks: { title: "Aftershaves and balms {region}", match: "aftershave|after shave", limit: 8 },
      },
    ],
  },
  {
    slug: "womens-perfumes-every-store-stocks-priced",
    title: "The women's perfumes every store stocks, priced at the cheapest one",
    short: "Women's perfumes, priced",
    description: "J'adore, Coco Mademoiselle, Good Girl, La Vie Est Belle, Black Opium, Libre, Miss Dior, Flowerbomb: the women's fragrances the most stores carry, at the cheapest store in your country today.",
    date: "2026-11-06",
    art: "women",
    sections: [
      {
        p: [
          "The women's bestsellers are the bottles with the most stores competing on them, so they are where comparing pays most. We match every listing by the barcode printed on the box, so each row below is the exact concentration and size at every store that has it in stock, cheapest first, in your own currency and never converted.",
          "The concentrations matter more here than anywhere: Coco Mademoiselle exists as an eau de toilette, an eau de parfum, an intense and a parfum; Black Opium has a dozen flankers. Read the row's name, not just the brand.",
        ],
      },
      {
        h: "The designer bestsellers",
        p: ["Dior, Chanel, Carolina Herrera, Lancôme, Yves Saint Laurent, Viktor & Rolf, Marc Jacobs and Mugler: the names the most stores stock in every country we compare."],
        picks: { title: "The women's bestsellers {region}", match: "j'adore|jadore|coco mademoiselle|good girl|la vie est belle|black opium|libre|miss dior|chance|flowerbomb|daisy|alien|my way|\\bs[iì]\\b|olymp[eé]a|light blue|idole|idôle|la nuit tr[eé]sor|mon guerlain|scandal|paradoxe|bombshell|cloud|angel", cat: "women", limit: 12 },
      },
      {
        h: "The niche favourites",
        p: ["Baccarat Rouge 540, Delina, Lost Cherry, Gypsy Water and the Jo Malone colognes are where a cheaper store saves the most, and many are sold for anyone, so look in the [unisex section](/unisex) too."],
        picks: { title: "Niche favourites {region}", match: "baccarat rouge|delina|lost cherry|gypsy water|bal d'afrique|jo malone|santal 33|another 13|rose prick|valaya|oriana|cassili", limit: 10 },
      },
      {
        h: "Body mists and the rest of the line",
        p: ["The same scent as a body mist, lotion or hair mist is a fraction of the price of the eau de parfum, and it is what most people actually wear every day. Those are in the [body section](/body)."],
        picks: { title: "Mists and lotions {region}", match: "body mist|body lotion|hair mist|body cream|shower gel", cat: "body", limit: 8 },
      },
    ],
  },
  {
    slug: "eau-de-parfum-vs-eau-de-toilette",
    title: "Eau de parfum or eau de toilette: which one to buy, and what each costs",
    short: "EDP vs EDT",
    description: "The difference between parfum, eau de parfum, eau de toilette and eau de cologne is concentration, not quality. Which lasts longer, which is better value, and the same scents in both, priced at the cheapest store in your country.",
    date: "2026-11-08",
    art: "unisex",
    sections: [
      {
        p: [
          "The letters on a box describe how much fragrance oil is in the alcohol. Roughly: an eau de cologne is the lightest, an eau de toilette (EDT) sits around five to fifteen per cent, an eau de parfum (EDP) around fifteen to twenty, and a parfum or extrait above that. Houses do not publish exact figures and the ranges overlap, so treat them as a ladder, not a measurement.",
          "What that means for you: an EDP usually lasts longer on skin and projects less sharply than the EDT of the same name, and it costs more per bottle. But an EDT is not a watered-down EDP. Many houses write a different formula for each (Dior's Sauvage EDT and EDP are noticeably different scents), so the one you like is the one to buy, whatever its letters.",
          "On price, the honest rule is per millilitre: a 100 ml EDT often costs about what a 50 ml EDP does. If you wear one scent every day, the bigger EDT bottle is better value; if you wear a scent for an evening, the EDP's longevity is what you are paying for.",
        ],
      },
      {
        h: "Eau de toilette: the most-stocked bottles",
        p: ["The EDTs the most stores in your country carry, cheapest store first."],
        picks: { title: "Eau de toilette {region}", match: "eau de toilette|\\bedt\\b", limit: 10 },
      },
      {
        h: "Eau de parfum: the most-stocked bottles",
        p: ["The EDPs the most stores carry. Compare the same name against the table above to see what the concentration adds to the price."],
        picks: { title: "Eau de parfum {region}", match: "eau de parfum|\\bedp\\b", limit: 10 },
      },
      {
        h: "Parfum, extrait and elixir",
        p: ["The top of the ladder, sold in smaller bottles. These are where a price gap between stores is largest in money terms, so check every store before you buy one."],
        picks: { title: "Parfum and extrait {region}", match: "parfum\\b(?!.*eau de parfum)|extrait|elixir|absolu|intense", limit: 8 },
      },
    ],
  },
  {
    slug: "fragrance-gift-sets-priced",
    title: "Fragrance gift sets: when the box is cheaper than the bottle",
    short: "Gift sets, priced",
    description: "A house's own gift set often costs the same as the bottle inside it, with a travel spray or a lotion thrown in. The sets the most stores stock, priced at the cheapest store in your country, and how to tell a real set from a shop bundle.",
    date: "2026-11-12",
    art: "sets",
    sections: [
      {
        p: [
          "Every November the houses box their bestsellers with a travel spray, a shower gel or a body lotion, and the set is often priced at or near the full-size bottle alone. That makes the set the cheapest way to buy the bottle, as long as it is the house's own set: it has its own barcode, its own box, and the same contents at every store.",
          "A shop-made bundle is different: two products the store put together under one price, carrying only one of the barcodes. We leave those out, so every row below is a boxed set the house itself sells, compared across stores on the same barcode.",
        ],
      },
      {
        h: "The most-stocked gift sets",
        p: ["Cheapest store first. The size in the name is the main bottle; the set's extras are in the store's listing."],
        picks: { title: "Fragrance gift sets {region}", match: ".", cat: "sets", limit: 12 },
      },
      {
        h: "Sets for men",
        p: ["Aftershave balm and shower gel sets are the ones most often cheaper than the bottle alone."],
        picks: { title: "Men's gift sets {region}", match: "men|homme|him|sauvage|bleu|eros|le male|million|acqua di gi|invictus|boss|armani code", cat: "sets", limit: 8 },
      },
      {
        h: "Before you buy",
        p: ["Check the set's bottle size against the full bottle in the same section: a set with a 50 ml is not a deal against a 100 ml. And a set that is the same price as the bottle on one store may be dearer than the bottle on another; the [women's](/women) and [men's](/men) sections show the bottle alone."],
      },
    ],
  },
  {
    slug: "travel-sprays-and-minis-priced",
    title: "Travel sprays and minis: the cheapest way to own a scent you cannot afford",
    short: "Travel sprays and minis",
    description: "A house's own 7.5 ml, 10 ml or 15 ml bottle is a real product with a barcode, unlike a decant. The travel sizes the most stores stock, priced at the cheapest store in your country, and why we never list decants.",
    date: "2026-11-15",
    art: "minis",
    sections: [
      {
        p: [
          "A travel spray is the house's own small bottle: a 7.5 ml Chanel, a 10 ml Dior, a 15 ml Tom Ford, boxed, barcoded and sold at every store that stocks the big one. It costs more per millilitre than the 100 ml, but it is the only way to own a Creed or a Kilian for the price of a dinner, and it is what most people actually carry.",
          "A decant is something else: a shop pouring a big bottle into its own vials. It can be perfectly honest, but it has no barcode, no box and no guarantee of what is in it, so ScentCompare never lists decants, samples or testers. Every row here is the brand's own miniature.",
        ],
      },
      {
        h: "The most-stocked travel sizes",
        p: ["Cheapest store first, in your own currency."],
        picks: { title: "Travel sprays and minis {region}", match: ".", cat: "minis", limit: 12 },
      },
      {
        h: "Niche houses in small bottles",
        p: ["Where the small bottle makes the most sense: a 30 ml Creed, a 35 ml Maison Francis Kurkdjian, a 15 ml Parfums de Marly."],
        picks: { title: "Niche minis {region}", match: "creed|kurkdjian|parfums de marly|kilian|xerjoff|tom ford|le labo|byredo|initio|amouage", cat: "minis", limit: 8 },
      },
    ],
  },
  {
    slug: "lattafa-armaf-arabic-perfumes-priced",
    title: "Lattafa, Armaf and the Arabic houses: the budget bottles people buy instead",
    short: "Lattafa, Armaf and friends",
    description: "Lattafa, Armaf, Rasasi, Afnan and Al Haramain sell long-lasting fragrances at a fraction of designer prices, and the stores that carry them price them very differently. The most-stocked bottles at the cheapest store in your country.",
    date: "2026-11-18",
    art: "unisex",
    sections: [
      {
        p: [
          "The Arabic houses are the fastest-growing shelf in every fragrance store we read. Lattafa's Khamrah and Asad, Armaf's Club de Nuit, Afnan's 9pm and Rasasi's Hawas sell for a quarter of a designer bottle and are famous for lasting all day. Many are openly built in the style of a famous scent; they are real products of real houses with their own barcodes, which is why they are here, while the \"inspired by\" oils and clones sold under a designer's name are not.",
          "Because they are cheap, the price gap between stores is often bigger in percentage than for a designer bottle: a bottle that is US$30 at one store and US$45 at another is a 50% gap. Check the row before you pay.",
        ],
      },
      {
        h: "Lattafa",
        p: ["Khamrah, Asad, Yara, Fakhar, Ameer Al Oudh and the Raghba line: the most-stocked Lattafa bottles, cheapest first."],
        picks: { title: "Lattafa {region}", match: "lattafa", limit: 10 },
      },
      {
        h: "Armaf, Afnan, Rasasi and Al Haramain",
        p: ["Club de Nuit, 9pm, Hawas and Amber Oud, the ones people buy first."],
        picks: { title: "Armaf, Afnan, Rasasi, Al Haramain {region}", match: "armaf|afnan|rasasi|al haramain|ajmal|swiss arabian|ard al zaafaran", limit: 10 },
      },
      {
        h: "Oud for the rest of us",
        p: ["The Arabic houses are also the cheapest way into oud. Our [oud guide](/blog/oud-fragrances-guide) covers the whole ladder, from these to Tom Ford and Kilian."],
      },
    ],
  },
  {
    slug: "black-friday-perfume-2026",
    title: "Black Friday perfume 2026: how to tell a real discount from a usual price",
    short: "Black Friday perfume",
    description: "Fragrance is one of the most-discounted things on Black Friday, and also one of the most faked discounts. How to use a product's price history and every store's price to know what a bottle really costs, and what to buy first.",
    date: "2026-11-08",
    updated: "2026-12-29",
    art: "sets",
    sections: [
      {
        p: [
          "Black Friday is 27 November 2026 and Cyber Monday 30 November. Fragrance stores lean on it harder than almost any other category, because a bottle's full price is high and a 40% sticker is easy to print. The catch is that the sticker is against a recommended price few stores ever charge, so a \"40% off\" bottle is often the price it was on an ordinary Tuesday at a different store.",
          "ScentCompare reads every store every day and keeps each product's price history, so a product page shows two things a sale banner does not: the cheapest store today, and what that bottle has cost over the past weeks. A real Black Friday price is one that is below the bottle's own history, not just below the number printed next to it.",
          "What to buy first, in our view: the gift sets, which are made for this week and genuinely cheaper than the bottle inside; the big 100 ml and 150 ml bottles of a scent you already wear, which the discounters compete hardest on; and anything niche that rarely goes on sale, if it does.",
        ],
      },
      {
        h: "The bestsellers to watch",
        p: ["The bottles the most stores stock in your country, cheapest first today. Open a row's product page for its price history before the sales start, so you know its real price."],
        picks: { title: "Bestsellers {region}", match: ".", limit: 12 },
      },
      {
        h: "Gift sets",
        p: ["The houses' own sets, which are the week's genuine bargains more often than the bottles."],
        picks: { title: "Gift sets {region}", match: ".", cat: "sets", limit: 8 },
      },
      {
        h: "The one rule",
        p: ["Prices are each store's own, in your own currency, never converted and never including delivery. [Today's biggest savings](/deals) lists the bottles with the widest gap between stores right now, which is where a sale actually is. We checked how many of the 2026 prices lasted in [is January a good time to buy perfume](/blog/is-january-a-good-time-to-buy-perfume)."],
      },
    ],
  },
  {
    slug: "oud-fragrances-guide",
    title: "Oud fragrances: from a Lattafa to a Tom Ford, priced at the cheapest store",
    short: "Oud fragrances guide",
    description: "What oud is, why real oud is rare, and the oud fragrances at every price, from the Arabic houses to Tom Ford, Kilian and Maison Francis Kurkdjian, at the cheapest store in your country today.",
    date: "2026-11-16",
    art: "unisex",
    sections: [
      {
        p: [
          "Oud is the resinous heartwood of agarwood trees that have been infected by a mould, and real oud oil is among the most expensive raw materials in perfumery. Almost no bottle under a few hundred dollars contains much of it; what most \"oud\" fragrances use is a reconstruction, which is not a flaw, just a fact worth knowing when a label says oud and the price says otherwise.",
          "The ladder runs from the Arabic houses (Lattafa, Rasasi, Al Haramain, Ajmal), where oud is a house style and a bottle costs the same as a lunch, through designer ouds (Tom Ford Oud Wood, Armani Privé Oud Royal, Dior's Oud Ispahan) to niche (Kilian, Maison Francis Kurkdjian, Xerjoff, Amouage). Most are sold for anyone, so they are in our [unisex section](/unisex).",
        ],
      },
      {
        h: "Oud under US$60",
        p: ["The Arabic houses' ouds the most stores stock."],
        picks: { title: "Affordable oud {region}", match: "oud", limit: 10 },
      },
      {
        h: "Designer and niche oud",
        p: ["Where the price gap between stores is largest in money terms."],
        picks: { title: "Designer and niche oud {region}", match: "oud wood|oud ispahan|oud royal|oud satin|oud silk|oud for greatness|oud minerale|interlude|black afgano|oud stars|oud ousse|royal oud|kurkdjian.*oud|kilian.*oud|xerjoff.*oud|amouage.*oud", limit: 10 },
      },
    ],
  },
  {
    slug: "body-mists-vs-perfume",
    title: "Body mist or perfume: what you are paying for, and when the mist is enough",
    short: "Body mist or perfume",
    description: "A body mist is lighter, cheaper and reapplied; a perfume lasts. Which to buy for what, and the mists and sprays the most stores stock, at the cheapest store in your country.",
    date: "2026-11-22",
    art: "body",
    sections: [
      {
        p: [
          "A body mist (or body spray, brume, fragrance mist) is a lightly scented water-and-alcohol spray, usually two to four per cent fragrance, sold in a big bottle for a small price. It lasts an hour or two and is meant to be reapplied; a perfume at ten times the concentration lasts a day. They are not competing products so much as a daytime habit and an occasion.",
          "Where the mist wins: the scent you want to wear to the gym, to bed, to work in a shared office, or simply every day without thinking about cost. Where it does not: anything you want someone to notice at dinner. The sweet spot many people land on is the mist of the scent they own as an eau de parfum, which the houses sell precisely for that reason.",
        ],
      },
      {
        h: "The most-stocked body mists",
        p: ["Cheapest store first. Sizes run large (200 to 250 ml is usual), so compare per bottle, not per millilitre, against a perfume."],
        picks: { title: "Body mists and sprays {region}", match: "mist|body spray|brume", cat: "body", limit: 12 },
      },
      {
        h: "Lotions, shower gels and hair mists",
        p: ["The rest of a house's line is the cheapest way to layer a scent so it lasts longer than the mist alone."],
        picks: { title: "Lotions and gels {region}", match: "lotion|shower|gel|cream|hair", cat: "body", limit: 8 },
      },
    ],
  },
  {
    slug: "vanilla-and-gourmand-perfumes-priced",
    title: "Vanilla and gourmand perfumes: the sweet bestsellers, priced at the cheapest store",
    short: "Vanilla and gourmand",
    description: "Vanilla, cherry, caramel and praline fragrances are the most-searched scent family right now. The most-stocked sweet perfumes at the cheapest store in your country, from Lattafa Khamrah to Tom Ford Lost Cherry.",
    date: "2026-11-26",
    updated: "2026-12-07",
    art: "women",
    sections: [
      {
        p: [
          "Gourmand is the family of scents built to smell edible: vanilla, caramel, praline, cherry, coffee, tonka. It is the family the stores we read stock most heavily right now, at every price, and it is one where the cheap bottle and the dear one really do share a style, so the ladder is worth climbing from the bottom.",
          "At the bottom, Lattafa's Khamrah and Yara and Ariana Grande's Cloud. In the middle, Yves Saint Laurent's Black Opium, Mugler's Angel and Alien, Prada's Candy, Carolina Herrera's Good Girl and Kayali's Vanilla 28. At the top, Tom Ford's Lost Cherry and Tobacco Vanille, Kilian's Angels' Share and Maison Francis Kurkdjian's Baccarat Rouge 540, which is sweeter than its reputation.",
          "Cherry is the sweet note people are clicking most this month: [cherry perfumes, priced](/blog/cherry-perfumes-priced). The wider list of what is popular now is [the viral perfumes of 2026](/blog/viral-perfumes-priced).",
        ],
      },
      {
        h: "The sweet bestsellers",
        p: ["Cheapest store first, in your own currency."],
        picks: { title: "Vanilla and gourmand {region}", match: "vanill|gourmand|cherry|caramel|praline|khamrah|yara|cloud|black opium|angel|alien|candy|good girl|angels' share|baccarat rouge|tobacco vanille|lost cherry|vanilla 28", limit: 12 },
      },
      {
        h: "Cherry, specifically",
        p: ["The scent of 2026 in our stores' catalogues: Lost Cherry, Electric Cherry, Cherry Smoke, Yara and the cherry mists."],
        picks: { title: "Cherry fragrances {region}", match: "cherry", limit: 8 },
      },
    ],
  },
  {
    slug: "viral-perfumes-priced",
    title: "The viral perfumes of 2026: where each one is cheapest today",
    short: "Viral perfumes, priced",
    description: "Baccarat Rouge 540, Khamrah, Yara, Cloud, 9PM, Lost Cherry, Not a Perfume: the perfumes people are searching for right now, at the cheapest store in your country today.",
    date: "2026-12-07",
    art: "unisex",
    sections: [
      {
        p: [
          "A perfume that goes viral sells out at the shops everybody knows, and that is exactly when the price gap between stores is widest. This post takes the bottles that viral lists keep naming, and that our own visitors open and click to buy most, and shows each one at every store that has it in stock in your country, cheapest first. The tables refresh every day.",
          "Before you click, check two things on the row: the size, because a 30 ml and a 100 ml are different products here, and the concentration, because several of these names now come as an eau de parfum, an extrait and an intense version at different prices.",
        ],
      },
      {
        h: "The ones under most people's budget",
        p: ["Lattafa's Khamrah and Yara, Afnan's 9PM and Armaf's Club de Nuit Intense are the bottles that made affordable perfume a trend of its own. They are cheap everywhere, so the saving is small in money but large in percent, and postage decides it: compare the delivered total. More of the same houses are in [Lattafa, Armaf and the Arabic perfumes, priced](/blog/lattafa-armaf-arabic-perfumes-priced)."],
        picks: { title: "Viral and affordable {region}", match: "khamrah|\\byara\\b|9\\s?pm|club de nuit intense", limit: 12 },
      },
      {
        h: "The celebrity and high-street hits",
        p: ["Ariana Grande's Cloud, Yves Saint Laurent's Black Opium, Kayali's Vanilla 28 and Juliette Has a Gun's Not a Perfume and Vanilla Vibes are stocked widely, which is good news for the price: the more stores carry a bottle, the more they undercut each other."],
        picks: { title: "Celebrity and high-street favourites {region}", match: "\\bcloud\\b.*(eau de parfum|edp)|black opium|vanilla.*28|not a perfume|vanilla vibes", limit: 12 },
      },
      {
        h: "The expensive ones, where the gap is real money",
        p: ["Baccarat Rouge 540, Tom Ford's Lost Cherry and Ombré Leather, Kilian's Love, Don't Be Shy, Maison Francis Kurkdjian's Grand Soir and Giardini di Toscana's Bianco Latte cost enough that a ten percent difference between two stores pays for the postage several times over. These are also the bottles most often faked, so buy from a real store: [how to avoid fake perfume](/blog/avoid-fake-perfume)."],
        picks: { title: "Niche and luxury favourites {region}", match: "baccarat rouge 540|lost cherry|ombr[eé] leather|don.?t be shy|grand soir|bianco latte|eau papier", limit: 12 },
      },
      {
        h: "How to buy a viral perfume without overpaying",
        p: [
          "Pick the exact bottle first, size and concentration, then compare stores for that bottle only. Every row on this site is matched by the barcode on the box, so the prices you see side by side are for the same product.",
          "If the cheapest store is out of stock, set a price alert on the product page rather than paying the dearest store's price. And if you only want to try a scent, a travel size costs less than a full bottle: see [travel sprays and minis, priced](/blog/travel-sprays-and-minis-priced).",
        ],
      },
    ],
  },
  {
    slug: "cherry-perfumes-priced",
    title: "Cherry perfumes: the best price on each one today",
    short: "Cherry perfumes, priced",
    description: "Lost Cherry, La Vie Est Belle Very Cherry, Cherry Smoke, Coach Cherry, Mancera Cherry Cherry and more: every cherry perfume our stores stock, cheapest store first.",
    date: "2026-12-07",
    art: "women",
    sections: [
      {
        p: [
          "Cherry is the note our visitors are clicking on most this month: Lancôme's La Vie Est Belle L'Elixir Very Cherry is among the most opened bottles on the site, and Tom Ford's Lost Cherry has been on viral lists for years. The good news for buyers is that there is now a cherry perfume at every price, from under the cost of a lunch to several hundred. This post prices them, cheapest store first, and refreshes daily.",
        ],
      },
      {
        h: "The two everyone asks about",
        p: ["Tom Ford Lost Cherry and Lancôme La Vie Est Belle L'Elixir Very Cherry. Both come in several sizes, and the price per millilitre differs a lot between them, so compare the size you actually want."],
        picks: { title: "Lost Cherry and Very Cherry {region}", match: "lost cherry|la vie est belle.*very cherry|cherry smoke|electric cherry", limit: 10 },
      },
      {
        h: "Designer and celebrity cherry",
        p: ["Coach Cherry, Sabrina Carpenter's Cherry Baby, Ariana Grande's R.E.M. Cherry Eclipse and DKNY's Very Cherry sit in the middle of the price range and are stocked by many stores, so the gap between the cheapest and the dearest is often wide."],
        picks: { title: "Designer and celebrity cherry perfumes {region}", match: "coach cherry|cherry baby|cherry eclipse|ice pop very cherry|cherry poppy|cherrysia|midnight cherry|dark cherry", limit: 10 },
      },
      {
        h: "Niche cherry",
        p: ["Mancera Cherry Cherry, Montale Intense Cherry, BORNTOSTANDOUT Indecent Cherry, Room 1015 Cherry Punk and Electimuss Caspian Cherry. Fewer stores carry these, so check that the store you pick ships to you before you compare the price."],
        picks: { title: "Niche cherry perfumes {region}", match: "cherry cherry|intense cherry|indecent cherry|cherry punk|caspian cherry|cherry ink|manhattan cherry|latte di cherry|cherry prosecco", limit: 10 },
      },
      {
        h: "Cherry on a small budget",
        p: ["Lattafa, Afnan, Khadlaj, Maison Alhambra and Paris Corner all make a cherry perfume at a fraction of the luxury price. We do not call any of them a copy of another bottle: they are their own perfumes, priced here like any other. More sweet scents are in [vanilla and gourmand perfumes, priced](/blog/vanilla-and-gourmand-perfumes-priced)."],
        picks: { title: "Affordable cherry perfumes {region}", match: "mayar cherry|cherry bouquet|cherry blush|intoxicating cherry|cherry cola|sweet cherry|sublime cherry", limit: 10 },
      },
      {
        h: "Which one should you buy?",
        p: [
          "If it is a gift and you do not know their taste, buy the one they have named, in the smallest size: a wrong guess in a 100 ml is an expensive mistake. If it is for you and you have not smelled it, try it in a shop first or buy a travel size, then come back for the cheapest full bottle.",
          "Every row above is matched by the barcode on the box, so the prices are for the same product at each store. The full list of what is popular now is on [the viral perfumes page](/blog/viral-perfumes-priced).",
        ],
      },
    ],
  },
];

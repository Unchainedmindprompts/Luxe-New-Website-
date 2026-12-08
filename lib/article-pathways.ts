/**
 * Contextual article-to-commercial pathways.
 *
 * These sit on already-ranking articles and point at existing product and
 * area pages. Slugs are the live markdown filenames. Nothing here invents a
 * new URL.
 *
 * Costco article: the original slug
 * `are-costco-window-treatments-worth-it-a-local-dealer-tells-you-the-truth`
 * is not in `content/blog`. Production permanently redirects that URL to the
 * surviving first-time buyer's cost guide. The pathway is attached to that
 * surviving article so the clicks still reach a commercial page.
 *
 * SmartDrape destination: `/products/motorization`. The offering registry in
 * `lib/offerings.ts` has no SmartDrape, patio-door, or vertical-sheer page.
 * Custom draperies is a consult category without a product route. The
 * motorization page is the existing canonical Service whose copy already
 * covers motorized shades, blinds, and drapery — the commercial next step
 * for a Norman SmartDrape patio-door conversation.
 */

export interface ArticlePathway {
  heading: string;
  body: string;
  productHref: "/products/blinds" | "/products/motorization" | "/products/roller-shades" | "/products/cellular-shades" | "/products/hunter-douglas" | "/products/roman-shades";
  productLabel: string;
  bookHref: "/book";
  bookLabel: string;
  areaHref?: "/areas/coeur-d-alene" | "/areas/post-falls" | "/utah" | "/areas/park-city" | "/areas/salt-lake-city" | "/areas/holladay";
  areaLabel?: string;
  placement: "after-content" | "bottom-only";
}

export const ARTICLE_PATHWAYS: Record<string, ArticlePathway> = {
  "faux-wood-vs-composite-blinds-which-holds-up-better-in-northern-idaho": {
    heading: "Not sure which blinds will hold up on your windows?",
    body: "We bring faux wood and composite samples to your home, check the sun and moisture on each window, and explain what will actually last. The consultation is free.",
    productHref: "/products/blinds",
    productLabel: "See custom blinds",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    areaHref: "/areas/coeur-d-alene",
    areaLabel: "Custom window treatments in Coeur d'Alene",
    placement: "after-content",
  },
  "why-motorized-shades-fail-in-northern-idaho-and-how-to-fix-them": {
    heading: "Want a motorized system that actually responds?",
    body: "We look at the windows, the layout, and how you want the shades to run before anyone orders a motor. We explain what will work in your house. The consultation is free.",
    productHref: "/products/motorization",
    productLabel: "See motorization",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    areaHref: "/areas/post-falls",
    areaLabel: "Custom window treatments in Post Falls",
    placement: "after-content",
  },
  "cellular-vs-roller-shades": {
    heading: "Still torn? Bring us the room, not just the window.",
    body: "Tell us which rooms run cold, which face the view, and how dark you sleep. We will spec cellular where it earns its keep and roller where it looks right, in one plan. The consultation is free.",
    productHref: "/products/cellular-shades",
    productLabel: "See cellular shades",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "how-much-do-hunter-douglas-window-treatments-cost": {
    heading: "Want an exact number instead of a range?",
    body: "Ranges plan a budget. A consultation prices your actual windows: we measure, spec the product and operating system in your own light, and give you a written figure. The consultation is free.",
    productHref: "/products/motorization",
    productLabel: "See PowerView motorization",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "hunter-douglas-silhouette-vs-pirouette": {
    heading: "Want to see both on your own windows?",
    body: "We bring Silhouette and Pirouette samples to your home, tilt the vanes in your own light against your own view, and price your actual windows. The consultation is free.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas window treatments",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "are-hunter-douglas-silhouette-shades-worth-it": {
    heading: "Want to judge Silhouette on your own windows?",
    body: "We bring the Silhouette samples to your home, so you can tilt the vanes in your own light, check the view and the night privacy for yourself, and price your actual windows. The consultation is free.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas window treatments",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "duette-honeycomb-shades-cost-quality-downsides": {
    heading: "Want to feel what Duette does on your own windows?",
    body: "We bring the Duette samples to your home, hold the fabrics against your coldest glass, and price your actual windows, including what Architella and LightLock would add where they earn it. The consultation is free.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas window treatments",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "alta-vs-hunter-douglas": {
    heading: "Want to price both brands on your own windows?",
    body: "We bring Hunter Douglas and Alta samples to the same consultation, price both against your actual windows, and help you put each brand where it earns its place. The consultation is free.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas window treatments",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "does-costco-sell-hunter-douglas": {
    heading: "Want to see the line Costco cannot sell you?",
    body: "We bring the full Hunter Douglas line to your home, samples in your own light, measure every window, and price the exact products. The consultation is free.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas window treatments",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "what-blinds-are-better-than-hunter-douglas": {
    heading: "Want to see the line in your own light?",
    body: "A free in-home consultation brings the Hunter Douglas samples to your windows, in North Idaho, on Seattle's Eastside, and in the Salt Lake area, with honest advice on where Hunter Douglas is the right answer for a window and where it is not.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas window treatments",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "blackout-shades-for-better-sleep": {
    heading: "Want a bedroom that stays dark past sunrise?",
    body: "We measure your windows, find where the light is leaking in, and show you the blackout options in your own light before you order anything. The consultation is free.",
    productHref: "/products/cellular-shades",
    productLabel: "See blackout cellular shades",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "after-content",
  },
  "why-big-roller-shades-pucker-and-what-actually-solves-it": {
    heading: "Planning wide roller shades for a North Idaho window?",
    body: "We measure the opening and tell you honestly whether a single shade will stay flat or whether a split system is the better call. The consultation is free.",
    productHref: "/products/roller-shades",
    productLabel: "See custom roller shades",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    areaHref: "/areas/coeur-d-alene",
    areaLabel: "Custom window treatments in Coeur d'Alene",
    placement: "after-content",
  },
  "why-are-window-treatments-so-expensive-a-first-time-buyers-guide-to-smart-stylish-and-budget-friendly-choices": {
    heading: "Let’s find the right fit for your windows and budget.",
    body: "You don’t need measurements or a product picked out. We bring samples, talk through your priorities, and help you compare options in your home. The consultation is free.",
    productHref: "/products/blinds",
    productLabel: "See custom blinds",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    areaHref: "/areas/post-falls",
    areaLabel: "Custom blinds in Post Falls",
    placement: "after-content",
  },
  "smartdrape-patio-door-shades-in-coeur-dalene-post-falls": {
    heading: "Looking at patio-door shades you can walk through?",
    body: "We look at the door, the stack, and whether motorization is worth it in that room. We bring samples and explain what will actually work. The consultation is free.",
    productHref: "/products/motorization",
    productLabel: "See motorization and patio-door options",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    areaHref: "/areas/coeur-d-alene",
    areaLabel: "Custom window treatments in Coeur d'Alene",
    placement: "after-content",
  },
  "how-to-restring-blinds-like-a-pro-step-by-step-guide": {
    heading: "When replacement makes more sense",
    body: "Restringing can save a good set of blinds. If the slats are warped, the lift is failing, or the material was wrong for the room, we can check the windows and tell you honestly whether repair or replacement is the better spend. The consultation is free.",
    productHref: "/products/blinds",
    productLabel: "See custom blinds",
    bookHref: "/book",
    bookLabel: "Request a free in-home consultation",
    placement: "bottom-only",
  },
  "motorized-shades-park-city-deer-valley-wasatch-back-second-homes": {
    heading: "Planning shades for a Park City, Deer Valley, Heber, or Midway home?",
    body: "We bring Hunter Douglas and Alta samples directly to your mountain home, compare solar, sheer, and cellular options in your actual light, and coordinate certified measuring and installation through Hunter Douglas Installation Services.",
    productHref: "/products/motorization",
    productLabel: "Explore motorized shades",
    bookHref: "/book",
    bookLabel: "Request a free Utah consultation",
    areaHref: "/areas/park-city",
    areaLabel: "Custom window treatments in Park City & Deer Valley",
    placement: "after-content",
  },
  "sheer-roman-and-motorized-shades-for-salt-lake-east-bench-holladay-and-south-jordan": {
    heading: "Compare Hunter Douglas and Alta in your own Salt Lake Valley light.",
    body: "We bring sheer, Roman, cellular, and motorized shade samples to your home across Holladay, Millcreek, Draper, South Jordan, and Salt Lake City, with certified measuring and installation through Hunter Douglas Installation Services.",
    productHref: "/products/hunter-douglas",
    productLabel: "See Hunter Douglas collections",
    bookHref: "/book",
    bookLabel: "Request a free Utah consultation",
    areaHref: "/utah",
    areaLabel: "Explore all eight Utah service areas",
    placement: "after-content",
  },
};

export const PRODUCT_DECISION_ARTICLES: Record<
  string,
  readonly { title: string; slug: string }[]
> = {
  blinds: [
    {
      title: "Faux Wood vs. Composite Blinds: Which Holds Up Better in Northern Idaho?",
      slug: "faux-wood-vs-composite-blinds-which-holds-up-better-in-northern-idaho",
    },
    {
      title: "Why Are Window Treatments So Expensive?",
      slug: "why-are-window-treatments-so-expensive-a-first-time-buyers-guide-to-smart-stylish-and-budget-friendly-choices",
    },
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
  motorization: [
    {
      title: "Motorized & UV-Blocking Shades for Park City, Deer Valley & Wasatch Back Homes",
      slug: "motorized-shades-park-city-deer-valley-wasatch-back-second-homes",
    },
    {
      title: "Motorized Shade Costs in Post Falls and Coeur d’Alene",
      slug: "how-much-does-battery-operated-motorized-shades-installation-cost-in-post-falls-coeur-dalene-id",
    },
    {
      title: "Why We Love Hunter Douglas PowerView Motorized Shades",
      slug: "why-we-love-hunter-douglas-powerview-motorized-shades",
    },
    {
      title: "Why Your Motorized Shades Don't Respond Half the Time",
      slug: "why-motorized-shades-fail-in-northern-idaho-and-how-to-fix-them",
    },
    {
      title: "SmartDrape Patio-Door Shades in Coeur d'Alene and Post Falls",
      slug: "smartdrape-patio-door-shades-in-coeur-dalene-post-falls",
    },
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
    {
      title: "Silhouette vs. Pirouette: Which Hunter Douglas Sheer Shade Is Right for Your Home?",
      slug: "hunter-douglas-silhouette-vs-pirouette",
    },
    {
      title: "Are Hunter Douglas Silhouette Shades Worth It?",
      slug: "are-hunter-douglas-silhouette-shades-worth-it",
    },
    {
      title: "Duette Honeycomb Shades: Cost, Quality, and the Downsides",
      slug: "duette-honeycomb-shades-cost-quality-downsides",
    },
    {
      title: "Alta vs. Hunter Douglas: Which Belongs in Your Home?",
      slug: "alta-vs-hunter-douglas",
    },
  ],
  "roller-shades": [
    {
      title: "Why Big Roller Shades Pucker — and What Actually Solves It",
      slug: "why-big-roller-shades-pucker-and-what-actually-solves-it",
    },
    {
      title: "Blackout Shades for Better Sleep: What Actually Makes a Room Dark",
      slug: "blackout-shades-for-better-sleep",
    },
    {
      title: "Cellular vs. Roller Shades: Which One Belongs on Your Windows?",
      slug: "cellular-vs-roller-shades",
    },
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
  shutters: [
    {
      title: "The Hidden Value of Plantation Shutters in Northern Idaho Homes",
      slug: "the-hidden-value-of-plantation-shutters-in-northern-idaho-homes",
    },
    {
      title: "The Ultimate Shutter Guide for Northern Idaho Homes: Choosing the Right Frame, Material & Configuration",
      slug: "the-ultimate-shutter-guide-for-northern-idaho-homes-choosing-the-right-frame-material-configuration",
    },
    {
      title: "Woodlore Plus Shutters in North Idaho: Why Composite Beats Wood for Coeur d'Alene Homes",
      slug: "woodlore-plus-shutters-north-idaho",
    },
    {
      title: "Norman Shutters in North Idaho: Premium Craftsmanship from Luxe Window Works",
      slug: "norman-shutters-in-north-idaho-premium-craftsmanship-from-luxe-window-works",
    },
  ],
  "cellular-shades": [
    {
      title: "Why Your Craftsman Home Feels Cold — and How Cellular Shades Fix It",
      slug: "why-craftsman-homes-feel-cold-in-coeur-dalene-fixed",
    },
    {
      title: "Cellular Shades for Energy Savings in Coeur d'Alene and Post Falls",
      slug: "cellular-shades-for-energy-savings-in-coeur-dalene-post-falls",
    },
    {
      title: "Blackout Shades for Better Sleep: What Actually Makes a Room Dark",
      slug: "blackout-shades-for-better-sleep",
    },
    {
      title: "Cellular vs. Roller Shades: Which One Belongs on Your Windows?",
      slug: "cellular-vs-roller-shades",
    },
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
    {
      title: "Duette Honeycomb Shades: Cost, Quality, and the Downsides",
      slug: "duette-honeycomb-shades-cost-quality-downsides",
    },
  ],
  "solar-shades": [
    {
      title: "Motorized & UV-Blocking Shades for Park City, Deer Valley & Wasatch Back Homes",
      slug: "motorized-shades-park-city-deer-valley-wasatch-back-second-homes",
    },
    {
      title: "Sheer, Roman & Motorized Shades for Salt Lake's East Bench, Holladay, Draper & South Jordan",
      slug: "sheer-roman-and-motorized-shades-for-salt-lake-east-bench-holladay-and-south-jordan",
    },
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
  "banded-shades": [
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
  "roman-shades": [
    {
      title: "Sheer, Roman & Motorized Shades for Salt Lake's East Bench, Holladay, Draper & South Jordan",
      slug: "sheer-roman-and-motorized-shades-for-salt-lake-east-bench-holladay-and-south-jordan",
    },
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
  "exterior-solar-shades": [
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
  "specialty-shades": [
    {
      title: "How Much Do Hunter Douglas Window Treatments Cost?",
      slug: "how-much-do-hunter-douglas-window-treatments-cost",
    },
    {
      title: "What Blinds Are Better Than Hunter Douglas?",
      slug: "what-blinds-are-better-than-hunter-douglas",
    },
    {
      title: "Does Costco Sell Hunter Douglas Shades?",
      slug: "does-costco-sell-hunter-douglas",
    },
  ],
};

import type { BlogPost } from "./blog";
import {
  ALTA_BRAND,
  CORRADI_USA,
  HUNTER_DOUGLAS,
  LAFAYETTE_BRAND,
  NORMAN_BRAND,
  THE_WINDOW_OUTFITTERS,
} from "./brands";

export interface ArticleCitationNode {
  "@type": "WebPage" | "Legislation";
  url: string;
  name: string;
  [key: string]: unknown;
}

/**
 * Verified HTTP 200 deep primary regulatory, building-science, standards, and
 * manufacturer engineering sources. Zero root homepages, zero 404s, zero
 * expired-SSL hosts.
 */
export const CITATIONS = {
  doeCellularFactSheet: {
    "@type": "WebPage",
    url: "https://www.energy.gov/sites/default/files/2021-12/bto-cellular-shades-factsheet-112221.pdf",
    name: "U.S. Department of Energy Building Technologies Office — Cellular Shades Thermal Performance Fact Sheet",
  },
  doeCellularEfficiency: {
    "@type": "WebPage",
    url: "https://www.energy.gov/cmei/buildings/articles/minnesota-becomes-first-state-include-cellular-window-shades-list-effective",
    name: "U.S. Department of Energy — Cellular Window Shades & AERC Energy Efficiency Recognition",
  },
  aercRatings: {
    "@type": "WebPage",
    url: "https://aercenergyrating.org/product-search/",
    name: "Attachments Energy Rating Council (AERC) — Certified Window Attachment Thermal & Solar Ratings",
  },
  cfrCordlessStandard: {
    "@type": "Legislation",
    url: "https://www.ecfr.gov/current/title-16/chapter-II/subchapter-B/part-1260",
    name: "Code of Federal Regulations (16 CFR Part 1260) — Safety Standard for Operating Cords on Custom Window Coverings",
  },
  wcmaCordlessStandard: {
    "@type": "WebPage",
    url: "https://wcmanet.com/safety/",
    name: "Window Covering Manufacturers Association — ANSI/WCMA A100.1 Cordless Window Covering Safety Standard",
  },
  normanShutters: {
    "@type": "WebPage",
    url: "https://normanusa.com/window-treatments/shutters/",
    name: "Norman Window Fashions — Custom Normandy Hardwood & Woodlore Composite Shutters Specifications",
  },
  normanWoodlorePlus: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/woodlore-plus-shutters/",
    name: "Norman Window Fashions — Woodlore® Plus ABS/Composite Shutters Technical Overview",
  },
  normanBlinds: {
    "@type": "WebPage",
    url: "https://normanusa.com/window-treatments/blinds/",
    name: "Norman Window Fashions — SmartPrivacy® Faux Wood, Composite & Hardwood Blinds",
  },
  normanSmartDrape: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/smartdrape-shades/",
    name: "Norman Window Fashions — SmartDrape™ Walk-Through Patio Door Shades",
  },
  normanPerfectSheer: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/perfectsheer/",
    name: "Norman Window Fashions — PerfectSheer™ Layered Light-Control Shades",
  },
  normanSoluna: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/soluna-roller-shades/",
    name: "Norman Window Fashions — Soluna™ Precision Roller & Solar Shades",
  },
  hdPowerView: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/powerview",
    name: "Hunter Douglas — PowerView® Gen 3 Automated Window Treatment Control",
  },
  hdDuette: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/window-treatments/shades/cellular-shades/duette",
    name: "Hunter Douglas — Duette® & Architella® Honeycomb Cellular Shades Specifications",
  },
  hdRomanVignette: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/window-treatments/shades/roman-shades/vignette",
    name: "Hunter Douglas — Vignette® Modern Roman Shades Specifications",
  },
  hdBlackout: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/stories/buyers-guides/room-darkening-vs-blackout-shades",
    name: "Hunter Douglas — Room-Darkening vs. Blackout Light-Gap Control Guide",
  },
  hdWarranty: {
    "@type": "WebPage",
    url: "https://help.hunterdouglas.com/s/article/Lifetime-Limited-Warranty",
    name: "Hunter Douglas — Lifetime Limited Warranty Coverage & Terms",
  },
  twoWeatherwellElite: {
    "@type": "WebPage",
    url: "https://two-usa.com/weatherwell-elite/",
    name: "The Window Outfitters (TWO USA) — Weatherwell Elite Architectural Aluminum Shutters",
  },
  corradiExteriorScreens: {
    "@type": "WebPage",
    url: "https://www.corradi.eu/en/magazine/Side-closures",
    name: "Corradi — Motorized Exterior Vertical Solar Screens & Side Closures",
  },
  mermetSolarFabrics: {
    "@type": "WebPage",
    url: "https://mermetusa.com/fabrics/koolblack-technology",
    name: "Mermet USA — KoolBlack® & Performance Fiberglass Solar Screen Technology",
  },
  skinCancerUvWindows: {
    "@type": "WebPage",
    url: "https://www.skincancer.org/blog/surprising-danger-planes-trains-automobiles/",
    name: "Skin Cancer Foundation — UVA Radiation Transmission Through Window Glass & Interior Sun Protection",
  },
  epaUvScale: {
    "@type": "WebPage",
    url: "https://www.epa.gov/sunsafety/uv-index-scale-0",
    name: "U.S. Environmental Protection Agency — UV Radiation Scale & Exposure Guidance",
  },
  matterProtocol: {
    "@type": "WebPage",
    url: "https://csa-iot.org/all-solutions/matter/",
    name: "Connectivity Standards Alliance — Matter Smart-Home Interoperability Standard",
  },
  lafayetteAllure: {
    "@type": "WebPage",
    url: "https://www.lafvb.com/allure",
    name: "Lafayette Interior Fashions — Allure® Transitional Banded Shades",
  },
} as const satisfies Record<string, ArticleCitationNode>;

/**
 * External Knowledge Graph entities carrying verified Wikipedia, Wikidata, and
 * official regulatory/standards URIs. Typed strictly with Brand,
 * GovernmentOrganization, Legislation, or DefinedTerm (never Organization, and
 * without conflicting local @ids) so single-page AI crawlers and schema audits
 * resolve every entity cleanly.
 */
export const KNOWLEDGE_ENTITIES = {
  doe: {
    "@type": "GovernmentOrganization",
    name: "United States Department of Energy",
    url: "https://www.energy.gov",
    sameAs: [
      "https://en.wikipedia.org/wiki/United_States_Department_of_Energy",
      "https://www.wikidata.org/wiki/Q217810",
    ],
  },
  cpsc: {
    "@type": "GovernmentOrganization",
    name: "U.S. Consumer Product Safety Commission",
    url: "https://www.cpsc.gov",
    sameAs: [
      "https://en.wikipedia.org/wiki/U.S._Consumer_Product_Safety_Commission",
      "https://www.wikidata.org/wiki/Q2055433",
    ],
  },
  cfr1260: {
    "@type": "Legislation",
    name: "16 CFR Part 1260 — Safety Standard for Operating Cords on Custom Window Coverings",
    url: "https://www.ecfr.gov/current/title-16/chapter-II/subchapter-B/part-1260",
  },
  aerc: {
    "@type": "DefinedTerm",
    name: "Attachments Energy Rating Council (AERC) Window Attachment Rating",
    url: "https://aercenergyrating.org/product-search/",
  },
  matter: {
    "@type": "DefinedTerm",
    name: "Matter (Smart Home Standard)",
    url: "https://csa-iot.org/all-solutions/matter/",
    sameAs: [
      "https://en.wikipedia.org/wiki/Matter_(standard)",
      "https://www.wikidata.org/wiki/Q106910394",
    ],
  },
  zwave: {
    "@type": "DefinedTerm",
    name: "Z-Wave Wireless Home Automation Protocol",
    url: "https://en.wikipedia.org/wiki/Z-Wave",
    sameAs: [
      "https://en.wikipedia.org/wiki/Z-Wave",
      "https://www.wikidata.org/wiki/Q136154",
    ],
  },
  somfy: {
    "@type": "Brand",
    name: "Somfy",
    url: "https://en.wikipedia.org/wiki/Somfy",
    sameAs: [
      "https://en.wikipedia.org/wiki/Somfy",
      "https://www.wikidata.org/wiki/Q1320188",
    ],
  },
  mermet: {
    "@type": "Brand",
    name: "Mermet KoolBlack",
    url: "https://mermetusa.com/fabrics/koolblack-technology",
    sameAs: ["https://mermetusa.com"],
  },
} as const;

function selectTopicCitationsFromHaystack(haystack: string): ArticleCitationNode[] {
  if (/aluminum-shutter|weatherwell|4-season-patio/.test(haystack)) {
    return [CITATIONS.twoWeatherwellElite, CITATIONS.corradiExteriorScreens];
  }
  if (/exterior|patio-screen|corradi|shadesol/.test(haystack)) {
    return [
      CITATIONS.corradiExteriorScreens,
      CITATIONS.mermetSolarFabrics,
      CITATIONS.epaUvScale,
    ];
  }
  if (/smartdrape/.test(haystack)) {
    return [CITATIONS.normanSmartDrape, CITATIONS.doeCellularFactSheet];
  }
  if (/perfectsheer/.test(haystack)) {
    return [CITATIONS.normanPerfectSheer, CITATIONS.cfrCordlessStandard];
  }
  if (/allure|banded|transitional|zebra/.test(haystack)) {
    return [CITATIONS.lafayetteAllure, CITATIONS.cfrCordlessStandard];
  }
  if (/shutter|woodlore|bifold|normandy/.test(haystack)) {
    return [
      CITATIONS.normanShutters,
      CITATIONS.normanWoodlorePlus,
      CITATIONS.doeCellularFactSheet,
    ];
  }
  if (/motoriz|powerview|smart-shade|battery-operated|automation|bond-bridge/.test(haystack)) {
    return [
      CITATIONS.hdPowerView,
      CITATIONS.matterProtocol,
      CITATIONS.cfrCordlessStandard,
    ];
  }
  if (/solar|koolblack|uv-shades|sun-fading/.test(haystack)) {
    return [
      CITATIONS.mermetSolarFabrics,
      CITATIONS.skinCancerUvWindows,
      CITATIONS.epaUvScale,
    ];
  }
  if (/blackout|sleep/.test(haystack)) {
    return [
      CITATIONS.hdBlackout,
      CITATIONS.doeCellularFactSheet,
      CITATIONS.cfrCordlessStandard,
    ];
  }
  if (/cellular|honeycomb|duette|energy|craftsman|patio-door-is-bleeding/.test(haystack)) {
    return [
      CITATIONS.doeCellularFactSheet,
      CITATIONS.doeCellularEfficiency,
      CITATIONS.aercRatings,
    ];
  }
  if (/roman|drape|woven-wood|vignette|silhouette|pirouette/.test(haystack)) {
    return [
      CITATIONS.hdRomanVignette,
      CITATIONS.cfrCordlessStandard,
      CITATIONS.doeCellularFactSheet,
    ];
  }
  if (/roller|pucker|soluna/.test(haystack)) {
    return [
      CITATIONS.normanSoluna,
      CITATIONS.cfrCordlessStandard,
      CITATIONS.doeCellularFactSheet,
    ];
  }
  if (/hunter-douglas|costco|alta/.test(haystack)) {
    return [
      CITATIONS.hdDuette,
      CITATIONS.hdPowerView,
      CITATIONS.hdWarranty,
    ];
  }
  if (/cordless|restring|blind|moisture-proof/.test(haystack)) {
    return [
      CITATIONS.cfrCordlessStandard,
      CITATIONS.wcmaCordlessStandard,
      CITATIONS.normanBlinds,
    ];
  }
  return [
    CITATIONS.doeCellularFactSheet,
    CITATIONS.cfrCordlessStandard,
    CITATIONS.hdWarranty,
  ];
}

function selectTopicMentionsFromHaystack(haystack: string): object[] {
  const mentions: object[] = [];
  const pushRef = (id: string) => mentions.push({ "@id": id });

  if (/hunter[\s-]douglas|powerview|duette|silhouette|pirouette|vignette|costco/.test(haystack)) {
    pushRef(HUNTER_DOUGLAS["@id"]);
  }
  if (/norman|woodlore|normandy|smartprivacy|smartdrape|perfectsheer|soluna|shutter/.test(haystack)) {
    pushRef(NORMAN_BRAND["@id"]);
  }
  if (/\balta\b|bliss/.test(haystack)) {
    pushRef(ALTA_BRAND["@id"]);
  }
  if (/lafayette|allure|banded|zebra/.test(haystack)) {
    pushRef(LAFAYETTE_BRAND["@id"]);
  }
  if (/corradi|exterior|patio-screen/.test(haystack)) {
    pushRef(CORRADI_USA["@id"]);
    mentions.push(KNOWLEDGE_ENTITIES.somfy);
  }
  if (/weatherwell|aluminum-shutter|\btwo\b|shadesol|colourvue|highprofile/.test(haystack)) {
    pushRef(THE_WINDOW_OUTFITTERS["@id"]);
  }
  if (/motoriz|powerview|smart-shade|battery-operated|automation|bond-bridge|hardwired/.test(haystack)) {
    if (!mentions.some((m) => (m as { "@id"?: string })["@id"] === HUNTER_DOUGLAS["@id"])) {
      pushRef(HUNTER_DOUGLAS["@id"]);
    }
    mentions.push(
      KNOWLEDGE_ENTITIES.matter,
      KNOWLEDGE_ENTITIES.zwave,
      KNOWLEDGE_ENTITIES.somfy,
      KNOWLEDGE_ENTITIES.cfr1260
    );
  }
  if (/cellular|honeycomb|duette|energy|craftsman|insulat|winter|heat/.test(haystack)) {
    mentions.push(KNOWLEDGE_ENTITIES.doe, KNOWLEDGE_ENTITIES.aerc);
  }
  if (/solar|koolblack|uv-shades|sun-fading|glare/.test(haystack)) {
    mentions.push(KNOWLEDGE_ENTITIES.mermet);
  }
  if (/cordless|restring|child|pet|blind|safety/.test(haystack)) {
    mentions.push(KNOWLEDGE_ENTITIES.cpsc, KNOWLEDGE_ENTITIES.cfr1260);
  }

  if (mentions.length === 0) {
    pushRef(HUNTER_DOUGLAS["@id"]);
    pushRef(NORMAN_BRAND["@id"]);
    mentions.push(KNOWLEDGE_ENTITIES.doe, KNOWLEDGE_ENTITIES.cfr1260);
  }

  // Deduplicate by @id or name
  const seen = new Set<string>();
  return mentions.filter((item) => {
    const key =
      (item as { "@id"?: string })["@id"] ||
      `${(item as { "@type"?: string })["@type"]}:${(item as { name?: string }).name}`;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Preserves all hand-curated citations on an article and supplements with
 * topic-matched deep primary technical/government/manufacturer sources so every
 * BlogPosting carries >= 2 verified HTTP 200 external citations.
 */
export function resolveArticleCitations(
  post: Pick<BlogPost, "slug" | "title" | "category">,
  curated?: object[]
): ArticleCitationNode[] {
  const result: ArticleCitationNode[] = [...((curated ?? []) as ArticleCitationNode[])];
  const seenUrls = new Set<string>(
    result
      .map((item) => item.url)
      .filter((u): u is string => typeof u === "string")
  );

  const haystack = `${post.slug} ${post.title} ${post.category}`.toLowerCase();
  for (const candidate of selectTopicCitationsFromHaystack(haystack)) {
    if (result.length >= 2 && curated && curated.length >= 2) break;
    if (!seenUrls.has(candidate.url)) {
      seenUrls.add(candidate.url);
      result.push(candidate);
    }
    if (result.length >= 3 && (!curated || curated.length < 2)) break;
  }

  return result;
}

/**
 * Resolves typed external Knowledge Graph `mentions` (`Brand`, `GovernmentOrganization`,
 * `Legislation`, `DefinedTerm` with `sameAs` links) for any blog article.
 */
export function resolveArticleKnowledgeMentions(
  post: Pick<BlogPost, "slug" | "title" | "category" | "excerpt">
): object[] {
  const haystack = `${post.slug} ${post.title} ${post.category} ${post.excerpt ?? ""}`.toLowerCase();
  return selectTopicMentionsFromHaystack(haystack);
}

/**
 * Resolves verified primary citations, Knowledge Graph `mentions`, and carried
 * `Service.brand` `@id` references for each `/products/[slug]` commercial page.
 */
export function resolveProductCorroboration(slug: string): {
  citations: ArticleCitationNode[];
  mentions: object[];
  brandRefs: { "@id": string }[];
} {
  const citations = selectTopicCitationsFromHaystack(slug);
  const mentions = selectTopicMentionsFromHaystack(slug);

  const brandMap: Record<string, readonly string[]> = {
    blinds: [NORMAN_BRAND["@id"], ALTA_BRAND["@id"], HUNTER_DOUGLAS["@id"], LAFAYETTE_BRAND["@id"]],
    "cellular-shades": [HUNTER_DOUGLAS["@id"], ALTA_BRAND["@id"], NORMAN_BRAND["@id"], LAFAYETTE_BRAND["@id"]],
    "solar-shades": [HUNTER_DOUGLAS["@id"], NORMAN_BRAND["@id"], ALTA_BRAND["@id"]],
    "exterior-solar-shades": [CORRADI_USA["@id"], THE_WINDOW_OUTFITTERS["@id"]],
    "roller-shades": [HUNTER_DOUGLAS["@id"], NORMAN_BRAND["@id"], ALTA_BRAND["@id"], THE_WINDOW_OUTFITTERS["@id"]],
    "banded-shades": [LAFAYETTE_BRAND["@id"], NORMAN_BRAND["@id"], HUNTER_DOUGLAS["@id"], ALTA_BRAND["@id"]],
    "roman-shades": [HUNTER_DOUGLAS["@id"], ALTA_BRAND["@id"], LAFAYETTE_BRAND["@id"], NORMAN_BRAND["@id"]],
    shutters: [NORMAN_BRAND["@id"], HUNTER_DOUGLAS["@id"], THE_WINDOW_OUTFITTERS["@id"]],
    motorization: [HUNTER_DOUGLAS["@id"], ALTA_BRAND["@id"], NORMAN_BRAND["@id"], THE_WINDOW_OUTFITTERS["@id"]],
  };

  const brandRefs = (brandMap[slug] ?? [HUNTER_DOUGLAS["@id"], NORMAN_BRAND["@id"], ALTA_BRAND["@id"]]).map(
    (id) => ({ "@id": id })
  );

  return { citations, mentions, brandRefs };
}

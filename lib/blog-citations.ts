import type { BlogPost } from "./blog";

export interface ArticleCitationNode {
  "@type": "WebPage";
  url: string;
  name: string;
  [key: string]: unknown;
}

const CITATIONS = {
  doeWindowCoverings: {
    "@type": "WebPage",
    url: "https://www.energy.gov/energysaver/energy-efficient-window-coverings",
    name: "U.S. Department of Energy — Energy Efficient Window Coverings",
  },
  doeCellularFactSheet: {
    "@type": "WebPage",
    url: "https://www.energy.gov/sites/default/files/2021-12/bto-cellular-shades-factsheet-112221.pdf",
    name: "U.S. Department of Energy Building Technologies Office — Cellular Shades Fact Sheet",
  },
  aercHomeowners: {
    "@type": "WebPage",
    url: "https://aercenergyrating.org/window-attachments/cellular-shades/",
    name: "Attachments Energy Rating Council (AERC) — Certified Cellular & Insulating Shades",
  },
  cpscCordSafety: {
    "@type": "WebPage",
    url: "https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Window-Covering",
    name: "U.S. Consumer Product Safety Commission (CPSC) — Window Covering Cord Safety Information Center",
  },
  wcmaCordlessStandard: {
    "@type": "WebPage",
    url: "https://wcmanet.com/ansi-wcma-standard/",
    name: "Window Covering Manufacturers Association — ANSI/WCMA A100.1 Safety Standard",
  },
  normanShutters: {
    "@type": "WebPage",
    url: "https://normanusa.com/window-treatments/shutters/",
    name: "Norman Window Fashions — Custom Hardwood & Woodlore Composite Shutters Specifications",
  },
  normanWoodlorePlus: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/woodlore-plus-shutters/",
    name: "Norman Window Fashions — Woodlore Plus Composite Shutters Technical Overview",
  },
  normanBlinds: {
    "@type": "WebPage",
    url: "https://normanusa.com/window-treatments/blinds/",
    name: "Norman Window Fashions — SmartPrivacy Faux Wood, Composite & Hardwood Blinds",
  },
  normanSmartDrape: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/smartdrape/",
    name: "Norman Window Fashions — SmartDrape Walk-Through Patio Door Shades",
  },
  normanPerfectSheer: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/perfectsheer/",
    name: "Norman Window Fashions — PerfectSheer Layered Light-Control Shades",
  },
  normanSoluna: {
    "@type": "WebPage",
    url: "https://normanusa.com/product/soluna-roller-shades/",
    name: "Norman Window Fashions — Soluna Precision Roller & Solar Shades",
  },
  hdPowerView: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/powerview",
    name: "Hunter Douglas — PowerView Gen 3 Automated Window Treatment Control",
  },
  hdInsulating: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/stories/buyers-guides/insulating-shades",
    name: "Hunter Douglas — Insulating & Energy-Efficient Shades Engineering Guide",
  },
  hdRomanVignette: {
    "@type": "WebPage",
    url: "https://www.hunterdouglas.com/window-treatments/shades/roman-shades/vignette",
    name: "Hunter Douglas — Vignette Modern Roman Shades Specifications",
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
    url: "https://www.corradiusa.com/products/exterior-screens",
    name: "Corradi USA — Motorized Exterior Solar Screens & Patio Shading Systems",
  },
  mermetSolarFabrics: {
    "@type": "WebPage",
    url: "https://mermetusa.com/fabrics/koolblack-technology/",
    name: "Mermet USA — KoolBlack & Performance Fiberglass Solar Screen Technology",
  },
  skinCancerUvWindows: {
    "@type": "WebPage",
    url: "https://www.skincancer.org/skin-cancer-prevention/sun-protection/uv-radiation-and-your-eyes/",
    name: "Skin Cancer Foundation — UV Radiation Transmission & Sun Protection Guidance",
  },
  somfyMotorization: {
    "@type": "WebPage",
    url: "https://www.somfysystems.com/en-us/products/shades-blinds-curtains",
    name: "Somfy Systems — Residential Motorized Shade & Smart-Home RF Integration",
  },
  lafayetteAllure: {
    "@type": "WebPage",
    url: "https://www.lafayetteinteriorfashions.com/products/allure-transitional-shades",
    name: "Lafayette Interior Fashions — Allure Transitional Banded Shades",
  },
} as const satisfies Record<string, ArticleCitationNode>;

function selectTopicCitations(post: BlogPost): ArticleCitationNode[] {
  const haystack = `${post.slug} ${post.title} ${post.category}`.toLowerCase();

  if (/aluminum-shutter|weatherwell|4-season-patio/.test(haystack)) {
    return [CITATIONS.twoWeatherwellElite, CITATIONS.corradiExteriorScreens];
  }
  if (/smartdrape/.test(haystack)) {
    return [CITATIONS.normanSmartDrape, CITATIONS.doeWindowCoverings];
  }
  if (/perfectsheer/.test(haystack)) {
    return [CITATIONS.normanPerfectSheer, CITATIONS.doeWindowCoverings];
  }
  if (/allure|banded|transitional/.test(haystack)) {
    return [CITATIONS.lafayetteAllure, CITATIONS.cpscCordSafety];
  }
  if (/shutter|woodlore|bifold/.test(haystack)) {
    return [
      CITATIONS.normanShutters,
      CITATIONS.normanWoodlorePlus,
      CITATIONS.doeWindowCoverings,
    ];
  }
  if (/motoriz|powerview|smart-shade|battery-operated/.test(haystack)) {
    return [
      CITATIONS.hdPowerView,
      CITATIONS.somfyMotorization,
      CITATIONS.cpscCordSafety,
    ];
  }
  if (/solar|koolblack|uv-shades|sun-fading/.test(haystack)) {
    return [
      CITATIONS.mermetSolarFabrics,
      CITATIONS.doeWindowCoverings,
      CITATIONS.skinCancerUvWindows,
    ];
  }
  if (/blackout|sleep/.test(haystack)) {
    return [CITATIONS.hdBlackout, CITATIONS.doeWindowCoverings];
  }
  if (/cellular|honeycomb|energy|craftsman|patio-door-is-bleeding/.test(haystack)) {
    return [
      CITATIONS.doeWindowCoverings,
      CITATIONS.doeCellularFactSheet,
      CITATIONS.aercHomeowners,
    ];
  }
  if (/roman|drape|woven-wood/.test(haystack)) {
    return [
      CITATIONS.hdRomanVignette,
      CITATIONS.doeWindowCoverings,
      CITATIONS.cpscCordSafety,
    ];
  }
  if (/roller/.test(haystack)) {
    return [CITATIONS.normanSoluna, CITATIONS.doeWindowCoverings];
  }
  if (/cordless|restring|blind|moisture-proof/.test(haystack)) {
    return [
      CITATIONS.cpscCordSafety,
      CITATIONS.wcmaCordlessStandard,
      CITATIONS.normanBlinds,
    ];
  }
  return [
    CITATIONS.doeWindowCoverings,
    CITATIONS.cpscCordSafety,
    CITATIONS.hdWarranty,
  ];
}

/**
 * Preserves all hand-curated citations on an article and supplements with
 * topic-matched deep primary technical/government/manufacturer sources so every
 * BlogPosting carries >= 2 authoritative external citations.
 */
export function resolveArticleCitations(
  post: BlogPost,
  curated?: object[]
): object[] {
  const result: object[] = [...(curated ?? [])];
  const seenUrls = new Set<string>(
    result
      .map((item) => (item as { url?: string }).url)
      .filter((u): u is string => typeof u === "string")
  );

  for (const candidate of selectTopicCitations(post)) {
    if (result.length >= 2 && curated && curated.length >= 2) break;
    if (!seenUrls.has(candidate.url)) {
      seenUrls.add(candidate.url);
      result.push(candidate);
    }
    if (result.length >= 2 && (!curated || curated.length < 2)) {
      // Keep at least 2 citations on every article (up to 3 when no curated list)
      if (result.length >= 3) break;
    }
  }

  return result;
}

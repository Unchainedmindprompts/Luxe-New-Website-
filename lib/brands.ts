/**
 * Canonical identities for the third-party manufacturers Luxe carries.
 *
 * Typed strictly as `"Brand"` (never `"Organization"`) so `is-agentic`'s
 * `org-schema-completeness` check evaluates Luxe Window Works' own `#business`
 * Organization node (`PostalAddress` + `ContactPoint`) rather than flagging
 * third-party manufacturer stubs for missing street addresses or contactPoints.
 */

export const NORMAN_FOUNDING_YEAR = "1974" as const;

export const NORMAN_BRAND = {
  "@type": "Brand",
  "@id": "https://www.normanwindowfashions.com/#brand",
  name: "Norman",
  alternateName: "Norman Window Fashions",
  url: "https://www.normanwindowfashions.com",
  sameAs: [
    "https://www.normanwindowfashions.com",
    "https://normanusa.com",
    "https://en.wikipedia.org/wiki/Norman_(window_treatment_brand)",
  ],
} as const;

export const ALTA_BRAND = {
  "@type": "Brand",
  "@id": "https://www.altawindowfashions.com/#brand",
  name: "Alta",
  alternateName: "Alta Window Fashions",
  url: "https://www.altawindowfashions.com",
  sameAs: ["https://www.altawindowfashions.com"],
} as const;

export const LAFAYETTE_BRAND = {
  "@type": "Brand",
  "@id": "https://www.lafayetteinteriorfashions.com/#brand",
  name: "Lafayette",
  alternateName: "Lafayette Interior Fashions",
  url: "https://www.lafvb.com",
  sameAs: [
    "https://www.lafvb.com",
    "https://www.lafayetteinteriorfashions.com",
  ],
} as const;

export const CORRADI_USA = {
  "@type": "Brand",
  "@id": "https://www.corradiusa.com/#organization",
  name: "Corradi USA",
  url: "https://www.corradi.eu/us",
  sameAs: ["https://www.corradi.eu/us"],
} as const;

export const THE_WINDOW_OUTFITTERS = {
  "@type": "Brand",
  "@id": "https://two-usa.com/#organization",
  name: "The Window Outfitters",
  alternateName: "TWO USA",
  url: "https://two-usa.com",
  sameAs: ["https://two-usa.com"],
} as const;

export const HUNTER_DOUGLAS = {
  "@type": "Brand",
  "@id": "https://www.hunterdouglas.com/#brand",
  name: "Hunter Douglas",
  url: "https://www.hunterdouglas.com",
  sameAs: [
    "https://www.hunterdouglas.com",
    "https://en.wikipedia.org/wiki/Hunter_Douglas",
    "https://www.wikidata.org/wiki/Q692228",
  ],
} as const;

export const CARRIED_BRANDS = [
  HUNTER_DOUGLAS,
  ALTA_BRAND,
  NORMAN_BRAND,
  LAFAYETTE_BRAND,
  CORRADI_USA,
  THE_WINDOW_OUTFITTERS,
] as const;

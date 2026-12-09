/**
 * Canonical Luxe Window Works JSON-LD entity graph (`buildPageGraph` +
 * `serializeJsonLd`), built from `lib/business.ts`.
 *
 * Every indexable route emits ONE `<script type="application/ld+json">` tag via
 * `buildPageGraph([...routeNodes])`, bundling canonical `#business` (with
 * `PostalAddress`, `ContactPoint`, and `512x512` `1:1` `#logo`), `#website`,
 * and `#owner` locally so single-page crawlers and `is-agentic` resolve the
 * full business graph on every URL without cross-document merges.
 */
import { BUSINESS, PRODUCTS, SERVICE_AREAS } from "@/lib/business";
import { cityRef, kootenaiCountyRef, northIdahoRef } from "@/lib/cities";
import { TWO_URL } from "@/lib/two";

export const BUSINESS_ID = `${BUSINESS.url}/#business`;
export const WEBSITE_ID = `${BUSINESS.url}/#website`;
export const OWNER_ID = `${BUSINESS.url}/#owner`;

export const OWNER_STUB = {
  "@type": "Person",
  "@id": `${BUSINESS.url}/#owner`,
  name: BUSINESS.ownerFullName,
} as const;

export const BUSINESS_STUB = {
  "@type": ["HomeAndConstructionBusiness", "LocalBusiness", "Organization"],
  "@id": `${BUSINESS.url}/#business`,
  name: BUSINESS.name,
} as const;

export type ProductSlug = (typeof PRODUCTS)[number]["slug"];

export const CUSTOM_WINDOW_TREATMENTS = "Custom Window Treatments";

export function productServiceRef(
  slug: ProductSlug | "aluminum-shutters" | "hunter-douglas" | "norman"
) {
  return { "@id": `${BUSINESS.url}/products/${slug}#service` };
}

export const businessEntity = {
  ...BUSINESS_STUB,
  legalName: BUSINESS.legalName,
  url: BUSINESS.url,
  description:
    "Custom blinds, shades, plantation shutters, exterior solar shades, and motorized window treatments headquartered in Post Falls, Idaho. Free in-home consultations and professional installation across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint — backed by 24 years of experience and our Lifetime Installation Guarantee.",
  foundingDate: BUSINESS.foundingYear,
  publicAccess: BUSINESS.publicAccess,
  telephone: BUSINESS.phoneE164,
  email: BUSINESS.email,
  priceRange: "$$-$$$",
  currenciesAccepted: "USD",
  paymentAccepted: "Cash, Credit Card, Check",
  logo: {
    "@type": "ImageObject",
    "@id": `${BUSINESS.url}/#logo`,
    url: `${BUSINESS.url}/logo.png`,
    contentUrl: `${BUSINESS.url}/logo.png`,
    width: 512,
    height: 512,
    caption: BUSINESS.name,
  },
  image: {
    "@type": "ImageObject",
    url: `${BUSINESS.url}/images/luxe-completed-installation.webp`,
    width: 2048,
    height: 1152,
    caption: "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works",
  },
  founder: { "@id": `${BUSINESS.url}/#owner` },
  knowsAbout: [
    "Custom window treatments",
    "Plantation shutters",
    "Cellular honeycomb shades",
    "Solar shades and exterior solar screens",
    "Roller, Roman, and banded shades",
    "Motorized window treatments",
    "Hunter Douglas window treatments and PowerView automation",
    "Alta Window Fashions",
    "Norman Window Fashions",
    "Lafayette Interior Fashions",
    "Corradi USA exterior shading systems",
    "The Window Outfitters (TWO USA) shutters and outdoor shades",
  ],
  makesOffer: {
    "@type": "Offer",
    "@id": `${BUSINESS.url}/#free-consultation-offer`,
    name: "Free In-Home Window Treatment Consultation",
    price: "0",
    priceCurrency: "USD",
    url: `${BUSINESS.url}/book`,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS.address.street,
    addressLocality: BUSINESS.address.city,
    addressRegion: BUSINESS.address.state,
    postalCode: BUSINESS.address.zip,
    addressCountry: BUSINESS.address.country,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "in-home window treatment consultations",
      telephone: BUSINESS.phoneE164,
      email: BUSINESS.email,
      url: `${BUSINESS.url}/contact`,
      areaServed: ["ID"],
      availableLanguage: ["en"],
    },
  ],
  geo: {
    "@type": "GeoCoordinates",
    latitude: BUSINESS.geo.lat,
    longitude: BUSINESS.geo.lng,
  },
  areaServed: [
    northIdahoRef(),
    kootenaiCountyRef(),
    ...SERVICE_AREAS.map((area) => cityRef(area.name)),
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "17:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "10:00",
      closes: "14:00",
    },
  ],
  sameAs: BUSINESS.sameAs,
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: BUSINESS.google.rating.toFixed(1),
    reviewCount: String(BUSINESS.google.reviewCount),
    bestRating: "5",
    worstRating: "1",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    "@id": `${BUSINESS.url}/#window-treatments`,
    name: "Window Treatments",
    itemListElement: [
      {
        "@type": "Offer",
        url: `${BUSINESS.url}/products/hunter-douglas`,
        itemOffered: productServiceRef("hunter-douglas"),
      },
      { "@id": `${TWO_URL}#catalog` },
      {
        "@type": "OfferCatalog",
        name: "Blinds",
        itemListElement: [
          { "@type": "Offer", itemOffered: productServiceRef("blinds") },
        ],
      },
      {
        "@type": "OfferCatalog",
        name: "Shades",
        itemListElement: [
          { "@type": "Offer", itemOffered: productServiceRef("cellular-shades") },
          { "@type": "Offer", itemOffered: productServiceRef("solar-shades") },
          { "@type": "Offer", itemOffered: productServiceRef("roller-shades") },
          { "@type": "Offer", itemOffered: productServiceRef("banded-shades") },
          { "@type": "Offer", itemOffered: productServiceRef("roman-shades") },
          { "@type": "Offer", itemOffered: productServiceRef("exterior-solar-shades") },
        ],
      },
      {
        "@type": "OfferCatalog",
        name: "Shutters",
        itemListElement: [
          { "@type": "Offer", itemOffered: productServiceRef("shutters") },
          { "@type": "Offer", itemOffered: productServiceRef("aluminum-shutters") },
        ],
      },
      {
        "@type": "OfferCatalog",
        name: "Motorization",
        itemListElement: [
          { "@type": "Offer", itemOffered: productServiceRef("motorization") },
        ],
      },
    ],
  },
} as const;

export const websiteEntity = {
  "@type": "WebSite",
  "@id": `${BUSINESS.url}/#website`,
  url: BUSINESS.url,
  name: BUSINESS.name,
  description:
    "Custom blinds, window shades, plantation shutters, and motorized window treatments in Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint, Idaho. Free in-home consultation and professional installation.",
  publisher: { "@id": `${BUSINESS.url}/#business` },
  inLanguage: "en-US",
} as const;

export const ownerEntity = {
  ...OWNER_STUB,
  jobTitle: BUSINESS.ownerTitle,
  description:
    "Window treatment specialist with 24 years of industry experience (since 2002) across residential and commercial projects, including 20 years as an authorized Hunter Douglas dealer. Founder of Luxe Window Works, based in Post Falls, Idaho and serving Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint.",
  knowsAbout: [
    "Custom window treatments",
    "Hunter Douglas window treatments",
    "PowerView automation",
    "Plantation shutters",
    "Outdoor aluminum shutters",
    "Cellular honeycomb shades",
    "Motorized shade integration",
    "Bond Bridge Pro smart home automation",
    "Exterior solar shades",
    "Energy-efficient window coverings",
  ],
  image: {
    "@type": "ImageObject",
    url: `${BUSINESS.url}/images/mark-photo.webp`,
    width: 1024,
    height: 1536,
  },
  worksFor: { "@id": `${BUSINESS.url}/#business` },
  url: `${BUSINESS.url}/about`,
  sameAs: [BUSINESS.ownerLinkedIn],
} as const;

const CANONICAL_CORE_IDS = new Set<string>([
  businessEntity["@id"],
  websiteEntity["@id"],
  ownerEntity["@id"],
]);

/**
 * Bundles canonical `#business` (`#logo`, `PostalAddress`, `ContactPoint`),
 * `#website`, and `#owner` locally alongside the route's own `@graph` nodes.
 */
export function buildPageGraph(nodes: readonly unknown[]) {
  const filtered = nodes.filter((n) => {
    if (!n || typeof n !== "object") return false;
    const id = (n as { "@id"?: string })["@id"];
    return !(id && CANONICAL_CORE_IDS.has(id));
  });
  return {
    "@context": "https://schema.org",
    "@graph": [businessEntity, websiteEntity, ownerEntity, ...filtered],
  };
}

/**
 * Escapes `<` to `\u003c` so inline `<script type="application/ld+json">`
 * blocks can never prematurely close on `</script>` or HTML sequences.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Normalizes any YYYY-MM-DD or ISO 8601 timestamp into an explicit
 * America/Los_Angeles ISO 8601 string (automatically applying -08:00 PST vs
 * -07:00 PDT for the specific date).
 */
export function toPacificIso(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const instant = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T12:00:00Z`)
    : new Date(trimmed);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "longOffset",
    })
      .formatToParts(instant)
      .map((p) => [p.type, p.value])
  );
  const hour = parts.hour === "24" ? "00" : parts.hour;
  const offsetMatch = (parts.timeZoneName || "").match(/GMT([+-]\d{2}:\d{2})/);
  const offset = offsetMatch ? offsetMatch[1] : "-08:00";
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}:${parts.second}${offset}`;
}

import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import rehypeRaw from "rehype-raw";
import { ArticlePathway } from "@/components/ArticlePathway";
import { BlogQuickCta } from "@/components/BlogQuickCta";
import Breadcrumbs from "@/components/Breadcrumbs";
import { InlineQuickQuote } from "@/components/InlineQuickQuote";
import { JsonLd } from "@/components/JsonLd";
import { SourcesVerification } from "@/components/SourcesVerification";
import { resolveArticlePathway } from "@/lib/article-pathways";
import {
  BUSINESS,
  DEFAULT_OG_IMAGE,
  DEFAULT_SHARE_IMAGE_URL,
  SERVICE_AREAS,
} from "@/lib/constants";
import { NORMAN_BRAND, ALTA_BRAND, HUNTER_DOUGLAS } from "@/lib/brands";
import { cityRef, kootenaiCountyRef, northIdahoRef } from "@/lib/cities";
import { BUSINESS_STUB, OWNER_STUB, toPacificIso } from "@/lib/schema";
import {
  getPost,
  getAllSlugs,
  getReadingTime,
  readLocalImageDimensions,
} from "@/lib/blog";
import {
  resolveArticleCitations,
  resolveArticleKnowledgeMentions,
} from "@/lib/blog-citations";
import { addInternalLinks } from "@/lib/internal-links";
import type { BlogPost } from "@/lib/blog";

// Every article is a markdown file read at build time, so the full set of
// slugs is known and nothing can appear between deploys. Both of these existed
// to let posts written in the CMS show up without a rebuild; with the CMS gone,
// revalidation regenerates pages that cannot have changed, and dynamicParams
// lets an unknown slug render a request before deciding it is a 404.
export const dynamicParams = false;

interface Props {
  params: Promise<{ slug: string }>;
}

/** Per-slug keyword overrides for articles that need exact keyword targeting */
const SLUG_KEYWORDS: Record<string, string> = {
  // Carried over verbatim from the hand-written designer route, which set its
  // own keywords rather than using the derived set.
  "designer-window-treatments-coeur-dalene-post-falls":
    "designer window treatments, interior designer window treatments, Coeur d'Alene window treatments, Post Falls window treatments, custom window treatments, North Idaho, Luxe Window Works, Mark Abplanalp",
  "custom-window-coverings-near-post-falls-coeur-dalene-local-expertise":
    "custom window coverings near me, window coverings near me, custom blinds near me, blind near me, window blinds near me, window treatments near me, Post Falls Idaho, Coeur d'Alene, Northern Idaho, buying guide, local expertise, Luxe Window Works, Mark Abplanalp",
};

export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return { title: "Post Not Found" };
  }

  const pageUrl = `${BUSINESS.url}/blog/${slug}`;
  const description = post.metaDescription || post.excerpt;
  const keywords = SLUG_KEYWORDS[slug];
  const titleForTag = post.seoTitle || post.title;
  const publishedTime = toPacificIso(post.date);
  const modifiedTime = toPacificIso(post.dateModified || post.date);
  const absFeaturedImage = post.featuredImage
    ? post.featuredImage.startsWith("http")
      ? post.featuredImage
      : `${BUSINESS.url}${post.featuredImage}`
    : undefined;

  return {
    title: titleForTag,
    description,
    ...(keywords && { keywords }),
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: titleForTag,
      description,
      url: pageUrl,
      type: "article",
      publishedTime,
      modifiedTime,
      authors: [post.author],
      images: absFeaturedImage
        ? [
            {
              url: absFeaturedImage,
              ...(post.featuredImageWidth && post.featuredImageHeight
                ? { width: post.featuredImageWidth, height: post.featuredImageHeight }
                : {}),
              alt: post.featuredImageAlt || post.title,
            },
          ]
        : [DEFAULT_OG_IMAGE],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: titleForTag,
      description,
      images: [absFeaturedImage || DEFAULT_SHARE_IMAGE_URL],
    },
  };
}

/** Derive article-specific keywords from title + tags */
function deriveKeywords(post: BlogPost): string {
  const kw = new Set<string>();

  // Existing tags (normalise hyphens)
  post.tags.forEach((t) => kw.add(t.replace(/-/g, " ")));

  // Always-present base terms
  kw.add("window treatments");
  kw.add("Northern Idaho");
  kw.add("Luxe Window Works");
  kw.add("Mark Abplanalp");
  kw.add("custom window coverings");

  const t = post.title.toLowerCase();

  // Location signals
  const locations: [string, string][] = [
    ["coeur d'alene", "Coeur d'Alene Idaho"],
    ["coeur dalene", "Coeur d'Alene Idaho"],
    [" cda ", "Coeur d'Alene"],
    ["post falls", "Post Falls Idaho"],
    ["hayden", "Hayden Idaho"],
    ["sandpoint", "Sandpoint Idaho"],
    ["rathdrum", "Rathdrum Idaho"],
    ["north idaho", "North Idaho"],
    ["northern idaho", "Northern Idaho"],
  ];
  for (const [key, label] of locations) {
    if (t.includes(key)) kw.add(label);
  }

  // Product signals
  const products: [string, string][] = [
    ["cellular shade", "cellular shades"],
    ["honeycomb shade", "honeycomb shades"],
    ["roller shade", "roller shades"],
    ["solar shade", "solar shades"],
    ["solar screen", "solar screens"],
    ["plantation shutter", "plantation shutters"],
    ["shutter", "shutters"],
    ["motorized shade", "motorized shades"],
    ["motorized", "motorized window treatments"],
    ["roman shade", "roman shades"],
    ["woven wood", "woven wood shades"],
    ["wood blind", "wood blinds"],
    ["faux wood", "faux wood blinds"],
    ["aluminum shutter", "aluminum shutters"],
    ["drape", "window drapes"],
    ["banded shade", "banded shades"],
    ["cordless blind", "cordless blinds"],
    ["blackout shade", "blackout shades"],
    ["smart shade", "smart home shades"],
  ];
  for (const [key, label] of products) {
    if (t.includes(key)) kw.add(label);
  }

  // Topic signals
  const topics: [string, string][] = [
    ["energy efficient", "energy efficient window treatments"],
    ["energy saving", "energy saving window coverings"],
    ["install", "window treatment installation"],
    ["measur", "window measuring guide"],
    ["clean", "window treatment care"],
    ["cost", "window treatment cost"],
    ["price", "window treatment pricing"],
    ["luxury", "luxury window treatments"],
    ["custom", "custom window coverings"],
    ["privacy", "privacy window coverings"],
    ["blackout", "blackout window treatments"],
    ["smart home", "smart home automation"],
    ["motoriz", "home automation"],
    ["battery", "battery operated shades"],
    ["patio door", "patio door window treatments"],
    ["made in usa", "made in USA window treatments"],
  ];
  for (const [key, label] of topics) {
    if (t.includes(key)) kw.add(label);
  }

  return Array.from(kw).join(", ");
}

/**
 * Article link sanitiser.
 *
 * react-markdown's built-in sanitiser allows only https, http, irc, ircs,
 * mailto, and xmpp. Everything else is rewritten to an empty string. Four
 * articles wrote `<a href="tel:+12086608643">` and rendered `<a href="">`, so
 * seven click-to-call links were silently dead — the markdown was correct and
 * the page was broken, which is exactly the class of defect no source-level
 * check can see.
 *
 * This adds `tel:` and nothing else. Anything that is not a well-formed
 * telephone URI falls through to `defaultUrlTransform`, so javascript:, data:,
 * vbscript:, and every unknown scheme are still stripped by the library's own
 * logic rather than by a rule written here. The pattern requires a leading
 * digit or +, then only characters valid in a dialable number — a payload like
 * `tel:javascript:alert(1)` does not match and is handed to the default.
 */
function articleUrlTransform(url: string): string {
  if (/^tel:\+?[0-9][0-9\s().-]*$/i.test(url)) return url;
  return defaultUrlTransform(url);
}

/** HowTo schema — 5-step installation process */
const installationHowToSchema = {
  "@type": "HowTo",
  "@id":
    `${BUSINESS.url}/blog/your-complete-guide-to-custom-blinds-installation-in-northern-idaho-with-luxe-window-works#howto`,
  isPartOf: {
    "@id": `${BUSINESS.url}/blog/your-complete-guide-to-custom-blinds-installation-in-northern-idaho-with-luxe-window-works#webpage`,
  },
  name: "How to Get Custom Window Treatments Installed",
  description:
    "The Luxe Window Works 5-step process for getting custom window treatments measured, ordered, and professionally installed across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint, ID.",
  totalTime: "P4W",
  supply: [
    {
      "@type": "HowToSupply",
      name: "Custom window treatments from family-owned manufacturers",
    },
  ],
  tool: [
    {
      "@type": "HowToTool",
      name: "Professional measuring tools",
    },
  ],
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Free In-Home Consultation",
      text: "We visit your home to assess your windows, discuss your functional requirements, and explore design possibilities. This is a collaborative planning session — no pressure, no sales pitch.",
      url: `${BUSINESS.url}/book`,
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Expert Product Selection",
      text: "With 24 years of hands-on experience, our team guides you through product selection based on your specific needs — whether energy-efficient cellular shades, blackout solutions, or motorized blinds for hard-to-reach windows.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Precision Measuring",
      text: "Our team uses professional-grade tools and follows manufacturer specifications to ensure every measurement is precise. We account for window depth, mounting preferences, and any architectural irregularities.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Professional Installation",
      text: "We handle every aspect of installation, from mounting hardware to final adjustments. We protect your walls, floors, and furnishings throughout and clean up completely before we leave. Every installation comes with a workmanship warranty.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Ongoing Support and Service",
      text: "Our relationship with you doesn't end at installation. We provide ongoing support for warranty claims, maintenance questions, and future window treatment needs. Direct manufacturer relationships mean faster service when you need assistance.",
    },
  ],
};

const highPressureHowToSchema = {
  "@type": "HowTo",
  "@id": `${BUSINESS.url}/blog/stop-selling-shades-like-youre-at-a-car-dealership-why-high-pressure-sales-hurt-homeowners-and-the-industry#howto`,
  isPartOf: {
    "@id": `${BUSINESS.url}/blog/stop-selling-shades-like-youre-at-a-car-dealership-why-high-pressure-sales-hurt-homeowners-and-the-industry#webpage`,
  },
  name: "5 Tips for Navigating Window Treatment Sales Without Getting Pressured",
  description: "How to protect yourself from high-pressure window treatment sales tactics and make a confident, informed decision.",
  totalTime: "PT5M",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Never Sign on the First Visit",
      text: "Take time to review the quote, compare options, and sleep on it. A trustworthy company will respect that. If they push back, that's your signal to walk away.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Ask About the Installer, Not Just the Product",
      text: "Ask who performs the installation, whether they're employees or subcontractors, and what their experience level is. Poor installation ruins even the best product.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Beware of Today-Only Pricing",
      text: "If a discount evaporates the moment the rep leaves your house, it was a closing tactic. Legitimate offers have reasonable timelines and don't punish you for taking time to decide.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Get Everything in Writing",
      text: "Make sure your quote includes product specifications, fabric details, motorization options, installation timeline, and warranty terms. If it was discussed in the consultation, it should be in the contract.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Trust Your Gut",
      text: "If the conversation feels evasive, manipulative, or rushed — don't ignore that. There are professionals in this industry who will treat you with respect and transparency.",
    },
  ],
};

/** Slug-specific HowTo schema — FAQPage is now generated dynamically from [slug].faqs.json */
const SLUG_SCHEMA: Record<string, object[]> = {
  /**
   * Caroline Di Diego's review, carried over verbatim from the hand-written
   * designer route. The @id is preserved exactly — #review-caroline-didiego,
   * not the slug-derived ID the generic review path would mint — because it is
   * already a stable published identifier for this review. Reviewer name, job
   * title, rating, body, date, source URL and itemReviewed are unchanged.
   */
  "designer-window-treatments-coeur-dalene-post-falls": [
    {
      "@type": "Review",
      "@id": `${BUSINESS.url}/#review-caroline-didiego`,
      url: "https://maps.app.goo.gl/LK59b24y9xTy7Jcw8",
      reviewBody:
        "Outstanding experience with Mark at Luxe Window Works! As designers we love to work with professionals to implement our designs. We always have very 'custom' requirements, and that was certainly the case with Mark and Luxe Window Works. Mark paid super close attention during the ordering process, and it really paid off! Our design criteria was realized meticulously, and Mark's installation was thorough (and fast!), with the end result exceeding our expectations. Window treatments can make or break an interior design, so it's mandatory to have a resource that offers a curated selection of the best made, proven quality products, as Luxe does. In the end it saves time and money, and results in very happy clients. And we all want happy clients!",
      reviewRating: {
        "@type": "Rating",
        ratingValue: "5",
        bestRating: "5",
        worstRating: "1",
      },
      author: {
        "@type": "Person",
        name: "Caroline Di Diego",
        jobTitle: "Interior Designer",
      },
      itemReviewed: { "@id": `${BUSINESS.url}/#business` },
      subjectOf: {
        "@id": `${BUSINESS.url}/blog/designer-window-treatments-coeur-dalene-post-falls#article`,
      },
    },
  ],
  "your-complete-guide-to-custom-blinds-installation-in-northern-idaho-with-luxe-window-works": [
    installationHowToSchema,
  ],
  "stop-selling-shades-like-youre-at-a-car-dealership-why-high-pressure-sales-hurt-homeowners-and-the-industry": [
    highPressureHowToSchema,
  ],
};

/** Per-slug additions merged into the BlogPosting node itself */
const SLUG_ARTICLE_EXTENSIONS: Record<string, {
  citation?: object[];
  mentions?: object[];
  relatedLink?: string[];
  /**
   * Overrides deriveArticleAbout when an article's real subject is not what
   * its slug implies. Added for the designer article, whose hand-written route
   * pointed `about` at the Coeur d'Alene area service — a deliberate choice the
   * slug patterns would not have reproduced.
   */
  about?: object;
}> = {
  "why-we-love-hunter-douglas-powerview-motorized-shades": {
    about: { "@id": `${BUSINESS.url}/products/motorization#service` },
    mentions: [{ "@id": HUNTER_DOUGLAS["@id"] }],
    relatedLink: [`${BUSINESS.url}/products/hunter-douglas`, `${BUSINESS.url}/products/motorization`],
    citation: [
      { "@type": "WebPage", url: "https://help.hunterdouglas.com/hc/en-us/articles/39338693415444-Integrate-PowerView-Gen-3-with-Apple-Home-Using-Matter", name: "PowerView Gen 3 Apple Home integration requirements" },
      { "@type": "WebPage", url: "https://support.apple.com/guide/security/communication-security-sec3a881ccb1/1/web/1", name: "Apple Home communication security" },
    ],
  },
  "hunter-douglas-silhouette-vs-pirouette": {
    mentions: [{ "@id": HUNTER_DOUGLAS["@id"] }],
    relatedLink: [`${BUSINESS.url}/products/hunter-douglas`, `${BUSINESS.url}/products/motorization`],
    citation: [
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/window-treatments/shades/sheer-shades/silhouette", name: "Hunter Douglas Silhouette sheer shadings: construction, vane sizes, UV protection" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/window-treatments/shades/sheer-shades/pirouette", name: "Hunter Douglas Pirouette window shadings: construction, vane sizes, A Deux" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/powerview", name: "Hunter Douglas PowerView automation" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.ca/stories/buyers-guides/uv-blocking-window-treatments", name: "Hunter Douglas guide to UV-blocking window treatments" },
    ],
  },
  "are-hunter-douglas-silhouette-shades-worth-it": {
    mentions: [{ "@id": HUNTER_DOUGLAS["@id"] }],
    relatedLink: [`${BUSINESS.url}/products/hunter-douglas`, `${BUSINESS.url}/products/motorization`],
    citation: [
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/window-treatments/shades/sheer-shades/silhouette", name: "Hunter Douglas Silhouette sheer shadings: construction, vane sizes, daytime privacy, Duolite" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/window-treatments/shades", name: "Hunter Douglas shades: fabric and color counts by line, Duette Architella energy efficiency" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/powerview", name: "Hunter Douglas PowerView automation" },
      { "@type": "WebPage", url: "https://assets.hunterdouglas.com/content/dam/hd-catalog-product-docs/sheer-shadings/multi-product-sheer-shadings/installation-guides/current/SI-NT_PA-AN_IOC_MAY2024_05.10.2024.pdf", name: "Hunter Douglas Silhouette and Nantucket Window Shadings: installation, operation and care guide" },
    ],
  },
  "duette-honeycomb-shades-cost-quality-downsides": {
    mentions: [
      { "@id": HUNTER_DOUGLAS["@id"] },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/window-treatments/shades/cellular-shades/duette", name: "Hunter Douglas Duette honeycomb shades" },
    ],
    relatedLink: [`${BUSINESS.url}/products/hunter-douglas`, `${BUSINESS.url}/products/cellular-shades`],
    citation: [
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/window-treatments/shades/cellular-shades/duette", name: "Hunter Douglas Duette honeycomb shades: honeycomb construction, Architella, LightLock, Duolite" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/stories/buyers-guides/insulating-shades", name: "Hunter Douglas insulating shades guide: AERC ratings, Architella median U-factor 0.24 vs 0.36 standard honeycomb" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/faqs/duette-vs-applause", name: "Hunter Douglas FAQ: the difference between Duette and Applause shades" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/stories/buyers-guides/home-theater-window-treatments", name: "Hunter Douglas home theater window treatments guide: Duette sound absorption up to 70 percent" },
      { "@type": "WebPage", url: "https://www.energy.gov/sites/default/files/2021-12/bto-cellular-shades-factsheet-112221.pdf", name: "U.S. Department of Energy Building Technologies Office: cellular shades thermal performance fact sheet" },
      { "@type": "WebPage", url: "https://www.hunterdouglas.com/powerview", name: "Hunter Douglas PowerView automation" },
    ],
  },
  "alta-vs-hunter-douglas": {
    mentions: [{ "@id": ALTA_BRAND["@id"] }, { "@id": HUNTER_DOUGLAS["@id"] }],
    relatedLink: [`${BUSINESS.url}/products/hunter-douglas`, `${BUSINESS.url}/products/motorization`],
    citation: [
      { "@type": "WebPage", url: "https://www.altawindowfashions.com", name: "Alta Window Fashions: Hunter Douglas family brand, products and dealers" },
      { "@type": "WebPage", url: "https://www.altawindowfashions.ca/product/sheer-shadings", name: "Alta Sheer Shadings: construction and BLISS Automation control options" },
      { "@type": "WebPage", url: "https://blindsmax-spaces.nyc3.digitaloceanspaces.com/product-documents/Alta Bliss 2.0 Automation Product Specifications Guide.pdf", name: "Alta BLISS Automation 2.0 Product Specifications Guide: PowerView Gen 3 compatibility" },
      { "@type": "WebPage", url: "https://help.hunterdouglas.com/s/article/Lifetime-Limited-Warranty", name: "Hunter Douglas Lifetime Limited Warranty: coverage, cords 7 years, motorized components 5 years" },
    ],
  },
  // Move-in article and the new-construction guide serve the same reader at
  // two different depths — this one is the "what nobody told you" primer, that
  // one is the phase-and-budget plan. Linked both ways so the pair reads as a
  // cluster rather than two unrelated posts.
  "moving-into-a-new-home-window-coverings-north-idaho": {
    mentions: [
      { "@id": `${BUSINESS.url}/blog/window-coverings-for-new-construction-in-coeur-dalene-rathdrum#article` },
      // One node per outbound link in the body, so mentions and links stay 1:1.
      // The external URLs live in sameAs as corroboration; @id is what makes
      // the entity the same node everywhere it appears on the site.
      //
      // normanusa.com is folded into NORMAN_BRAND's sameAs rather than given a
      // second @id, so one manufacturer stays one node.
      //
      // References now, not full nodes. This post used to publish both brands,
      // because nothing else did — which left an article about moving house
      // load-bearing for two manufacturer identities it is not about. /about
      // publishes all five now, so this can say what it actually means: the
      // article mentions them.
      { "@id": NORMAN_BRAND["@id"] },
      { "@id": ALTA_BRAND["@id"] },
      kootenaiCountyRef(),
    ],
    citation: [
      {
        "@type": "WebPage",
        "@id": "https://www.energy.gov/sites/default/files/2021-12/bto-cellular-shades-factsheet-112221.pdf",
        url: "https://www.energy.gov/sites/default/files/2021-12/bto-cellular-shades-factsheet-112221.pdf",
        name: "Cellular Shades — Building Technologies Office fact sheet",
        publisher: {
          "@type": "GovernmentOrganization",
          "@id": "https://www.energy.gov/#organization",
          name: "United States Department of Energy",
          alternateName: "DOE",
          url: "https://www.energy.gov",
          sameAs: ["https://en.wikipedia.org/wiki/United_States_Department_of_Energy"],
        },
      },
    ],
    relatedLink: [
      `${BUSINESS.url}/blog/window-coverings-for-new-construction-in-coeur-dalene-rathdrum`,
    ],
  },
  "window-coverings-for-new-construction-in-coeur-dalene-rathdrum": {
    mentions: [
      { "@id": `${BUSINESS.url}/blog/moving-into-a-new-home-window-coverings-north-idaho#article` },
    ],
    relatedLink: [
      `${BUSINESS.url}/blog/moving-into-a-new-home-window-coverings-north-idaho`,
    ],
  },
  // Preserves the subject the hand-written route declared before migration.
  "designer-window-treatments-coeur-dalene-post-falls": {
    about: { "@id": `${BUSINESS.url}/areas/coeur-d-alene#service` },
  },
  "woodlore-plus-shutters-north-idaho": {
    citation: [
      {
        "@type": "WebPage",
        "@id": "https://normanusa.com/product/woodlore-plus-shutters/",
        url: "https://normanusa.com/product/woodlore-plus-shutters/",
        name: "Woodlore® Plus Shutters — Official Product Page",
        isPartOf: { "@type": "WebSite", name: "Norman Window Fashions", url: "https://normanusa.com" },
      },
      {
        "@type": "WebPage",
        "@id": "https://normanusa.com/blog/norman-50th-anniversary/",
        url: "https://normanusa.com/blog/norman-50th-anniversary/",
        name: "Norman Celebrates 50 Years of Innovation",
        isPartOf: { "@type": "WebSite", name: "Norman Window Fashions", url: "https://normanusa.com" },
      },
      {
        "@type": "WebPage",
        "@id": "https://www.energy.gov/articles/5-tips-energy-saving-renters",
        url: "https://www.energy.gov/articles/5-tips-energy-saving-renters",
        name: "5 Tips for Energy-Saving Renters",
        isPartOf: { "@type": "WebSite", name: "U.S. Department of Energy", url: "https://www.energy.gov" },
      },
      {
        "@type": "WebPage",
        "@id": "https://www.epa.gov/formaldehyde/frequent-questions-consumers-about-formaldehyde-standards-composite-wood-products-act",
        url: "https://www.epa.gov/formaldehyde/frequent-questions-consumers-about-formaldehyde-standards-composite-wood-products-act",
        name: "Frequent Questions for Consumers about the Formaldehyde Standards for Composite Wood Products Act",
        isPartOf: { "@type": "WebSite", name: "U.S. Environmental Protection Agency", url: "https://www.epa.gov" },
      },
      {
        "@type": "WebPage",
        "@id": "https://normanusa.com/warranties/",
        url: "https://normanusa.com/warranties/",
        name: "Norman Product Warranties",
        isPartOf: { "@type": "WebSite", name: "Norman Window Fashions", url: "https://normanusa.com" },
      },
      {
        "@type": "WebPage",
        "@id": "https://normanusa.com/product/normandy-shutters/",
        url: "https://normanusa.com/product/normandy-shutters/",
        name: "Normandy® Shutters — Official Product Page",
        isPartOf: { "@type": "WebSite", name: "Norman Window Fashions", url: "https://normanusa.com" },
      },
    ],
    mentions: [
      // Reference, not a second description. This was an anonymous
      // Organization named "Norman Window Fashions" carrying its own sameAs
      // and foundingDate — the same manufacturer NORMAN_BRAND already
      // identifies, whose alternateName is that exact string and whose sameAs
      // already contains normanusa.com. Two nodes for one company, and they
      // had drifted: the founding year here disagreed with the glossary's.
      // The foundingDate moved onto NORMAN_BRAND, which is typed Organization
      // as well as Brand so it can legally hold it.
      //
      // The node itself is published on
      // moving-into-a-new-home-window-coverings-north-idaho, so this @id
      // resolves site-wide; the post-build sweep is what guarantees that.
      { "@id": NORMAN_BRAND["@id"] },
      { "@type": "GovernmentOrganization", name: "California Air Resources Board", sameAs: "https://ww2.arb.ca.gov" },
      { "@id": "https://www.energy.gov/#organization" },
      { "@type": "GovernmentOrganization", name: "U.S. Environmental Protection Agency", sameAs: "https://www.epa.gov" },
      {
        "@type": "DefinedTerm",
        name: "Woodlore Plus",
        description: "Wood-composite hybrid plantation shutter by Norman Window Fashions, combining wood-composite panels and frames with engineered lighter-weight ABS louvers.",
        url: "https://normanusa.com/product/woodlore-plus-shutters/",
      },
      {
        "@type": "DefinedTerm",
        name: "PerfectTilt G4 Motorization",
        description: "Norman's motorization system for plantation shutters, described by the manufacturer as award-winning. Compatible with Woodlore Plus and operable via remote, iPhone, iPad, and scheduled automation.",
      },
      {
        "@type": "DefinedTerm",
        name: "InvisibleTilt",
        description: "Norman's hidden integrated gear system that eliminates the visible center tilt rod on plantation shutters.",
      },
      {
        "@type": "DefinedTerm",
        name: "CARB Phase 2",
        description: "California Air Resources Board emissions standard capping formaldehyde release from composite wood products. It does not establish that a finished product is VOC-free.",
        url: "https://ww2.arb.ca.gov/our-work/programs/composite-wood-products-program",
      },
      {
        "@type": "DefinedTerm",
        name: "ABS (Acrylonitrile Butadiene Styrene)",
        description: "Impact-resistant thermoplastic polymer used for Woodlore Plus louvers, as described by Norman.",
      },
    ],
    relatedLink: [
      `${BUSINESS.url}/products/shutters`,
      `${BUSINESS.url}/products/motorization`,
      `${BUSINESS.url}/areas/coeur-d-alene`,
      `${BUSINESS.url}/areas/post-falls`,
      `${BUSINESS.url}/areas/sandpoint`,
      `${BUSINESS.url}/areas/hayden`,
      `${BUSINESS.url}/areas/rathdrum`,
    ],
  },
};

/** Match the article to a product Service @id when the slug names a product,
 * otherwise emit a topical Thing. Keeps Article.about pointing at the actual
 * subject, not reflexively at #business. */
function deriveArticleAbout(post: BlogPost): object {
  const slug = post.slug.toLowerCase();
  const productMap: Array<[RegExp, string]> = [
    [/exterior-solar|corradi/, "exterior-solar-shades"],
    [/cellular|honeycomb|smartprivacy-cell/, "cellular-shades"],
    [/solar-shade|solar-screen|mermet|koolblack/, "solar-shades"],
    [/roller-shade|roller-fit|roller-fabric|pucker/, "roller-shades"],
    [/banded-shade|zebra/, "banded-shades"],
    [/roman-shade/, "roman-shades"],
    [/motoriz|smart-shade|automation|battery-operated|somfy|bond-bridge/, "motorization"],
    [/shutter|woodlore|bifold-180|plantation|aluminum-interior/, "shutters"],
    [/blind/, "blinds"],
    [/hunter-douglas|silhouette|pirouette|duette/, "hunter-douglas"],
    [/norman/, "norman"],
  ];
  for (const [pattern, productSlug] of productMap) {
    if (pattern.test(slug)) {
      return { "@id": `${BUSINESS.url}/products/${productSlug}#service` };
    }
  }
  return { "@id": `${BUSINESS.url}/#window-treatments` };
}

function ArticleSchema({ post }: { post: BlogPost }) {
  const extensions = SLUG_ARTICLE_EXTENSIONS[post.slug];
  const searchableText = `${post.title} ${post.excerpt} ${post.content}`.toLowerCase();

  const dynamicPlaceMentions: object[] = [];
  if (/north(?:ern)?\s+idaho/.test(searchableText)) {
    dynamicPlaceMentions.push(northIdahoRef());
  }
  if (/kootenai\s+county/.test(searchableText)) {
    dynamicPlaceMentions.push(kootenaiCountyRef());
  }
  for (const area of SERVICE_AREAS) {
    const cityLower = area.name.toLowerCase();
    const altCity = cityLower.replace(/['’]/g, "");
    if (searchableText.includes(cityLower) || searchableText.includes(altCity)) {
      dynamicPlaceMentions.push(cityRef(area.name));
    }
  }

  const seenMentionKeys = new Set<string>();
  const mergedMentions: object[] = [];
  for (const item of [
    ...dynamicPlaceMentions,
    ...resolveArticleKnowledgeMentions(post),
    ...(extensions?.mentions ?? []),
  ]) {
    const id = (item as { "@id"?: string })["@id"];
    const nameKey = !id
      ? `${(item as { "@type"?: string })["@type"] ?? ""}:${(item as { name?: string }).name ?? ""}`
      : "";
    const dedupeKey = id || nameKey;
    if (dedupeKey) {
      if (seenMentionKeys.has(dedupeKey)) continue;
      seenMentionKeys.add(dedupeKey);
    }
    mergedMentions.push(item);
  }

  const pageUrl = `${BUSINESS.url}/blog/${post.slug}`;
  const articleSubject = extensions?.about ?? deriveArticleAbout(post);
  const imageUrl = post.featuredImage?.startsWith("http")
    ? post.featuredImage
    : `${BUSINESS.url}${post.featuredImage ?? ""}`;
  const datePublishedIso = toPacificIso(post.date);
  const dateModifiedIso = toPacificIso(post.dateModified || post.date);

  const webpageNode = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: post.seoTitle || post.title,
    description: post.metaDescription || post.excerpt,
    isPartOf: { "@id": `${BUSINESS.url}/#website` },
    mainEntity: { "@id": `${pageUrl}#article` },
    breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
    ...(post.faqs.length > 0 && { hasPart: { "@id": `${pageUrl}#faq` } }),
    ...(post.featuredImage && {
      primaryImageOfPage: { "@id": `${pageUrl}#primaryimage` },
    }),
    inLanguage: "en-US",
  };

  const primaryImageNode = post.featuredImage
    ? {
        "@type": "ImageObject",
        "@id": `${pageUrl}#primaryimage`,
        url: imageUrl,
        contentUrl: imageUrl,
        ...(post.featuredImageWidth && post.featuredImageHeight
          ? { width: post.featuredImageWidth, height: post.featuredImageHeight }
          : {}),
        caption: post.featuredImageAlt || post.title,
      }
    : null;

  const articleCitations = resolveArticleCitations(post, extensions?.citation);

  const articleNode = {
    "@type": "BlogPosting",
    "@id": `${pageUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: datePublishedIso,
    dateModified: dateModifiedIso,
    wordCount: post.wordCount,
    articleSection: post.category,
    keywords: deriveKeywords(post),
    inLanguage: "en-US",
    // @type + name inline so Google does not have to merge the homepage graph.
    // Canonical Person / business nodes stay on /about and /; the @ids still join.
    author: OWNER_STUB,
    publisher: BUSINESS_STUB,
    mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    isPartOf: { "@id": `${BUSINESS.url}/blog` },
    about: articleSubject,
    ...(mergedMentions.length > 0 && { mentions: mergedMentions }),
    ...(articleCitations.length > 0 && { citation: articleCitations }),
    ...(extensions?.relatedLink && { relatedLink: extensions.relatedLink }),
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".post-excerpt"],
    },
    ...(post.featuredImage && { image: { "@id": `${pageUrl}#primaryimage` } }),
  };

  const breadcrumbNode = {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BUSINESS.url },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${BUSINESS.url}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: pageUrl },
    ],
  };

  const faqNode =
    post.faqs.length > 0
      ? {
          "@type": "FAQPage",
          "@id": `${pageUrl}#faq`,
          isPartOf: { "@id": `${pageUrl}#webpage` },
          mainEntity: post.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  const additionalNodes = SLUG_SCHEMA[post.slug] || [];

  const reviewNode = post.review?.reviewerName
    ? {
        "@type": "Review",
        "@id": `${BUSINESS.url}/#review-${post.slug}`,
        ...(post.review.reviewUrl && { url: post.review.reviewUrl }),
        ...(post.review.reviewDate && { datePublished: toPacificIso(post.review.reviewDate) }),
        reviewBody: post.review.reviewBody,
        reviewRating: {
          "@type": "Rating",
          ratingValue: String(post.review.reviewRating ?? 5),
          bestRating: "5",
          worstRating: "1",
        },
        author: {
          "@type": "Person",
          name: post.review.reviewerName,
          ...(post.review.reviewerJobTitle && { jobTitle: post.review.reviewerJobTitle }),
        },
        itemReviewed: { "@id": `${BUSINESS.url}/#business` },
        subjectOf: { "@id": `${pageUrl}#article` },
      }
    : null;

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          webpageNode,
          articleNode,
          ...(primaryImageNode ? [primaryImageNode] : []),
          breadcrumbNode,
          ...(faqNode ? [faqNode] : []),
          ...(reviewNode ? [reviewNode] : []),
          ...additionalNodes,
        ],
      }}
    />
  );
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const pathway = resolveArticlePathway(post);
  const articleCitations = resolveArticleCitations(
    post,
    SLUG_ARTICLE_EXTENSIONS[post.slug]?.citation
  );

  return (
    <>
      <ArticleSchema post={post} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      <article className="pb-20 md:pb-28">
        {/* Header */}
        <section className="bg-cream pb-12 md:pb-16">
          <div className="container-luxe max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-gold-ink font-medium text-sm uppercase tracking-widest">
                {post.category}
              </span>
              <span className="text-warm-gray-600">·</span>
              <time className="text-warm-gray-600 text-sm" dateTime={toPacificIso(post.date)}>
                {new Date(post.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span className="text-warm-gray-600">·</span>
              <span className="text-warm-gray-600 text-sm">
                {getReadingTime(post.wordCount)}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-charcoal leading-tight">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="post-excerpt mt-4 text-lg text-warm-gray-600 leading-relaxed">
                {post.excerpt}
              </p>
            )}
            <p className="mt-3 text-sm text-warm-gray-600">
              By {post.author}
            </p>
          </div>
        </section>

        {/* Featured Image */}
        {post.featuredImage && (
          <section className="container-luxe max-w-3xl -mt-2 mb-6">
            <Image
              src={post.featuredImage}
              alt={post.featuredImageAlt || post.title}
              width={0}
              height={0}
              sizes="(max-width: 768px) 100vw, 768px"
              className="w-full h-auto rounded-2xl"
              priority
            />
          </section>
        )}

        {/* Top-of-article specialist ballpark / text-a-photo card */}
        <BlogQuickCta slug={slug} title={post.title} />

        {/* Content */}
        <section className="py-12 md:py-16 bg-warm-white">
          <div className="container-luxe max-w-3xl">
            <div className="prose prose-lg prose-warm-gray max-w-none
                prose-headings:font-serif prose-headings:text-charcoal
                prose-h1:font-bold
                prose-h2:font-bold
                prose-h3:font-bold
                prose-p:text-warm-gray-600 prose-p:leading-relaxed
                prose-a:text-gold-ink prose-a:underline prose-a:decoration-gold hover:prose-a:text-charcoal
                prose-strong:text-charcoal
                prose-img:rounded-xl prose-img:mx-auto
                prose-figure:my-8
                prose-li:text-warm-gray-600">
              {/* Product and area links are woven in here rather than in the
                  source markdown, so the articles themselves stay plain prose
                  and every future article is covered without author effort.
                  See lib/internal-links.ts for why this exists. */}
              <ReactMarkdown
                rehypePlugins={[rehypeRaw]}
                urlTransform={articleUrlTransform}
                components={{
                  img: ({ src, alt }) => {
                    const imgSrc = typeof src === "string" ? src.trim() : "";
                    if (!imgSrc) return null;
                    const cleanPath = imgSrc.split("#")[0].split("?")[0];
                    const dims = readLocalImageDimensions(cleanPath) ?? {
                      width: 1200,
                      height: 800,
                    };
                    return (
                      <Image
                        src={cleanPath.startsWith("/") ? cleanPath : imgSrc}
                        alt={alt || post.title}
                        width={dims.width}
                        height={dims.height}
                        sizes="(max-width: 768px) 100vw, 768px"
                        unoptimized={!cleanPath.startsWith("/")}
                        className="w-full h-auto rounded-xl mx-auto"
                      />
                    );
                  },
                }}
              >
                {addInternalLinks(post.content, { title: post.title })}
              </ReactMarkdown>
              {pathway?.placement === "after-content" ? (
                <ArticlePathway pathway={pathway} />
              ) : null}
            </div>
          </div>
        </section>

        {/* FAQs — visible, because the FAQPage schema was being emitted for
            content no reader could actually see. Google's structured data
            policy requires FAQ markup to reflect content visible on the page,
            and beyond the policy it was simply a claim the page didn't back up.
            Rendered as a plain definition list in the article's own voice, not
            an accordion, so nothing is hidden behind an interaction. */}
        {post.faqs.length > 0 && (
          <section className="py-12 md:py-16 bg-warm-white border-t border-warm-gray-200/60">
            <div className="container-luxe max-w-3xl">
              <h2 className="font-serif text-2xl md:text-3xl text-charcoal mb-8">
                Common questions
              </h2>
              <dl className="space-y-8">
                {post.faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="font-serif text-lg md:text-xl text-charcoal leading-snug">
                      <h3>{faq.question}</h3>
                    </dt>
                    <dd className="mt-2 text-base md:text-lg text-warm-gray-600 leading-relaxed">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* Tags */}
        {post.tags.length > 0 && (
          <section className="py-8 bg-warm-white border-t border-warm-gray-200/60">
            <div className="container-luxe max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-warm-gray-600 text-sm font-medium mr-1">Tags:</span>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-block bg-cream text-warm-gray-600 text-xs font-medium px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        <SourcesVerification sources={articleCitations} />

        {pathway.placement === "bottom-only" ? (
          <section className="py-12 bg-cream">
            <div className="container-luxe max-w-3xl">
              <ArticlePathway pathway={pathway} />
            </div>
          </section>
        ) : null}

        <InlineQuickQuote
          contextLabel="Your North Idaho Windows"
          market="north-idaho"
        />
      </article>
    </>
  );
}

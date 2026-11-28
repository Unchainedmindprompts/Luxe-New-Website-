/**
 * RFC 9110 `Accept: text/markdown` content negotiation + `.md` URL mirror
 * renderer across all 123 indexable Luxe Window Works routes (plus `noindex`
 * `/free-consultation` and HTTP `404` Markdown error directories).
 */
import blogManifest from "./blog-markdown-index.json";
import { BUSINESS, ORIGIN, PRODUCTS, SERVICE_AREAS } from "./business";
import { areaPages } from "./area-data";
import { productPages } from "./product-data";
import { HD_CATEGORIES, HD_COLLECTIONS, HD_FAQS } from "./hunter-douglas";
import { NORMAN_CATEGORIES, NORMAN_FAQS } from "./norman";
import { TWO_RANGES } from "./two";
import { LUXE_VIDEOS, videoUrl } from "./videos";
import { GLOSSARY } from "../data/glossary";

interface BlogManifestEntry {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateModified: string;
  category: string;
  author: string;
  markdownBody: string;
  faqs: { question: string; answer: string }[];
}

const BLOG_ENTRIES = blogManifest as BlogManifestEntry[];
const BLOG_BY_SLUG = new Map<string, BlogManifestEntry>(
  BLOG_ENTRIES.map((e) => [e.slug, e])
);

const NON_NEGOTIATED_EXT =
  /\.(?:png|jpe?g|webp|avif|svg|gif|mp4|webm|pdf|xml|json|txt|css|js|mjs|ico|woff2?|map|webmanifest)$/i;

export function isNegotiablePath(pathname: string): boolean {
  if (
    pathname.startsWith("/api/") ||
    pathname === "/api" ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/.well-known/") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/share-image"
  ) {
    return false;
  }
  if (pathname.endsWith(".md")) return true;
  return !NON_NEGOTIATED_EXT.test(pathname);
}

/**
 * RFC 9110 Accept header quality-value check for `text/markdown`.
 */
export function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  let mdQ = -1;
  let mdPos = Infinity;
  let htmlQ = -1;
  let htmlPos = Infinity;

  const ranges = acceptHeader.split(",");
  for (let i = 0; i < ranges.length; i++) {
    const parts = ranges[i]
      .trim()
      .split(";")
      .map((s) => s.trim());
    const mediaType = parts[0]?.toLowerCase();
    if (!mediaType) continue;
    let q = 1;
    for (let j = 1; j < parts.length; j++) {
      const [k, v] = parts[j].split("=").map((s) => s.trim());
      if (k?.toLowerCase() === "q" && v !== undefined) {
        const parsed = Number.parseFloat(v);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (mediaType === "text/markdown" || mediaType === "text/x-markdown") {
      if (q > mdQ) {
        mdQ = q;
        mdPos = i;
      }
    } else if (
      mediaType === "text/html" ||
      mediaType === "application/xhtml+xml"
    ) {
      if (q > htmlQ) {
        htmlQ = q;
        htmlPos = i;
      }
    }
  }

  if (mdQ <= 0) return false;
  if (htmlQ < 0) return true;
  if (mdQ > htmlQ) return true;
  if (mdQ === htmlQ) return mdPos < htmlPos;
  return false;
}

function frontmatter(meta: Record<string, string>, body: string): string {
  const urlVal = meta.url || meta.canonical_url || meta.canonical;
  const enriched =
    urlVal && !meta.canonical ? { ...meta, canonical: urlVal } : meta;
  const lines = ["---"];
  for (const [k, v] of Object.entries(enriched)) {
    lines.push(`${k}: ${JSON.stringify(v)}`);
  }
  lines.push("---", "", body.trim(), "");
  return lines.join("\n");
}

function normalizeNegotiatedPath(rawPath: string): string {
  let p = rawPath.trim();
  if (p === "/.md" || p === "/index.md" || p === "/index") return "/";
  if (p.endsWith(".md")) p = p.slice(0, -3);
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p || "/";
}

function nextStepFooter(): string {
  return [
    "---",
    "",
    `## Next Steps & Agent Discovery`,
    `- **Book or request a free in-home consultation:** [${ORIGIN}/book](${ORIGIN}/book) or [${ORIGIN}/contact](${ORIGIN}/contact) (Phone/Text: ${BUSINESS.phone} · Email: ${BUSINESS.email})`,
    `- **Structured agent capability contract:** [${ORIGIN}/api/capabilities/request-in-home-consultation](${ORIGIN}/api/capabilities/request-in-home-consultation) (\`POST ${ORIGIN}/api/consultation\`)`,
    `- **LLM discovery directories:** [${ORIGIN}/llms.txt](${ORIGIN}/llms.txt) · [${ORIGIN}/llms-full.txt](${ORIGIN}/llms-full.txt) · [${ORIGIN}/.well-known/agent.json](${ORIGIN}/.well-known/agent.json)`,
  ].join("\n");
}

function renderNotFoundMarkdown(requestedPath: string): {
  status: 404;
  body: string;
} {
  const body = [
    `# 404 — Page Not Found (${requestedPath})`,
    "",
    `The requested URL \`${requestedPath}\` does not exist on ${BUSINESS.name} (${ORIGIN}).`,
    "",
    "## Where to go next",
    `- **Homepage:** [${ORIGIN}](${ORIGIN})`,
    `- **Products Hub:** [${ORIGIN}/products](${ORIGIN}/products)`,
    `- **Service Areas Hub (North Idaho, Seattle Eastside & Utah):** [${ORIGIN}/areas](${ORIGIN}/areas)`,
    `- **Book a Free In-Home Consultation:** [${ORIGIN}/book](${ORIGIN}/book)`,
    `- **Contact Luxe Window Works:** [${ORIGIN}/contact](${ORIGIN}/contact) (${BUSINESS.phone} · ${BUSINESS.email})`,
    "",
    "## Machine & Agent Discovery",
    `- **LLM Directory & Agent Instructions:** [${ORIGIN}/llms.txt](${ORIGIN}/llms.txt)`,
    `- **Expanded LLM Reference:** [${ORIGIN}/llms-full.txt](${ORIGIN}/llms-full.txt)`,
    `- **Agent Capability Manifest:** [${ORIGIN}/.well-known/agent.json](${ORIGIN}/.well-known/agent.json)`,
    `- **Consultation Capability Discovery:** [${ORIGIN}/api/capabilities/request-in-home-consultation](${ORIGIN}/api/capabilities/request-in-home-consultation)`,
    `- **XML Sitemap:** [${ORIGIN}/sitemap.xml](${ORIGIN}/sitemap.xml)`,
  ].join("\n");

  return { status: 404, body };
}

export interface MarkdownRenderResult {
  status: 200 | 404;
  body: string;
  robots?: string;
}

export function renderMarkdownForPath(rawPathname: string): MarkdownRenderResult {
  const pathname = normalizeNegotiatedPath(rawPathname);

  // 1. Homepage
  if (pathname === "/") {
    const idahoCities = SERVICE_AREAS.filter((a) => a.state === "ID").map((a) => `[${a.name}](${ORIGIN}/areas/${a.slug})`).join(", ");
    const waCities = SERVICE_AREAS.filter((a) => a.state === "WA").map((a) => `[${a.name}](${ORIGIN}/areas/${a.slug})`).join(", ");
    const utCities = SERVICE_AREAS.filter((a) => a.state === "UT").map((a) => `[${a.name}](${ORIGIN}/areas/${a.slug})`).join(", ");

    return {
      status: 200,
      body: frontmatter(
        {
          title: `Premium Custom Window Treatments | ${BUSINESS.name}`,
          description:
            "Independent in-home consultations for custom blinds, shades, shutters, and motorization across North Idaho, Seattle's Eastside, and the Salt Lake area.",
          canonical_url: ORIGIN,
        },
        [
          `# ${BUSINESS.name} — Custom Window Treatments by In-Home Consultation`,
          "",
          `${BUSINESS.name} (${BUSINESS.legalName}), founded by ${BUSINESS.ownerFullName} (${BUSINESS.experience}), provides free in-home window treatment consultations, precision measuring, and professional installation. Headquartered in Post Falls, Idaho (\`publicAccess: false\` — mobile showroom model; we bring physical samples directly to your home).`,
          "",
          "## Markets & Service Model",
          `- **North Idaho (Full Catalog + Luxe Installation + Lifetime Installation Guarantee):** ${idahoCities} (plus surrounding Kootenai County and Greater Spokane). Brands carried: Hunter Douglas, Norman, Alta Window Fashions, Lafayette Interior Fashions, Corradi USA exterior solar shades, and The Window Outfitters (TWO USA).`,
          `- **Seattle's Eastside, WA ([Overview](${ORIGIN}/eastside)):** ${waCities}. In-home consultations by appointment for Hunter Douglas and Alta Window Fashions; certified measuring and installation through Hunter Douglas Installation Services.`,
          `- **Utah Salt Lake & Wasatch Back ([Overview](${ORIGIN}/utah)):** ${utCities}. In-home consultations by appointment for Hunter Douglas and Alta Window Fashions; certified measuring and installation through Hunter Douglas Installation Services.`,
          "",
          "## Product Categories",
          ...PRODUCTS.map(
            (p) => `- **[${p.name}](${ORIGIN}/products/${p.slug}):** ${p.shortDescription}`
          ),
          `- **[Hunter Douglas Collection](${ORIGIN}/products/hunter-douglas):** Silhouette, Pirouette, Vignette, Duette, Designer Roller & Solar Shades, Shutters, and PowerView Gen 3 automation.`,
          `- **[Norman Collection](${ORIGIN}/products/norman):** Normandy hardwood shutters, Woodlore Plus composite shutters, and SmartPrivacy blinds (North Idaho).`,
          `- **[TWO Collection](${ORIGIN}/products/two) & [Weatherwell Elite Aluminum Shutters](${ORIGIN}/products/aluminum-shutters):** Architectural interior and lockable outdoor aluminum shutters and Shadesol patio shades (North Idaho).`,
          "",
          "## Ratings, Credentials & Contact",
          `- **Google Rating:** ${BUSINESS.google.rating.toFixed(1)} ★ across ${BUSINESS.google.reviewCount} verified reviews`,
          `- **Phone / Text:** ${BUSINESS.phone} · **Email:** ${BUSINESS.email}`,
          `- **Headquarters:** ${BUSINESS.address.full} (by in-home appointment; no walk-in showroom)`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  // 2. Core static pages
  if (pathname === "/about") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `About ${BUSINESS.ownerFullName} | 24 Years in Window Treatments`,
          description:
            "Luxe Window Works brings 24 years of experience to custom window treatments and outdoor shading projects across North Idaho, Seattle's Eastside, and the Salt Lake area.",
          canonical_url: `${ORIGIN}/about`,
        },
        [
          `# About ${BUSINESS.name} & Founder ${BUSINESS.ownerFullName}`,
          "",
          `${BUSINESS.ownerFullName} has worked in custom window treatments since ${BUSINESS.industrySinceYear} (${BUSINESS.experience}), including 20 years as an authorized Hunter Douglas dealer and a Norman partner since 2009.`,
          "",
          `${BUSINESS.name} operates without retail showroom overhead so pricing goes into premium custom products and careful installation rather than showroom rent. Every consultation happens in your own rooms and natural light.`,
          "",
          "## Manufacturers Carried",
          ...BUSINESS.brands.map((b) => `- ${b}`),
          "",
          "## Regional Service & Warranties",
          "- **North Idaho:** Consultations, laser measuring, and installation performed directly by Luxe Window Works, backed by our Lifetime Installation Guarantee plus manufacturer product warranties.",
          "- **Seattle's Eastside & Utah's Salt Lake Area:** Consultations by appointment for Hunter Douglas and Alta Window Fashions, with certified measuring (guaranteed for fit) and installation performed through Hunter Douglas Installation Services.",
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/contact") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Contact | Free In-Home Consultation — ${BUSINESS.name}`,
          description: `Contact ${BUSINESS.name} for a free in-home window treatment consultation across North Idaho, Seattle's Eastside, and the Salt Lake area.`,
          canonical_url: `${ORIGIN}/contact`,
        },
        [
          `# Contact ${BUSINESS.name}`,
          "",
          "Every project starts with a free, no-pressure in-home consultation. We bring fabric, louver, and control samples to your home so you can compare options in your actual light.",
          "",
          "## Direct Contact Details",
          `- **Phone / Text:** ${BUSINESS.phone} (\`${BUSINESS.phoneE164}\`)`,
          `- **Email:** ${BUSINESS.email}`,
          `- **Headquarters:** ${BUSINESS.address.full} (mobile consultation service — no walk-in showroom required)`,
          `- **Hours:** Mon–Fri 9:00 AM – 5:00 PM · Sat 10:00 AM – 2:00 PM · Sun Closed`,
          `- **Markets Served:** North Idaho, Seattle's Eastside (WA), and the Salt Lake / Wasatch Back area (UT)`,
          "",
          "## How to Submit an Inquiry",
          `- **Human web form (\`${ORIGIN}/contact\`):** Requires \`name\` plus either \`phone\` or \`email\` (project notes and preferred contact method are optional). Submitting initiates a human response within 24 hours—it does not confirm a calendar appointment.`,
          `- **Self-schedule online:** [${ORIGIN}/book](${ORIGIN}/book)`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/privacy") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Privacy Policy | ${BUSINESS.name}`,
          description: `How ${BUSINESS.name} collects, uses, and protects visitor information on luxewindowworks.com.`,
          canonical_url: `${ORIGIN}/privacy`,
        },
        [
          `# Privacy Policy — ${BUSINESS.name}`,
          "",
          `Effective August 4, 2026. Operated by ${BUSINESS.legalName}, ${BUSINESS.address.full}.`,
          "",
          "## What You Give Us",
          "Our contact and consultation request forms collect your name, phone number and/or email address, optional street address or city, project notes, and preferred contact method. Form submissions are delivered to our inbox via Resend. We never sell, rent, or share customer inquiry data with data brokers or lead-selling networks.",
          "",
          "## Third-Party Services Used on This Site",
          "- **Microsoft Clarity:** Anonymized session heatmaps and scroll behavior (form field inputs are masked; opt out via browser Do Not Track or https://www.clarity.ms/en/opt-out/).",
          "- **Meta Pixel (Facebook):** Advertising attribution on production hosts.",
          "- **Vercel Analytics:** Cookie-free aggregate page view and performance metrics.",
          "- **Calendly:** Powers optional appointment self-scheduling on `/book`.",
          "",
          "## Your Choices & Data Deletion",
          `You may request access to, correction of, or deletion of any personal information we hold at any time by emailing ${BUSINESS.email} or calling ${BUSINESS.phone}.`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/book") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Book a Free Consultation | ${BUSINESS.name}`,
          description:
            "Schedule your free in-home window treatment consultation with Luxe Window Works across North Idaho, Seattle's Eastside, and the Salt Lake area.",
          canonical_url: `${ORIGIN}/book`,
        },
        [
          `# Book Your Free In-Home Consultation`,
          "",
          `Schedule a free, no-obligation in-home consultation with ${BUSINESS.name} (${BUSINESS.experience}). Compare real fabric, shutter, and shade samples in your own rooms and light.`,
          "",
          "## Ways to Get Started",
          `- **Self-schedule on our live calendar:** Visit [${ORIGIN}/book#schedule](${ORIGIN}/book#schedule) in a browser to pick a time via Calendly.`,
          `- **Request a callback or email reply:** Submit the callback form on [${ORIGIN}/book#callback](${ORIGIN}/book#callback) (requires \`firstName\` plus \`phone\` or \`email\`; \`city\` and \`message\` optional). Submitting the callback form requests human follow-up within 24 hours; an appointment is confirmed once we agree on a time.`,
          `- **Call or text directly:** ${BUSINESS.phone} · Email: ${BUSINESS.email}`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/free-consultation") {
    return {
      status: 200,
      robots: "noindex, follow",
      body: frontmatter(
        {
          title: `Request a Free Consultation | ${BUSINESS.name}`,
          description:
            "Request a callback or text from Luxe Window Works for custom blinds, shades, shutters, and motorization.",
          canonical_url: `${ORIGIN}/free-consultation`,
          robots: "noindex, follow",
        },
        [
          `# Request a Free Window Treatment Consultation`,
          "",
          `${BUSINESS.name} brings samples to your home across North Idaho, Seattle's Eastside, and the Salt Lake area. Submit your name and phone number or email address to request follow-up within 24 hours, or visit [${ORIGIN}/book](${ORIGIN}/book) for canonical booking details.`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/leave-a-review") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Leave a Review — ${BUSINESS.name}`,
          description: `Share your experience with ${BUSINESS.name} on Google or contact ${BUSINESS.ownerFullName} directly with feedback.`,
          canonical_url: `${ORIGIN}/leave-a-review`,
        },
        [
          `# Help the Next Homeowner Decide — Leave a Review`,
          "",
          `If ${BUSINESS.name} did right by you, a quick Google review helps homeowners in North Idaho, Seattle's Eastside, and the Salt Lake area know who to trust.`,
          "",
          `- **Leave a Google Review:** [${BUSINESS.google.mapsUrl}](${BUSINESS.google.mapsUrl})`,
          `- **Direct feedback to ${BUSINESS.ownerFullName}:** ${BUSINESS.email} or ${BUSINESS.phone}`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/gallery") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Our Work | Custom Window Treatment Projects — ${BUSINESS.name}`,
          description:
            "Explore completed custom blinds, cellular shades, solar shades, Roman shades, plantation shutters, and motorized outdoor screen installations.",
          canonical_url: `${ORIGIN}/gallery`,
        },
        [
          `# Our Work — Completed Custom Window Treatment Projects`,
          "",
          `A curated portfolio of real residential and commercial window treatment installations from 24 years in the industry: flat-panel Roman shades in timber great rooms, top-down/bottom-up cellular shades, glare-controlling solar screens, plantation shutters beneath architectural transoms, and motorized Corradi USA / Shadesol outdoor patio screens.`,
          "",
          "## Featured Video Demonstrations",
          ...LUXE_VIDEOS.map(
            (v) => `- **[${v.title}](${videoUrl(v)})** (${v.durationLabel}): ${v.description}`
          ),
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/glossary") {
    const sorted = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Window Treatment Glossary | ${BUSINESS.name}`,
          description:
            "Plain-English definitions of window treatment industry terms — cellular shades, TDBU, R-value, SmartPrivacy, plantation shutters, and more.",
          canonical_url: `${ORIGIN}/glossary`,
        },
        [
          `# Window Treatment Glossary`,
          "",
          `Plain-English definitions of custom window covering terms from ${BUSINESS.experience.toLowerCase()}.`,
          "",
          ...sorted.flatMap((t) => [
            `## ${t.term}${t.alternateTerms?.length ? ` (${t.alternateTerms.join(", ")})` : ""}`,
            "",
            t.definition,
            ...(t.relatedUrl ? ["", `Related: [${ORIGIN}${t.relatedUrl}](${ORIGIN}${t.relatedUrl})`] : []),
            "",
          ]),
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  // 3. Products hub & brand/specialty product pages
  if (pathname === "/products") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Window Treatments & Window Coverings | ${BUSINESS.name}`,
          description:
            "Every custom window covering we measure and install across North Idaho, Seattle's Eastside, and the Salt Lake area.",
          canonical_url: `${ORIGIN}/products`,
        },
        [
          `# Custom Window Treatments & Window Coverings`,
          "",
          `Explore every window treatment category offered by ${BUSINESS.name}. All products are custom-measured to your openings; pricing is quoted during a free in-home consultation.`,
          "",
          "## Core Categories",
          ...PRODUCTS.map(
            (p) => `- **[${p.name}](${ORIGIN}/products/${p.slug}):** ${p.shortDescription}`
          ),
          "",
          "## Brand & Specialty Collections",
          `- **[Hunter Douglas Collection](${ORIGIN}/products/hunter-douglas):** Available in North Idaho, Seattle's Eastside, and Utah.`,
          `- **[Norman Shutters, Shades & Blinds](${ORIGIN}/products/norman):** Available in North Idaho.`,
          `- **[The TWO Collection](${ORIGIN}/products/two):** Six interior/exterior shutter and shade families (North Idaho).`,
          `- **[Weatherwell Elite Aluminum Shutters](${ORIGIN}/products/aluminum-shutters):** Architectural interior and lockable patio aluminum shutters (North Idaho).`,
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/products/hunter-douglas") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Hunter Douglas Collections | ${BUSINESS.name}`,
          description:
            "Explore Hunter Douglas shades, blinds, shutters, drapery, and PowerView automation with a 20-year authorized dealer.",
          canonical_url: `${ORIGIN}/products/hunter-douglas`,
        },
        [
          `# Hunter Douglas Window Treatments at ${BUSINESS.name}`,
          "",
          `Explore Hunter Douglas shades, blinds, shutters, custom drapery, and PowerView® automation during a free in-home consultation in North Idaho, on [Seattle's Eastside](${ORIGIN}/eastside), and in the [Salt Lake area](${ORIGIN}/utah).`,
          "",
          "## Featured Collections",
          ...HD_COLLECTIONS.map(
            (c) => `- **${c.name} (${c.category}):** ${c.description}`
          ),
          "",
          "## Full Category Lineup",
          ...HD_CATEGORIES.map(
            (c) => `- **${c.title} (${c.collections}):** ${c.description}`
          ),
          "",
          "## Frequently Asked Questions",
          ...HD_FAQS.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/products/norman") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Norman Shutters, Shades & Blinds | ${BUSINESS.name}`,
          description:
            "Explore Norman Normandy hardwood shutters, Woodlore Plus composite shutters, and SmartPrivacy blinds in North Idaho.",
          canonical_url: `${ORIGIN}/products/norman`,
        },
        [
          `# Norman Shutters, Shades & Blinds (North Idaho)`,
          "",
          `${BUSINESS.name} has been a Norman partner since 2009, specifying, laser-measuring, and installing Norman shutters, shades, and SmartPrivacy blinds across North Idaho (Coeur d'Alene, Post Falls, Hayden, Rathdrum, and Sandpoint).`,
          "",
          "## Norman Product Lines",
          ...NORMAN_CATEGORIES.map(
            (c) => `- **${c.title} (${c.collections}):** ${c.description}`
          ),
          "",
          "## Frequently Asked Questions",
          ...NORMAN_FAQS.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/products/two") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `TWO Shutters & Shades | ${BUSINESS.name}`,
          description:
            "Explore the six TWO USA product families — Highprofile shutters, Colourvue roller shades, Weatherwell Elite aluminum shutters, Shadesol outdoor shades, and Whispertech automation — in North Idaho.",
          canonical_url: `${ORIGIN}/products/two`,
        },
        [
          `# The TWO Collection at ${BUSINESS.name} (North Idaho)`,
          "",
          `Personal guidance, custom measurements, and professional installation of all six The Window Outfitters (TWO USA) product families across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint.`,
          "",
          "## Six Product Families",
          ...TWO_RANGES.map((r) => {
            const progs =
              "programs" in r
                ? " " + r.programs.map((p) => `${p.name}: ${p.text}`).join(" ")
                : "";
            return `- **${r.name} (${r.category}):** ${r.text}${progs}`;
          }),
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/products/aluminum-shutters") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Weatherwell Elite Aluminum Shutters | ${BUSINESS.name}`,
          description:
            "Custom TWO Weatherwell Elite architectural aluminum shutters for covered patios, decks, and interiors in North Idaho.",
          canonical_url: `${ORIGIN}/products/aluminum-shutters`,
        },
        [
          `# TWO Weatherwell Elite Architectural Aluminum Shutters`,
          "",
          `Custom powder-coated aluminum shutters for covered patios, decks, and distinctive interiors across North Idaho (Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint). Available in hinged, sliding, sliding bi-fold, fixed, and Bahama configurations with optional key-lock and shoot-bolt hardware.`,
          "",
          "## Key Facts & Scope",
          "- Adjustable louvers for privacy, shade, and airflow without losing architectural character.",
          "- Optional locking hardware can add a layer of security at suitable openings for seasonal homeowners (not a guarantee against forced entry, and not an airtight insulated window enclosure).",
          "- Custom measured and professionally installed by Luxe Window Works in North Idaho, backed by our Lifetime Installation Guarantee.",
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname.startsWith("/products/")) {
    const slug = pathname.slice("/products/".length);
    const product = productPages[slug];
    if (product) {
      return {
        status: 200,
        body: frontmatter(
          {
            title: product.metaTitle,
            description: product.metaDescription,
            canonical_url: `${ORIGIN}/products/${slug}`,
          },
          [
            `# ${product.headline}`,
            "",
            product.subheadline,
            "",
            "## The Challenge",
            product.problem,
            "",
            "## Our Solution",
            product.solution,
            "",
            "## 24-Year Installer Insight",
            product.expertInsight,
            "",
            "## Key Features",
            ...product.features.map((f) => `- ${f}`),
            "",
            "## Ideal For",
            ...product.idealFor.map((i) => `- ${i}`),
            "",
            "## Regional Context",
            product.localContext,
            "",
            ...(product.buyingGuide
              ? [
                  `## ${product.buyingGuide.heading}`,
                  ...product.buyingGuide.paragraphs.flatMap((p) => [p, ""]),
                ]
              : []),
            "## Frequently Asked Questions",
            ...product.faqs.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
            nextStepFooter(),
          ].join("\n")
        ),
      };
    }
  }

  // 4. Service areas hub, regional hubs (/eastside, /utah), /areas/[slug], and /hunter-douglas-*
  if (pathname === "/areas") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Areas We Serve | ${BUSINESS.name}`,
          description:
            "Explore the 19 communities Luxe Window Works serves across North Idaho, Seattle's Eastside, and Utah's Salt Lake & Wasatch Back region.",
          canonical_url: `${ORIGIN}/areas`,
        },
        [
          `# Areas We Serve — ${BUSINESS.name}`,
          "",
          "## North Idaho (Full Multi-Brand Catalog + Luxe Installation)",
          ...SERVICE_AREAS.filter((a) => a.state === "ID").map(
            (a) => `- **[${a.name}, ID](${ORIGIN}/areas/${a.slug}):** ${a.description}`
          ),
          "",
          `## Seattle Eastside, WA ([Regional Overview](${ORIGIN}/eastside) — Hunter Douglas & Alta via HDIS)`,
          ...SERVICE_AREAS.filter((a) => a.state === "WA").map(
            (a) => `- **[${a.name}, WA](${ORIGIN}/areas/${a.slug}):** ${a.description}`
          ),
          "",
          `## Utah: Salt Lake & Wasatch Back ([Regional Overview](${ORIGIN}/utah) — Hunter Douglas & Alta via HDIS)`,
          ...SERVICE_AREAS.filter((a) => a.state === "UT").map(
            (a) => `- **[${a.name}, UT](${ORIGIN}/areas/${a.slug}):** ${a.description}`
          ),
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/eastside") {
    const waAreas = SERVICE_AREAS.filter((a) => a.state === "WA");
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Hunter Douglas Dealer for Seattle's Eastside | ${BUSINESS.name}`,
          description:
            "Hunter Douglas and Alta Window Fashions in-home consultations across Bellevue, Kirkland, Sammamish, Issaquah, Renton, and Maple Valley.",
          canonical_url: `${ORIGIN}/eastside`,
        },
        [
          `# Hunter Douglas & Alta Window Treatments for Seattle's Eastside`,
          "",
          `${BUSINESS.name} serves Seattle's Eastside by appointment with free in-home consultations from a 20-year authorized Hunter Douglas dealer. Certified measuring (guaranteed for fit) and installation are performed locally through Hunter Douglas Installation Services for both Hunter Douglas and Alta Window Fashions.`,
          "",
          "## Eastside Communities Served",
          ...waAreas.map(
            (a) =>
              `- **[${a.name}, WA](${ORIGIN}/hunter-douglas-${a.slug})** ([Area Guide](${ORIGIN}/areas/${a.slug})): ${a.description}`
          ),
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname === "/utah") {
    const utAreas = SERVICE_AREAS.filter((a) => a.state === "UT");
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Hunter Douglas & Alta Dealer for the Salt Lake Area | ${BUSINESS.name}`,
          description:
            "Hunter Douglas and Alta Window Fashions in-home consultations across Salt Lake City, Millcreek, Holladay, Draper, South Jordan, Park City, Heber City, and Midway.",
          canonical_url: `${ORIGIN}/utah`,
        },
        [
          `# Hunter Douglas & Alta Window Treatments for the Salt Lake Area`,
          "",
          `${BUSINESS.name} serves the Salt Lake Valley and Wasatch Back by appointment with free in-home consultations from a 20-year authorized Hunter Douglas dealer. Certified measuring (guaranteed for fit) and installation are performed locally through Hunter Douglas Installation Services for both Hunter Douglas and Alta Window Fashions.`,
          "",
          "## Utah Communities Served",
          ...utAreas.map(
            (a) =>
              `- **[${a.name}, UT](${ORIGIN}/hunter-douglas-${a.slug})** ([Area Guide](${ORIGIN}/areas/${a.slug})): ${a.description}`
          ),
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname.startsWith("/areas/")) {
    const slug = pathname.slice("/areas/".length);
    const area = areaPages[slug];
    if (area) {
      const stateName = area.state ?? "Idaho";
      const isHdis = stateName === "Washington" || stateName === "Utah";
      const availProducts = isHdis
        ? PRODUCTS.filter((p) => p.slug !== "exterior-solar-shades")
        : PRODUCTS;
      return {
        status: 200,
        body: frontmatter(
          {
            title: area.metaTitle,
            description: area.metaDescription,
            canonical_url: `${ORIGIN}/areas/${slug}`,
          },
          [
            `# ${area.headline}`,
            "",
            area.subheadline,
            "",
            `## Window Treatments in ${area.name}, ${stateName}`,
            area.description,
            "",
            "## Neighborhoods Served",
            area.neighborhoods.join(", "),
            "",
            "## Local Housing & Climate Considerations",
            area.housingTypes,
            "",
            area.climateConsiderations,
            ...(area.markInsight
              ? ["", "## Local Installer Insight", `> "${area.markInsight}"`]
              : []),
            "",
            `## Products Available in ${area.name}`,
            ...availProducts.map(
              (p) => `- [${p.name}](${ORIGIN}/products/${p.slug}): ${p.tagline}`
            ),
            ...(area.faqs?.length
              ? [
                  "",
                  "## Frequently Asked Questions",
                  ...area.faqs.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
                ]
              : []),
            "",
            nextStepFooter(),
          ].join("\n")
        ),
      };
    }
  }

  if (pathname.startsWith("/hunter-douglas-")) {
    const citySlug = pathname.slice("/hunter-douglas-".length);
    const areaMeta = SERVICE_AREAS.find((a) => a.slug === citySlug);
    const areaDetail = areaPages[citySlug];
    if (areaMeta && areaDetail) {
      const isIdaho = areaMeta.state === "ID";
      const regionOverview =
        areaMeta.state === "WA"
          ? `[Seattle Eastside Overview](${ORIGIN}/eastside)`
          : areaMeta.state === "UT"
            ? `[Utah Overview](${ORIGIN}/utah)`
            : `[North Idaho Service Areas](${ORIGIN}/areas)`;
      return {
        status: 200,
        body: frontmatter(
          {
            title: `Hunter Douglas Dealer in ${areaMeta.name}, ${areaMeta.state} | ${BUSINESS.name}`,
            description: isIdaho
              ? `Hunter Douglas in-home consultations, professional measuring, and installation in ${areaMeta.name}, ID with Luxe Window Works.`
              : `Hunter Douglas and Alta Window Fashions in-home consultations in ${areaMeta.name}, ${areaMeta.state} with Luxe Window Works; certified measuring and installation via Hunter Douglas Installation Services.`,
            canonical_url: `${ORIGIN}/hunter-douglas-${citySlug}`,
          },
          [
            `# Hunter Douglas Window Treatments in ${areaMeta.name}, ${areaMeta.state}`,
            "",
            isIdaho
              ? `Compare Hunter Douglas blinds, shades, shutters, and PowerView® automation in your own ${areaMeta.name} home. ${BUSINESS.name} brings samples to you and handles laser measuring and installation directly, backed by 24 years of experience and our Lifetime Installation Guarantee.`
              : `Compare Hunter Douglas and Alta Window Fashions blinds, shades, shutters, and PowerView® automation in your own ${areaMeta.name} home by appointment with a 20-year Hunter Douglas dealer. Certified measuring (guaranteed for fit) and installation are performed locally through Hunter Douglas Installation Services.`,
            "",
            `## Local Window Conditions in ${areaMeta.name}`,
            areaDetail.climateConsiderations,
            "",
            "## Popular Starting Collections",
            `- **Silhouette® Sheer Shades:** Soft fabric vanes between sheer layers to diffuse glare while keeping ${areaMeta.name} views.`,
            `- **Vignette® Modern Roman Shades:** Sculpted fabric folds with optional Duolite room-darkening backing.`,
            `- **Duette® Honeycomb Cellular Shades:** Insulating cellular construction for year-round thermal comfort and privacy.`,
            `- **PowerView® Automation:** Schedules, scenes, app, and smart-home control for tall or hard-to-reach glass.`,
            "",
            `Related: [${areaMeta.name} Area Guide](${ORIGIN}/areas/${citySlug}) · ${regionOverview} · [Full Hunter Douglas Lineup](${ORIGIN}/products/hunter-douglas)`,
            "",
            nextStepFooter(),
          ].join("\n")
        ),
      };
    }
  }

  // 5. Video watch pages
  if (pathname.startsWith("/videos/")) {
    const slug = pathname.slice("/videos/".length);
    const video = LUXE_VIDEOS.find((v) => v.slug === slug);
    if (video) {
      return {
        status: 200,
        body: frontmatter(
          {
            title: `${video.shortTitle} Video | ${BUSINESS.name}`,
            description: video.description,
            canonical_url: videoUrl(video),
            published: video.uploadDate,
          },
          [
            `# ${video.title}`,
            "",
            `Published by ${BUSINESS.name} · Duration: ${video.durationLabel} · Watch on YouTube: https://www.youtube.com/watch?v=${video.youtubeId}`,
            "",
            video.description,
            "",
            "## What You're Seeing",
            ...video.paragraphs.flatMap((p) => [p, ""]),
            "## Video Details",
            ...video.details.map((d) => `- **${d.label}:** ${d.value}`),
            "",
            "## Related Pages",
            ...video.relatedLinks.map(
              (l) => `- [${l.label}](${ORIGIN}${l.href})`
            ),
            "",
            nextStepFooter(),
          ].join("\n")
        ),
      };
    }
  }

  // 6. Blog hub & 55 published articles
  if (pathname === "/blog") {
    return {
      status: 200,
      body: frontmatter(
        {
          title: `Blog | Window Treatment Tips & Guides — ${BUSINESS.name}`,
          description: `Expert window treatment buying guides, product comparisons, and installation insights from ${BUSINESS.ownerFullName} at ${BUSINESS.name}.`,
          canonical_url: `${ORIGIN}/blog`,
        },
        [
          `# ${BUSINESS.name} Blog — Window Treatment Insights & Buying Guides`,
          "",
          `Practical buying guides, product comparisons, and installation insights from ${BUSINESS.experience.toLowerCase()} by ${BUSINESS.ownerFullName}.`,
          "",
          "## All Published Articles",
          ...BLOG_ENTRIES.map(
            (post) =>
              `- **[${post.title}](${ORIGIN}/blog/${post.slug})** (${post.date.slice(0, 10)}): ${post.description}`
          ),
          "",
          nextStepFooter(),
        ].join("\n")
      ),
    };
  }

  if (pathname.startsWith("/blog/")) {
    const slug = pathname.slice("/blog/".length);
    const post = BLOG_BY_SLUG.get(slug);
    if (post) {
      return {
        status: 200,
        body: frontmatter(
          {
            title: post.title,
            description: post.description,
            canonical_url: `${ORIGIN}/blog/${post.slug}`,
            published: post.date,
            updated: post.dateModified,
            author: post.author,
          },
          [
            `# ${post.title}`,
            "",
            `By [${post.author}](${ORIGIN}/about) · Category: ${post.category} · Published: ${post.date.slice(0, 10)}`,
            "",
            post.markdownBody,
            ...(post.faqs.length > 0
              ? [
                  "",
                  "## Common Questions",
                  "",
                  ...post.faqs.flatMap((f) => [
                    `### ${f.question}`,
                    "",
                    f.answer,
                    "",
                  ]),
                ]
              : []),
            "",
            nextStepFooter(),
          ].join("\n")
        ),
      };
    }
  }

  return renderNotFoundMarkdown(pathname);
}

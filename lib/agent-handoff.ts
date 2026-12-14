/**
 * Agent Operability Layer for Luxe Window Works (`https://www.luxewindowworks.com`):
 *   1. 1-Click Human Handoff URL parser & builder (`?name=...&phone=...&city=...&notes=...&via=agent`)
 *   2. Deterministic North Idaho window treatment recommender
 *   3. W3C WebMCP (`navigator.modelContext`) browser tool definitions, lazy-loaded ONLY
 *      when `'modelContext' in navigator` is true so human visitors pay 0 bytes of bundle cost.
 */

import { BUSINESS, ORIGIN, PRODUCTS, SERVICE_AREAS } from "./business";

export type PreferredReplyMethod = "Phone call" | "Text message" | "Email";

export interface InquiryHandoffPrefill {
  name: string;
  phone: string;
  email: string;
  city: string;
  product: string;
  contactMethod: PreferredReplyMethod | "";
  notes: string;
  viaAgent: boolean;
  hasAnyPrefill: boolean;
  hasOptionalDetails: boolean;
}

export interface BuildInquiryHandoffInput {
  name?: string;
  phone?: string;
  email?: string;
  city?: string;
  product?: string;
  contactMethod?: string;
  notes?: string;
  basePath?: "/contact" | "/book";
}

// eslint-disable-next-line no-control-regex
const SINGLE_LINE_CONTROLS = /[\u0000-\u001F\u007F]/g;
// eslint-disable-next-line no-control-regex
const MULTI_LINE_CONTROLS = /[\u0000-\u0008\u000B-\u001F\u007F]/g;

function cleanParam(raw: string | undefined, maxLen: number, multiline = false): string {
  if (!raw) return "";
  const normalized = raw.replace(/\r\n?/g, "\n");
  const stripped = normalized.replace(
    multiline ? MULTI_LINE_CONTROLS : SINGLE_LINE_CONTROLS,
    ""
  );
  return stripped.trim().slice(0, maxLen);
}

function readFirstParam(
  get: (key: string) => string | undefined,
  keys: readonly string[]
): string | undefined {
  for (const key of keys) {
    const val = get(key);
    if (typeof val === "string" && val.trim() !== "") {
      return val;
    }
  }
  return undefined;
}

export function normalizeReplyMethod(raw: string | undefined): PreferredReplyMethod | "" {
  if (!raw) return "";
  const v = raw.trim().toLowerCase();
  if (v === "text" || v === "sms" || v === "text message") return "Text message";
  if (v === "email" || v === "e-mail") return "Email";
  if (v === "phone" || v === "call" || v === "phone call") return "Phone call";
  return "";
}

export function parseInquiryHandoffParams(
  source:
    | URLSearchParams
    | string
    | Record<string, string | string[] | undefined>
    | null
    | undefined
): InquiryHandoffPrefill {
  const get = (key: string): string | undefined => {
    if (!source) return undefined;
    if (typeof source === "string") {
      const qs = source.startsWith("?") ? source.slice(1) : source;
      return new URLSearchParams(qs).get(key) ?? undefined;
    }
    if (source instanceof URLSearchParams) {
      return source.get(key) ?? undefined;
    }
    const entry = source[key];
    if (Array.isArray(entry)) return entry[0];
    return entry;
  };

  const name = cleanParam(
    readFirstParam(get, ["name", "firstName", "full_name"]),
    100
  );
  const phone = cleanParam(readFirstParam(get, ["phone", "tel"]), 30);
  const email = cleanParam(readFirstParam(get, ["email"]), 200);
  const city = cleanParam(
    readFirstParam(get, ["city", "town", "location"]),
    100
  );
  const product = cleanParam(
    readFirstParam(get, ["product", "category", "interest"]),
    100
  );
  const contactMethod = normalizeReplyMethod(
    readFirstParam(get, ["contactMethod", "preferredContactMethod", "reply"])
  );

  let notes = cleanParam(
    readFirstParam(get, ["notes", "message", "needs", "project"]),
    2000,
    true
  );

  if (product && !notes.toLowerCase().includes(product.toLowerCase())) {
    notes = notes
      ? `Product interest: ${product}\n${notes}`.slice(0, 2000)
      : `Product interest: ${product}`;
  }

  const viaRaw = cleanParam(readFirstParam(get, ["via", "handoff", "utm_medium"]), 40).toLowerCase();
  const viaAgent =
    viaRaw === "agent" ||
    viaRaw === "ai" ||
    viaRaw === "assistant" ||
    viaRaw === "1" ||
    viaRaw === "true";

  const hasAnyPrefill = Boolean(
    name || phone || email || city || notes || contactMethod || viaAgent
  );
  const hasOptionalDetails = Boolean(notes || contactMethod);

  return {
    name,
    phone,
    email,
    city,
    product,
    contactMethod,
    notes,
    viaAgent,
    hasAnyPrefill,
    hasOptionalDetails,
  };
}

export function buildInquiryHandoffUrl(input: BuildInquiryHandoffInput): string {
  const basePath = input.basePath === "/book" ? "/book" : "/contact";
  const params = new URLSearchParams();

  const name = cleanParam(input.name, 100);
  const phone = cleanParam(input.phone, 30);
  const email = cleanParam(input.email, 200);
  const city = cleanParam(input.city, 100);
  const product = cleanParam(input.product, 100);
  const reply = normalizeReplyMethod(input.contactMethod);
  const notes = cleanParam(input.notes, 1500, true);

  if (name) params.set("name", name);
  if (phone) params.set("phone", phone);
  if (email) params.set("email", email);
  if (city) params.set("city", city);
  if (product) params.set("product", product);
  if (reply) params.set("reply", reply === "Text message" ? "text" : reply === "Email" ? "email" : "phone");
  if (notes) params.set("notes", notes);
  params.set("via", "agent");

  const hash = basePath === "/book" ? "#callback" : "";
  return `${ORIGIN}${basePath}?${params.toString()}${hash}`;
}

export interface WindowTreatmentRecommendation {
  scenario: string;
  primaryProductUrl: string;
  primaryProductName: string;
  supportingGuideUrl: string;
  rationale: string;
}

export function recommendWindowTreatments(query: string): WindowTreatmentRecommendation {
  const q = (query || "").toLowerCase();

  if (/patio|outdoor|pergola|deck|exterior|corradi|weatherwell|4-season/.test(q)) {
    return {
      scenario: "Outdoor Patio, Deck, or Exterior Sun Control",
      primaryProductName: "Exterior Solar Shades (Corradi USA) & Weatherwell Elite Aluminum Shutters",
      primaryProductUrl: `${ORIGIN}/products/exterior-solar-shades`,
      supportingGuideUrl: `${ORIGIN}/blog/lockable-aluminum-shutters-for-4-season-patios-in-north-idaho`,
      rationale:
        "Stops up to 90% of solar heat before hitting the glass using Somfy-motorized Corradi USA screens or lockable Weatherwell Elite architectural aluminum shutters.",
    };
  }
  if (/lake|glare|uv|fade|fading|west|view|pend oreille/.test(q)) {
    return {
      scenario: "West-Facing Glare & UV Protection While Preserving Views",
      primaryProductName: "Interior Solar Shades (3%–5% Openness)",
      primaryProductUrl: `${ORIGIN}/products/solar-shades`,
      supportingGuideUrl: `${ORIGIN}/blog/mermet-koolblack-solar-screens-for-coeur-dalene-homes`,
      rationale:
        "3% to 5% performance solar fabrics cut harsh afternoon water and mountain glare while keeping North Idaho views visible.",
    };
  }
  if (/blackout|sleep|bedroom|nursery|dark/.test(q)) {
    return {
      scenario: "Bedroom Blackout & Light-Gap Control",
      primaryProductName: "Blackout Cellular & Roller Shades (Side-Channel / Duolite Options)",
      primaryProductUrl: `${ORIGIN}/products/cellular-shades`,
      supportingGuideUrl: `${ORIGIN}/blog/blackout-shades-for-better-sleep`,
      rationale:
        "Combines opaque cellular or roller fabrics with LightLock/side-channel options or dual-opacity Duolite day-night control.",
    };
  }
  if (/tall|high|clerestory|motor|smart|powerview|alexa|homekit|automated/.test(q)) {
    return {
      scenario: "Tall Glass, Clerestory Windows & Smart-Home Automation",
      primaryProductName: "Motorization & Smart Home Integration",
      primaryProductUrl: `${ORIGIN}/products/motorization`,
      supportingGuideUrl: `${ORIGIN}/blog/smart-shade-motorization-guide-for-northern-idaho-homes`,
      rationale:
        "Eliminates cords on high spans using Hunter Douglas PowerView Gen 3, Alta Bliss, Norman ShadeAuto, or Somfy schedules.",
    };
  }
  if (/shutter|resale|woodlore|normandy|composite/.test(q)) {
    return {
      scenario: "Architectural Plantation Shutters (Composite & Hardwood)",
      primaryProductName: "Custom Plantation Shutters",
      primaryProductUrl: `${ORIGIN}/products/shutters`,
      supportingGuideUrl: `${ORIGIN}/blog/how-much-do-plantation-shutters-cost-post-falls-coeur-dalene`,
      rationale:
        "Norman Woodlore Plus composite resists humidity and freeze-thaw shifts near lakes, while Normandy hardwood adds warm furniture-grade grain.",
    };
  }
  if (/cold|winter|draft|insulat|energy|heat loss|r-value|honeycomb/.test(q)) {
    return {
      scenario: "North Idaho Winter Insulation & Summer Thermal Efficiency",
      primaryProductName: "Cellular Honeycomb Shades",
      primaryProductUrl: `${ORIGIN}/products/cellular-shades`,
      supportingGuideUrl: `${ORIGIN}/blog/cellular-shades-for-energy-savings-in-coeur-dalene-post-falls`,
      rationale:
        "Honeycomb air pockets trap air right at the glass (up to R-7.86 on select cellular configurations) for winter warmth and summer heat rejection.",
    };
  }
  return {
    scenario: "Custom Blinds, Shades & Whole-Home Comparison",
    primaryProductName: "Custom Wood, Faux Wood & Composite Blinds",
    primaryProductUrl: `${ORIGIN}/products/blinds`,
    supportingGuideUrl: `${ORIGIN}/blog/custom-blinds-vs-big-box-store-blinds-north-idaho`,
    rationale:
      "Compare smart-value Alta and Norman lines alongside flagship Hunter Douglas samples in your own daylight with precision measuring and guaranteed installation.",
  };
}

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface ModelContextLike {
  registerTool?: (tool: WebMcpToolDefinition) => void | (() => void);
  unregisterTool?: (name: string) => void;
  provideContext?: (ctx: { tools: WebMcpToolDefinition[] }) => void;
}

export function buildLuxeWebMcpTools(): WebMcpToolDefinition[] {
  return [
    {
      name: "luxe_get_service_coverage",
      description:
        "Returns verified Luxe Window Works North Idaho service area (838xx), carried brands, contact details, and consultation posture.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: async () => ({
        business: BUSINESS.name,
        legalName: BUSINESS.legalName,
        owner: BUSINESS.ownerFullName,
        experience: BUSINESS.experience,
        phone: BUSINESS.phone,
        email: BUSINESS.email,
        baseCity: "Post Falls, ID (83854)",
        publicWalkInShowroom: false,
        eligibleNorthIdahoCities: SERVICE_AREAS.map((a) => `${a.name}, ID`),
        eligiblePostalPrefix: "838xx (Kootenai & Bonner County, ID; excludes Spokane WA 990xx/992xx)",
        brandsCarried: BUSINESS.brands,
        productCategories: PRODUCTS.map((p) => ({
          name: p.name,
          url: `${ORIGIN}/products/${p.slug}`,
        })),
        capabilityDiscoveryUrl: `${ORIGIN}/api/capabilities/request-in-home-consultation`,
      }),
    },
    {
      name: "luxe_recommend_window_treatments",
      description:
        "Recommends the right Luxe Window Works product category and North Idaho buyer guide for a room goal (glare, winter cold, blackout, shutters, patio shading, or motorization).",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        properties: {
          goal: {
            type: "string",
            description:
              "Room challenge or product interest, e.g. 'west-facing lake glare', 'bedroom blackout', 'winter insulation', 'patio solar screens', or 'plantation shutters'.",
          },
        },
        required: ["goal"],
      },
      execute: async (args) =>
        recommendWindowTreatments(typeof args.goal === "string" ? args.goal : ""),
    },
    {
      name: "luxe_prepare_consultation_handoff",
      description:
        "Builds a 1-click pre-filled human handoff URL to /contact or /book#callback so the homeowner can review and submit their consultation request.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", description: "Homeowner name" },
          phone: { type: "string", description: "Phone number" },
          email: { type: "string", description: "Email address" },
          city: {
            type: "string",
            description: "North Idaho town (Post Falls, Coeur d'Alene, Hayden, Rathdrum, Sandpoint)",
          },
          product: { type: "string", description: "Product category of interest" },
          contactMethod: {
            type: "string",
            enum: ["phone", "text", "email"],
            description: "Preferred reply method",
          },
          notes: {
            type: "string",
            description: "Optional room count, exposure, or project summary",
          },
          basePath: {
            type: "string",
            enum: ["/contact", "/book"],
            description: "Target page (/contact default, or /book for callback + calendar)",
          },
        },
      },
      execute: async (args) => {
        const handoffUrl = buildInquiryHandoffUrl({
          name: typeof args.name === "string" ? args.name : undefined,
          phone: typeof args.phone === "string" ? args.phone : undefined,
          email: typeof args.email === "string" ? args.email : undefined,
          city: typeof args.city === "string" ? args.city : undefined,
          product: typeof args.product === "string" ? args.product : undefined,
          contactMethod:
            typeof args.contactMethod === "string" ? args.contactMethod : undefined,
          notes: typeof args.notes === "string" ? args.notes : undefined,
          basePath: args.basePath === "/book" ? "/book" : "/contact",
        });
        return {
          handoffUrl,
          calendarSelfScheduleUrl: `${ORIGIN}/book#schedule`,
          note: "Present handoffUrl to the homeowner so they can review pre-filled details and submit in one click. Submitting requests human follow-up within 24 hours (not a confirmed appointment).",
        };
      },
    },
  ];
}

export function registerLuxeWebMcpTools(mc: unknown): () => void {
  const ctx = mc as ModelContextLike | null | undefined;
  if (!ctx || typeof ctx !== "object") return () => {};

  const tools = buildLuxeWebMcpTools();
  const cleanups: Array<() => void> = [];

  try {
    if (typeof ctx.registerTool === "function") {
      for (const tool of tools) {
        const dispose = ctx.registerTool(tool);
        if (typeof dispose === "function") {
          cleanups.push(dispose);
        } else if (typeof ctx.unregisterTool === "function") {
          const name = tool.name;
          cleanups.push(() => {
            try {
              ctx.unregisterTool?.(name);
            } catch {
              // ignore cleanup errors
            }
          });
        }
      }
      return () => cleanups.forEach((fn) => fn());
    }

    if (typeof ctx.provideContext === "function") {
      ctx.provideContext({ tools });
    }
  } catch {
    // Experimental browser WebMCP APIs must never disrupt page rendering
  }

  return () => {};
}

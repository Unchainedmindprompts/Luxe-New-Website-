# Luxe Window Works — Website Architecture & Operations Handoff

This document explains how `https://www.luxewindowworks.com` is structured, where canonical business data lives, how the protected AI-agent and homeowner consultation endpoints operate, and how to safely update products, service areas, or blog articles.

---

## 1. Ownership & Infrastructure

- **Business & Legal Entity:** Luxe Window Works LLC (`Luxe Window Works`), owned by Mark Abplanalp
- **Production Domain:** `https://www.luxewindowworks.com` (apex `luxewindowworks.com` redirects `308` to `www.luxewindowworks.com` in `proxy.ts`)
- **Framework & Runtime:** Next.js 16 (App Router, TypeScript, Tailwind CSS) deployed on Vercel
- **GitHub Repository:** `https://github.com/Unchainedmindprompts/Luxe-New-Website-.git` (`main` branch auto-deploys to Vercel Production)
- **Email Delivery:** Resend (`resend` SDK in `app/api/consultation/route.ts`)
- **Agent Rate-Limiting & Durable Idempotency:** Upstash Redis (`@upstash/redis` + `@upstash/ratelimit` via Vercel Marketplace KV integration)

### Required Vercel Environment Variables

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | **Yes** | Sends homeowner and agent consultation request emails to Mark |
| `RESEND_FROM_EMAIL` | Optional | Verified sender address (defaults to `Luxe Window Works <onboarding@resend.dev>`) |
| `RESEND_TO_EMAIL` | Optional | Recipient inbox override (defaults to `mark@luxewindowworks.com`) |
| `KV_REST_API_URL` | **Yes** (Prod & Preview) | Upstash Redis REST endpoint for agent rate-limiting and 24-hour idempotency |
| `KV_REST_API_TOKEN` | **Yes** (Prod & Preview) | Upstash Redis REST token |

---

## 2. Single Source of Truth (`lib/business.ts`)

Never hardcode phone numbers, addresses, review counts, hours, or brand lists inside page components. Edit **[`lib/business.ts`](./lib/business.ts)** (re-exported by `lib/constants.ts` for backward compatibility):

- **`BUSINESS`**: Canonical NAP (`208-660-8643`, `mark@luxewindowworks.com`, `2972 N Pavo Ln, Post Falls, ID 83854` with `publicAccess: false` mobile-showroom posture), Google review count/rating, hours, Calendly URL (`/book` is the only page that embeds Calendly), and verified `sameAs` profile URLs.
- **`SERVICE_AREAS`**: All 19 active city spokes grouped across North Idaho (`ID`), Seattle's Eastside (`WA`), and the Salt Lake / Wasatch Back region (`UT`).
- **`PRODUCTS`**: Product hub cards and navigation metadata.
- **`REVIEWS`**: Curated Google review excerpts rendered on the homepage and `/book`.

### Regional Catalog & Installation Rules (Critical)

Luxe Window Works operates under two regional fulfillment models—keep visible copy, product grids, and JSON-LD `hasOfferCatalog` aligned with these rules:

1. **North Idaho (Home Hub — 5 spokes + surrounding Kootenai/Bonner/Spokane communities):**
   - **Brands:** Full 6-brand catalog (`Hunter Douglas`, `Alta Window Fashions`, `Norman`, `The Window Outfitters` / `Weatherwell Elite`, `Corradi USA` exterior solar shades, `Lafayette Interior Fashions`).
   - **Installation & Warranty:** Measured and installed directly by Luxe Window Works, backed by Manufacturer Warranties + **Luxe's Lifetime Installation Guarantee**.
2. **Seattle's Eastside, WA (`/eastside` + 6 spokes) & Utah (`/utah` + 8 spokes):**
   - **Brands:** **Hunter Douglas** (full line + PowerView® Gen 3 + Carole Fabrics™ drapery) and **Alta Window Fashions** only. Do **not** list `Exterior Solar Shades`, `Norman`, `TWO`, or `Corradi USA` on WA or UT spoke pages.
   - **Installation & Warranty:** In-home design consultation with Mark Abplanalp; precision measuring and installation performed locally by **Hunter Douglas Installation Services (HDIS)**, backed by Hunter Douglas's Limited Lifetime Warranty.

---

## 3. Agent Readiness, Content Negotiation & Protected API Contract

### Unified JSON-LD `@graph` (`lib/schema.ts` & `components/JsonLd.tsx`)
- `app/layout.tsx` emits **zero** `<script type="application/ld+json">` tags so routes never split entities across duplicate script blocks.
- Every indexable route emits **one** unified `@graph` via `<JsonLd />` -> `buildPageGraph()`, which injects canonical `#business` (with `PostalAddress`, `ContactPoint`, and `512×512` `/logo.png`), `#website`, and `#owner`, deduplicates `@id` nodes, and escapes `<` as `\u003c` via `serializeJsonLd()`.
- All carried third-party manufacturers in `lib/brands.ts` use `@type: "Brand"` (never `"Organization"`) so automated schema validators never confuse manufacturer brands with `#business`.

### Markdown Content Negotiation (`proxy.ts` & `lib/markdown.ts`)
- Every public route honors `Accept: text/markdown` (RFC 9110 quality-weighted) and `.md` URL mirrors (e.g., `/products/cellular-shades.md`, `/areas/coeur-d-alene.md`, `/blog/<slug>.md`) with `Content-Type: text/markdown; charset=utf-8` and `Vary: Accept`.
- Unknown routes requested with `Accept: text/markdown` return a `404` Markdown recovery directory linking to `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/api/capabilities/request-in-home-consultation`, and `/sitemap.xml`.
- Discovery manifests live at `public/llms.txt`, `public/llms-full.txt`, and `public/agent.json` (served at both `/.well-known/agent.json` and `/agents.json`).

### Protected Live Agent Contract (`/api/capabilities/request-in-home-consultation` & `/api/consultation`)
> **IMPORTANT:** `https://www.kodecite.com` publicly documents `https://www.luxewindowworks.com/api/capabilities/request-in-home-consultation` as a live production case study. Treat this endpoint and `POST /api/consultation` (`contractVersion: "1.0"`) as a strictly protected public contract.

- **Agent requests** (`source: "agent"`, `contractVersion: "1.0"`, `idempotencyKey`) are validated in `lib/consult-validation.ts` and `lib/capabilities.ts`, accepting projects in North Idaho / Greater Spokane (`838xx`, `990xx`, `992xx`), Seattle's Eastside (`980xx`), and Utah's Salt Lake / Wasatch Back (`840xx`, `841xx`), protected by Upstash Redis rate-limiting and 24-hour atomic idempotency (`409 idempotency_conflict` on payload mutation).
- **Human & browser-agent form inquiries** (`/contact`, `/book#callback`, `/free-consultation`) are validated in `lib/inquiry-validation.ts`: they require `name` plus **either** a valid `phone` or `email`, with optional project notes, honeypot (`_hp`), and timing (`elapsedMs`) bot screening.

---

## 4. Common Content Workflows

### Adding or Editing a Blog Article
1. Add or edit `content/blog/<slug>.md` (YAML frontmatter: `title`, `date`, `excerpt`, `category`, `featuredImage`, `featuredImageAlt`, `author`) and optional `content/blog/<slug>.faqs.json` (`[{ "question": "...", "answer": "..." }]`).
2. Keep inline HTML FAQs **out** of the `.md` body—place Q&As in `<slug>.faqs.json` so the visible FAQ list and `FAQPage` JSON-LD stay 100% synchronized.
3. Run `npm run prebuild` (or `npm run build`), which automatically runs `scripts/sync-blog-markdown.mjs` to update `lib/blog-markdown-index.json` for `Accept: text/markdown` negotiation.
4. Add `public/llms-full.txt` entry if publishing a permanent pillar guide.

### Adding a Product or Service Area Page
1. Add the entry in `lib/business.ts` (`PRODUCTS` or `SERVICE_AREAS`), plus detailed page content in `lib/product-data.ts` or `lib/area-data.ts` (and `lib/places.ts` if adding a new geographic entity with Wikidata/Wikipedia `sameAs`).
2. Update `lib/capabilities.ts` if expanding consultation geography (`CONSULT_ELIGIBLE_MARKETS` / `CONSULT_NEARBY_POSTAL_PREFIXES`).
3. Update `public/llms.txt` and `public/llms-full.txt`.

---

## 5. Verification Commands

Run these before pushing changes to `main`:

```bash
npm run check          # TypeScript, ESLint, source validators, unit tests & contract tests
npm run build          # Syncs blog markdown index, builds Next.js, and runs postbuild schema/Redis/video audits
npm run verify:build   # Verifies every built route, redirect chain, and internal HTML/JSON-LD link
```

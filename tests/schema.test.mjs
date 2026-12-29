import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  BUSINESS_ID,
  WEBSITE_ID,
  OWNER_ID,
  businessEntity,
  buildPageGraph,
  serializeJsonLd,
  toPacificIso,
} from "../lib/schema.ts";
import { CARRIED_BRANDS, HUNTER_DOUGLAS } from "../lib/brands.ts";
import { ORIGIN } from "../lib/business.ts";
import {
  CITATIONS,
  resolveArticleCitations,
  resolveArticleKnowledgeMentions,
  resolveProductCorroboration,
} from "../lib/blog-citations.ts";

const ROOT = process.cwd();

test("app/layout.tsx emits zero JSON-LD script tags", () => {
  const layout = fs.readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
  assert.equal(
    /application\/ld\+json/i.test(layout),
    false,
    "app/layout.tsx must not emit JSON-LD scripts"
  );
  assert.equal(
    /<JsonLd\b/.test(layout),
    false,
    "app/layout.tsx must not render <JsonLd />"
  );
});

test("serializeJsonLd escapes < as \\u003c to prevent </script> breakout", () => {
  const raw = serializeJsonLd({
    "@context": "https://schema.org",
    name: "</script><script>alert(1)</script>",
  });
  assert.equal(raw.includes("<"), false);
  assert.equal(raw.includes("\\u003c/script>"), true);
});

test("#business carries 512x512 1:1 /logo.png, PostalAddress, and ContactPoint", () => {
  assert.equal(businessEntity["@id"], BUSINESS_ID);
  assert.equal(businessEntity.logo.url, `${ORIGIN}/logo.png`);
  assert.equal(businessEntity.logo.width, 512);
  assert.equal(businessEntity.logo.height, 512);

  // Verify PNG binary dimensions in public/logo.png IHDR chunk
  const logoBuf = fs.readFileSync(path.join(ROOT, "public/logo.png"));
  assert.equal(logoBuf[0], 0x89);
  assert.equal(logoBuf.toString("ascii", 1, 4), "PNG");
  const width = logoBuf.readUInt32BE(16);
  const height = logoBuf.readUInt32BE(20);
  assert.equal(width, 512, "public/logo.png width must be 512px");
  assert.equal(height, 512, "public/logo.png height must be 512px");

  assert.equal(businessEntity.address["@type"], "PostalAddress");
  assert.equal(businessEntity.address.addressLocality, "Post Falls");
  assert.equal(businessEntity.address.addressRegion, "ID");
  assert.equal(businessEntity.address.postalCode, "83854");
  assert.equal(businessEntity.publicAccess, false);

  const cps = [].concat(businessEntity.contactPoint || []);
  assert.ok(cps.length >= 1);
  assert.equal(cps[0]["@type"], "ContactPoint");
  assert.equal(cps[0].telephone, "+12086608643");
  assert.equal(cps[0].email, "mark@luxewindowworks.com");
  assert.equal(cps[0].url, `${ORIGIN}/contact`);
});

test("all carried third-party manufacturers use @type Brand (never Organization)", () => {
  assert.equal(CARRIED_BRANDS.length, 6);
  for (const brand of CARRIED_BRANDS) {
    assert.equal(
      brand["@type"],
      "Brand",
      `${brand.name} must have @type "Brand"`
    );
  }
});

test("buildPageGraph injects core entities once and deduplicates repeated @id nodes", () => {
  const graphDoc = buildPageGraph([
    {
      "@type": "WebPage",
      "@id": `${ORIGIN}/about#webpage`,
      url: `${ORIGIN}/about`,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": OWNER_ID },
    },
    // Attempt to re-declare #owner inline — buildPageGraph should merge/deduplicate
    {
      "@type": "Person",
      "@id": OWNER_ID,
      name: "Mark Abplanalp",
    },
  ]);

  assert.equal(graphDoc["@context"], "https://schema.org");
  const ids = graphDoc["@graph"]
    .map((n) => n["@id"])
    .filter((id) => typeof id === "string");
  const uniqueIds = new Set(ids);
  assert.equal(ids.length, uniqueIds.size, "zero duplicate @id nodes in @graph");
  assert.ok(uniqueIds.has(BUSINESS_ID));
  assert.ok(uniqueIds.has(WEBSITE_ID));
  assert.ok(uniqueIds.has(OWNER_ID));
  assert.ok(uniqueIds.has(`${ORIGIN}/about#webpage`));
});

test("toPacificIso produces explicit Pacific timezone offset", () => {
  assert.match(toPacificIso("2026-07-15"), /^2026-07-15T\d{2}:\d{2}:\d{2}-07:00$/);
  assert.match(toPacificIso("2026-01-15"), /^2026-01-15T\d{2}:\d{2}:\d{2}-08:00$/);
});

test("primary citations contain zero dead 404/expired-SSL URLs and Hunter Douglas includes Wikipedia + Wikidata sameAs", () => {
  assert.ok(
    HUNTER_DOUGLAS.sameAs.includes("https://en.wikipedia.org/wiki/Hunter_Douglas"),
    "Hunter Douglas brand must link Wikipedia sameAs"
  );
  assert.ok(
    HUNTER_DOUGLAS.sameAs.includes("https://www.wikidata.org/wiki/Q692228"),
    "Hunter Douglas brand must link Wikidata sameAs"
  );

  const deadUrls = new Set([
    "https://www.energy.gov/energysaver/energy-efficient-window-coverings",
    "https://aercenergyrating.org/window-attachments/cellular-shades/",
    "https://wcmanet.com/ansi-wcma-standard/",
    "https://www.corradiusa.com/products/exterior-screens",
    "https://www.skincancer.org/skin-cancer-prevention/sun-protection/uv-radiation-and-your-eyes/",
  ]);
  for (const c of Object.values(CITATIONS)) {
    assert.ok(c.url.startsWith("https://"), `${c.url} must use HTTPS`);
    assert.equal(deadUrls.has(c.url), false, `dead citation URL must not return: ${c.url}`);
  }

  const sampleCitations = resolveArticleCitations({
    slug: "how-much-do-hunter-douglas-window-treatments-cost",
    title: "How Much Do Hunter Douglas Window Treatments Cost?",
    category: "Custom Window Coverings",
  });
  assert.ok(sampleCitations.length >= 2);

  const sampleMentions = resolveArticleKnowledgeMentions({
    slug: "smart-shade-motorization-guide-for-northern-idaho-homes",
    title: "Hardwired vs. Battery Motorized Shades",
    category: "Motorization",
    excerpt: "Matter, Z-Wave, and PowerView Gen 3 smart shades.",
  });
  assert.ok(sampleMentions.length >= 3);
  for (const m of sampleMentions) {
    assert.notEqual(m["@type"], "Organization", "third-party mention must not use @type Organization");
  }

  const prod = resolveProductCorroboration("shutters");
  assert.ok(prod.citations.length >= 2);
  assert.ok(prod.mentions.length >= 1);
  assert.ok(prod.brandRefs.length >= 2);
});

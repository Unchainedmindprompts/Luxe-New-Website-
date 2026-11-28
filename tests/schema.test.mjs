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
import { CARRIED_BRANDS } from "../lib/brands.ts";
import { ORIGIN } from "../lib/business.ts";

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

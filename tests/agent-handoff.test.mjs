import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import robots from "../app/robots.ts";
import {
  buildInquiryHandoffUrl,
  parseInquiryHandoffParams,
  recommendWindowTreatments,
  registerLuxeWebMcpTools,
} from "../lib/agent-handoff.ts";
import { processConsultation } from "../lib/consult-handler.ts";

const ROOT = process.cwd();

test("parseInquiryHandoffParams extracts prefill fields, sanitizes CRLF, and detects via=agent", () => {
  const prefill = parseInquiryHandoffParams(
    "?name=Sarah%20Miller%0D%0A&phone=208-555-0142&city=Post%20Falls&product=Plantation%20Shutters&reply=text&notes=4%20living%20room%20windows&via=agent"
  );

  assert.equal(prefill.name, "Sarah Miller");
  assert.equal(prefill.phone, "208-555-0142");
  assert.equal(prefill.city, "Post Falls");
  assert.equal(prefill.product, "Plantation Shutters");
  assert.equal(prefill.contactMethod, "Text message");
  assert.equal(prefill.viaAgent, true);
  assert.equal(prefill.hasAnyPrefill, true);
  assert.equal(prefill.hasOptionalDetails, true);
  assert.ok(prefill.notes.includes("Product interest: Plantation Shutters"));
  assert.ok(prefill.notes.includes("4 living room windows"));
});

test("buildInquiryHandoffUrl builds canonical /contact and /book#callback handoff URLs", () => {
  const contactUrl = buildInquiryHandoffUrl({
    name: "Alex Rivera",
    phone: "208-555-0199",
    city: "Coeur d'Alene",
    product: "Solar Shades",
    contactMethod: "Text message",
    notes: "West-facing lake glare",
  });
  assert.ok(contactUrl.startsWith("https://www.luxewindowworks.com/contact?"));
  assert.ok(contactUrl.includes("via=agent"));

  const bookUrl = buildInquiryHandoffUrl({
    name: "Alex Rivera",
    email: "alex@example.com",
    city: "Post Falls",
    basePath: "/book",
  });
  assert.ok(bookUrl.startsWith("https://www.luxewindowworks.com/book?"));
  assert.ok(bookUrl.endsWith("#callback"));
});

test("recommendWindowTreatments maps North Idaho room challenges to canonical routes", () => {
  const glare = recommendWindowTreatments("west-facing Lake Coeur d'Alene glare");
  assert.equal(glare.primaryProductUrl, "https://www.luxewindowworks.com/products/solar-shades");

  const patio = recommendWindowTreatments("4-season covered patio enclosure");
  assert.equal(patio.primaryProductUrl, "https://www.luxewindowworks.com/products/exterior-solar-shades");

  const winter = recommendWindowTreatments("drafty cold winter bedroom insulation");
  assert.equal(winter.primaryProductUrl, "https://www.luxewindowworks.com/products/cellular-shades");
});

test("registerLuxeWebMcpTools registers tools and cleans up disposers cleanly", async () => {
  const registered = new Map();
  const unregistered = [];
  const dispose = registerLuxeWebMcpTools({
    registerTool(tool) {
      registered.set(tool.name, tool);
    },
    unregisterTool(name) {
      unregistered.push(name);
    },
  });

  assert.equal(registered.size, 3);
  assert.ok(registered.has("luxe_get_service_coverage"));
  assert.ok(registered.has("luxe_recommend_window_treatments"));
  assert.ok(registered.has("luxe_prepare_consultation_handoff"));

  const handoff = await registered.get("luxe_prepare_consultation_handoff").execute({
    name: "Jamie",
    city: "Hayden",
  });
  assert.ok(String(handoff.handoffUrl).includes("via=agent"));

  dispose();
  assert.equal(unregistered.length, 3);
});

test("robots.ts allows /api/capabilities/ across * and named AI crawlers", () => {
  const manifest = robots();
  const rules = Array.isArray(manifest.rules) ? manifest.rules : [manifest.rules];
  for (const agent of ["*", "GPTBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Googlebot"]) {
    const rule = rules.find((r) => r.userAgent === agent);
    assert.ok(rule, `missing robots rule for ${agent}`);
    const allowList = Array.isArray(rule.allow) ? rule.allow : [rule.allow];
    assert.ok(
      allowList.includes("/api/capabilities/"),
      `${agent} must allow /api/capabilities/`
    );
  }
});

test("human consultation handler uses verified sender default, 800ms bot floor, and RFC 9457 Problem Details", async () => {
  const sent = [];
  // 1.2s prefilled handoff submission succeeds (>= 800ms) and defaults to inquiries@contact.kodecite.com
  const prevFrom = process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_FROM_EMAIL;
  try {
    const okRes = await processConsultation(
      {
        name: "Handoff Homeowner",
        phone: "208-555-0188",
        city: "Post Falls",
        source: "contact",
        elapsedMs: 1200,
      },
      {
        sendEmail: async (msg) => {
          sent.push(msg);
          return {};
        },
        logFailure: () => {},
      }
    );
    assert.equal(okRes.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(
      sent[0].from,
      "Luxe Window Works Website <inquiries@contact.kodecite.com>"
    );
  } finally {
    if (prevFrom !== undefined) process.env.RESEND_FROM_EMAIL = prevFrom;
  }

  // RFC 9457 Problem Details on validation failure + missing RESEND_API_KEY 503
  const badRes = await processConsultation(
    { source: "contact", name: "Missing Contact" },
    { sendEmail: async () => ({}), logFailure: () => {} }
  );
  assert.equal(badRes.status, 400);
  assert.equal(
    badRes.headers?.["Content-Type"],
    "application/problem+json; charset=utf-8"
  );
  assert.equal(badRes.body.status, 400);
  assert.ok(String(badRes.body.type).startsWith("https://www.luxewindowworks.com/problems/"));
  assert.equal(badRes.body.detail, badRes.body.error);

  const missingKeyRes = await processConsultation(
    { source: "contact", name: "Jane Doe", phone: "208-555-0199" },
    {
      sendEmail: async () => {
        throw new Error("RESEND_API_KEY is not configured");
      },
      logFailure: () => {},
    }
  );
  assert.equal(missingKeyRes.status, 503);
  assert.equal(
    missingKeyRes.headers?.["Content-Type"],
    "application/problem+json; charset=utf-8"
  );
});

test("blog-markdown-index.json renders HTML tables as GFM pipe tables and contains zero i0.wp.com URLs", () => {
  const indexRaw = fs.readFileSync(
    path.join(ROOT, "lib/blog-markdown-index.json"),
    "utf8"
  );
  assert.equal(
    indexRaw.includes("i0.wp.com"),
    false,
    "blog markdown index must not reference external WordPress Jetpack URLs"
  );
  const posts = JSON.parse(indexRaw);
  assert.equal(posts.length, 57);
  const tablePost = posts.find(
    (p) => p.slug === "energy-efficient-window-treatments-for-northern-idaho-homes"
  );
  assert.ok(tablePost, "expected energy-efficient guide in blog index");
  assert.ok(
    /\| .+ \|\n\| ---/.test(tablePost.markdownBody),
    "HTML table must convert into a GFM pipe table"
  );
});

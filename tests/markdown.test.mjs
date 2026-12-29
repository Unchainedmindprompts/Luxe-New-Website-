import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  isNegotiablePath,
  prefersMarkdown,
  renderMarkdownForPath,
} from "../lib/markdown.ts";
import { SERVICE_AREAS } from "../lib/business.ts";
import { productPages } from "../lib/product-data.ts";
import { LUXE_VIDEOS } from "../lib/videos.ts";

const ROOT = process.cwd();
const blogIndex = JSON.parse(
  fs.readFileSync(path.join(ROOT, "lib/blog-markdown-index.json"), "utf8")
);

const ALL_INDEXABLE_ROUTES = [
  "/",
  "/about",
  "/gallery",
  "/products",
  "/products/hunter-douglas",
  "/products/norman",
  "/products/two",
  "/products/aluminum-shutters",
  ...Object.keys(productPages).map((s) => `/products/${s}`),
  "/areas",
  ...SERVICE_AREAS.map((a) => `/areas/${a.slug}`),
  ...SERVICE_AREAS.map((a) => `/hunter-douglas-${a.slug}`),
  "/book",
  "/contact",
  "/glossary",
  "/privacy",
  "/leave-a-review",
  ...LUXE_VIDEOS.map((v) => `/videos/${v.slug}`),
  "/blog",
  ...blogIndex.map((p) => `/blog/${p.slug}`),
];

test("all 95 indexable routes render 200 Markdown with YAML frontmatter and H1", () => {
  assert.equal(ALL_INDEXABLE_ROUTES.length, 95, "expected 95 indexable routes");

  for (const route of ALL_INDEXABLE_ROUTES) {
    assert.equal(isNegotiablePath(route), true, `${route} must be negotiable`);
    const res = renderMarkdownForPath(route);
    assert.equal(res.status, 200, `${route} returned status ${res.status}`);
    assert.ok(res.body.startsWith("---\n"), `${route} missing YAML frontmatter start`);
    assert.ok(res.body.includes("\ncanonical: "), `${route} missing canonical frontmatter`);
    assert.ok(/\n# [^\n]+/.test(res.body), `${route} missing Markdown H1 heading`);
    assert.ok(
      res.body.length > 350,
      `${route} Markdown body too short (${res.body.length} chars)`
    );
  }
});

test(".md URL mirrors and /free-consultation resolve cleanly to Markdown", () => {
  for (const mirror of [
    "/index.md",
    "/about.md",
    "/products/cellular-shades.md",
    "/areas/coeur-d-alene.md",
    "/blog/alta-vs-hunter-douglas.md",
    "/free-consultation",
    "/free-consultation.md",
  ]) {
    assert.equal(isNegotiablePath(mirror), true, `${mirror} must be negotiable`);
    const res = renderMarkdownForPath(mirror);
    assert.equal(res.status, 200, `${mirror} must return 200`);
    assert.ok(res.body.length > 350);
  }
});

test("unknown routes return 404 Markdown directory (>= 200 chars) with discovery links", () => {
  const missing = renderMarkdownForPath("/nonexistent-agent-probe-url");
  assert.equal(missing.status, 404);
  assert.ok(missing.body.length >= 200);
  assert.ok(missing.body.includes("/llms.txt"));
  assert.ok(missing.body.includes("/llms-full.txt"));
  assert.ok(missing.body.includes("/.well-known/agent.json"));
  assert.ok(missing.body.includes("/api/capabilities/request-in-home-consultation"));
  assert.ok(missing.body.includes("/sitemap.xml"));
});

test("prefersMarkdown honors RFC 9110 Accept quality weights", () => {
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.8"), true);
  assert.equal(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
  assert.equal(prefersMarkdown("text/html;q=0.9, text/markdown;q=0.5"), false);
  assert.equal(prefersMarkdown("text/markdown;q=0"), false);
  assert.equal(prefersMarkdown(null), false);
});

test("llms.txt and llms-full.txt publish When to use and When NOT to use agent instructions", () => {
  for (const file of ["public/llms.txt", "public/llms-full.txt"]) {
    const text = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.ok(
      text.includes("## When to use Luxe Window Works (Agent instructions)"),
      `${file} missing When to use heading`
    );
    assert.ok(
      text.includes("### When NOT to use Luxe Window Works"),
      `${file} missing When NOT to use heading`
    );
    assert.ok(
      text.includes("/api/capabilities/request-in-home-consultation"),
      `${file} missing capability discovery URL`
    );
  }
});

test("product and blog Markdown mirrors render Sources & Technical Standards parity", () => {
  const shutterMd = renderMarkdownForPath("/products/shutters");
  assert.equal(shutterMd.status, 200);
  assert.ok(shutterMd.body.includes("## Sources & Technical Standards"));

  const postMd = renderMarkdownForPath("/blog/how-much-do-hunter-douglas-window-treatments-cost");
  assert.equal(postMd.status, 200);
  assert.ok(postMd.body.includes("## Sources & Technical Standards"));

  const proxySrc = fs.readFileSync(path.join(ROOT, "proxy.ts"), "utf8");
  assert.ok(proxySrc.includes('"/hunter-douglas-renton"'));
  assert.ok(proxySrc.includes('"/blog/sheer-roman-and-motorized-shades-for-salt-lake-east-bench-holladay-and-south-jordan"'));
  assert.ok(proxySrc.includes("status: 410"));
});

#!/usr/bin/env node
/**
 * Builds `lib/blog-markdown-index.json` from `content/blog/*.md` + `*.faqs.json`
 * so `lib/markdown.ts` (`proxy.ts`) can serve clean YAML-frontmattered Markdown
 * synchronously across all blog routes in both local tests and Vercel serverless.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BLOG_DIR = path.join(ROOT, "content", "blog");
const OUT_FILE = path.join(ROOT, "lib", "blog-markdown-index.json");

function decodeHtml(str) {
  return str
    .replace(/&apos;|&#39;|&#x27;/g, "'")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&reg;/g, "®")
    .replace(/&trade;/g, "™")
    .replace(/&frac12;|&#189;/g, "½")
    .replace(/&amp;/g, "&");
}

function htmlToMarkdown(raw) {
  let s = raw;
  // Convert headings
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `\n\n## ${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}\n\n`);
  s = s.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `\n\n### ${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}\n\n`);
  s = s.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, inner) => `\n\n#### ${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}\n\n`);
  // Links
  s = s.replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
    const cleanText = decodeHtml(text.replace(/<[^>]+>/g, "")).trim();
    return cleanText ? `[${cleanText}](${href})` : "";
  });
  // Bold / italic
  s = s.replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_, inner) => `**${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}**`);
  s = s.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, (_, inner) => `*${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}*`);
  // List items
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${decodeHtml(inner.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()}`);
  s = s.replace(/<\/?(?:ul|ol)[^>]*>/gi, "\n");
  // Paragraphs, figures, hrs, divs
  s = s.replace(/<hr\s*\/?>/gi, "\n\n---\n\n");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/p>/gi, "\n\n");
  s = s.replace(/<p[^>]*>/gi, "");
  s = s.replace(/<figure[\s\S]*?<\/figure>/gi, "");
  s = s.replace(/<[^>]+>/g, "");
  return decodeHtml(s)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1).replace(/\\"/g, '"');
    }
    meta[kv[1]] = val;
  }
  return { meta, body: m[2] };
}

const entries = [];
for (const file of fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { meta, body } = parseFrontmatter(raw);
  if (meta.draft === "true" || !meta.title) continue;
  const faqsPath = path.join(BLOG_DIR, `${slug}.faqs.json`);
  const faqs = fs.existsSync(faqsPath)
    ? JSON.parse(fs.readFileSync(faqsPath, "utf8"))
    : [];

  entries.push({
    slug,
    title: meta.title || slug,
    description: meta.metaDescription || meta.excerpt || "",
    date: meta.date || "",
    dateModified: meta.dateModified || meta.date || "",
    category: meta.category || "Guides",
    author: meta.author || "Mark Abplanalp",
    markdownBody: htmlToMarkdown(body),
    faqs,
  });
}

entries.sort((a, b) => String(b.date).localeCompare(String(a.date)));
fs.writeFileSync(OUT_FILE, JSON.stringify(entries, null, 2) + "\n", "utf8");
console.log(`Synced ${entries.length} blog posts into lib/blog-markdown-index.json`);

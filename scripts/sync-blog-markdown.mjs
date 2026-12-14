#!/usr/bin/env node
/**
 * Builds `lib/blog-markdown-index.json` from `content/blog/*.md` + `*.faqs.json`
 * so `lib/markdown.ts` (`proxy.ts`) can serve clean YAML-frontmattered Markdown
 * across all blog routes in both local tests and Vercel serverless—preserving
 * HTML comparison tables as GFM pipe tables and expanding relative links.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ORIGIN = "https://www.luxewindowworks.com";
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

function toAbsoluteHref(href) {
  const trimmed = String(href || "").trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return `${ORIGIN}${trimmed}`;
  }
  return trimmed;
}

function cleanInlineFragment(raw) {
  let s = raw;
  s = s.replace(
    /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_, href, text) => {
      const cleanText = decodeHtml(text.replace(/<[^>]+>/g, "")).trim();
      return cleanText ? `[${cleanText}](${toAbsoluteHref(href)})` : "";
    }
  );
  s = s.replace(
    /<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi,
    (_, inner) => `**${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}**`
  );
  s = s.replace(
    /<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi,
    (_, inner) => `*${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}*`
  );
  s = s.replace(/<br\s*\/?>/gi, " / ");
  s = s.replace(/<[^>]+>/g, " ");
  return decodeHtml(s).replace(/\s+/g, " ").trim();
}

function convertHtmlTable(tableHtml) {
  const rows = [];
  for (const trMatch of tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [];
    for (const cellMatch of trMatch[1].matchAll(
      /<(th|td)[^>]*>([\s\S]*?)<\/\1>/gi
    )) {
      const cleaned = cleanInlineFragment(cellMatch[2]).replace(/\|/g, "\\|");
      cells.push(cleaned || "—");
    }
    if (cells.length > 0) rows.push(cells);
  }
  if (rows.length === 0) return "";

  const colCount = Math.max(...rows.map((r) => r.length));
  const padRow = (row) => {
    const padded = [...row];
    while (padded.length < colCount) padded.push("—");
    return `| ${padded.slice(0, colCount).join(" | ")} |`;
  };

  const lines = [
    padRow(rows[0]),
    `| ${Array.from({ length: colCount }, () => "---").join(" | ")} |`,
    ...rows.slice(1).map(padRow),
  ];
  return `\n\n${lines.join("\n")}\n\n`;
}

function htmlToMarkdown(raw) {
  let s = raw;
  // Unwrap WordPress <figure class="wp-block-table"> wrappers before converting tables,
  // and drop image-only <figure> blocks cleanly so comparison tables are never lost.
  s = s.replace(
    /<figure[^>]*>([\s\S]*?)<\/figure>/gi,
    (_, inner) => (/<table\b/i.test(inner) ? inner : "")
  );
  // Convert HTML comparison tables into GitHub-Flavored Markdown pipe tables first
  s = s.replace(/<table[\s\S]*?<\/table>/gi, (tableBlock) =>
    convertHtmlTable(tableBlock)
  );
  // Convert headings
  s = s.replace(
    /<h2[^>]*>([\s\S]*?)<\/h2>/gi,
    (_, inner) => `\n\n## ${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}\n\n`
  );
  s = s.replace(
    /<h3[^>]*>([\s\S]*?)<\/h3>/gi,
    (_, inner) => `\n\n### ${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}\n\n`
  );
  s = s.replace(
    /<h4[^>]*>([\s\S]*?)<\/h4>/gi,
    (_, inner) => `\n\n#### ${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}\n\n`
  );
  // Links
  s = s.replace(
    /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_, href, text) => {
      const cleanText = decodeHtml(text.replace(/<[^>]+>/g, "")).trim();
      return cleanText ? `[${cleanText}](${toAbsoluteHref(href)})` : "";
    }
  );
  // Bold / italic
  s = s.replace(
    /<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi,
    (_, inner) => `**${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}**`
  );
  s = s.replace(
    /<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi,
    (_, inner) => `*${decodeHtml(inner.replace(/<[^>]+>/g, "")).trim()}*`
  );
  // List items
  s = s.replace(
    /<li[^>]*>([\s\S]*?)<\/li>/gi,
    (_, inner) =>
      `\n- ${decodeHtml(inner.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()}`
  );
  s = s.replace(/<\/?(?:ul|ol)[^>]*>/gi, "\n");
  // Paragraphs, figures, hrs, divs
  s = s.replace(/<hr\s*\/?>/gi, "\n\n---\n\n");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/p>/gi, "\n\n");
  s = s.replace(/<p[^>]*>/gi, "");
  s = s.replace(/<figure[\s\S]*?<\/figure>/gi, "");
  s = s.replace(/<[^>]+>/g, "");

  // Expand relative Markdown links `](/path)` (excluding images `![...](/images/...)`)
  s = s.replace(/(?<!!)\[([^\]]+)\]\((\/(?!\/)[^)\s]+)\)/g, (_, label, relHref) => {
    return `[${label}](${ORIGIN}${relHref})`;
  });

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
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1).replace(/\\"/g, '"');
    }
    meta[kv[1]] = val;
  }
  return { meta, body: m[2] };
}

const entries = [];
for (const file of fs
  .readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort()) {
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

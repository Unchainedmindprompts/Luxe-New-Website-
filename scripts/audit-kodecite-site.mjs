#!/usr/bin/env node
/**
 * Kodecite Universal Postbuild Entity-Graph & Agent-Readiness Auditor
 * Location (Global Skill): ~/.gemini/config/skills/kodecite-foundation/scripts/audit-kodecite-site.mjs
 * Drop-in Target (Client Repo): scripts/audit-kodecite-site.mjs
 *
 * Zero npm dependencies. Runs cleanly on plain `node scripts/audit-kodecite-site.mjs`
 * across all Kodecite verticals (Home Services, Dental/Medical, Real Estate,
 * Agency/B2B, and Publisher/Marketplace) without TypeScript loader crashes.
 *
 * CLI Flags:
 *   (default)          Compact scorecard + Markdown @id/sameAs table for all routes
 *                      if <= 15 pages, or auto-detected git-changed routes if > 15 pages.
 *   --verbose | --all  Print full Markdown @id · @type · sameAs table for every route.
 *   --changed          Print Markdown table for uncommitted + HEAD~1 changed routes.
 *   --diff [git-ref]   Print Markdown table for routes changed vs. <git-ref> (default HEAD~1).
 *   --route </path>    Print detailed @id · @type · sameAs table for specific route(s).
 *   --summary          Print compact scorecard and errors/warnings only (no route table).
 *   --cwd <dir>        Target repository root (defaults to process.cwd()).
 *
 * Exit codes:
 *   0 = All structural, parity, and readiness gates passed
 *   1 = One or more invariant failures detected
 *   2 = Missing Next.js build output (.next/server/app)
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, relative, resolve } from 'node:path'

// ─── 1. CLI Argument Parsing ──────────────────────────────────────────────────

function parseArgs(argv) {
  const opts = {
    cwd: process.cwd(),
    verbose: false,
    summaryOnly: false,
    changedOnly: false,
    diffRef: null,
    routes: [],
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--verbose' || arg === '--all') {
      opts.verbose = true
    } else if (arg === '--summary') {
      opts.summaryOnly = true
    } else if (arg === '--changed') {
      opts.changedOnly = true
      if (!opts.diffRef) opts.diffRef = 'HEAD~1'
    } else if (arg === '--diff') {
      opts.changedOnly = true
      const next = argv[i + 1]
      if (next && !next.startsWith('--')) {
        opts.diffRef = next
        i++
      } else {
        opts.diffRef = 'HEAD~1'
      }
    } else if (arg.startsWith('--diff=')) {
      opts.changedOnly = true
      opts.diffRef = arg.slice('--diff='.length) || 'HEAD~1'
    } else if (arg === '--route') {
      const next = argv[i + 1]
      if (next && !next.startsWith('--')) {
        opts.routes.push(normalizeRouteArg(next))
        i++
      }
    } else if (arg.startsWith('--route=')) {
      opts.routes.push(normalizeRouteArg(arg.slice('--route='.length)))
    } else if (arg === '--cwd') {
      const next = argv[i + 1]
      if (next) {
        opts.cwd = resolve(next)
        i++
      }
    } else if (arg.startsWith('--cwd=')) {
      opts.cwd = resolve(arg.slice('--cwd='.length))
    }
  }
  return opts
}

function normalizeRouteArg(r) {
  if (!r || r === '/') return '/'
  const clean = r.startsWith('/') ? r : `/${r}`
  return clean.replace(/\/+$/, '')
}

// ─── 2. TS-Safe Business & Audit Configuration Loader ────────────────────────
// Never dynamically imports raw .ts files, avoiding Node ESM crashes on
// `interface`, `type`, `satisfies`, `as const`, or `@/` path aliases.

const SCALAR_CANDIDATE_FILES = [
  'lib/business.ts',
  'src/lib/business.ts',
  'lib/constants.ts',
  'src/lib/constants.ts',
  'lib/schema.ts',
  'src/lib/schema.ts',
  'lib/schema-ids.ts',
  'src/lib/schema-ids.ts',
]

function extractTsStringConstant(source, names) {
  for (const name of names) {
    const re = new RegExp(
      `export\\s+const\\s+${name}\\s*(?::[^=]+)?=\\s*(['"\`])([^'"\`$]+)\\1`,
      'm',
    )
    const m = source.match(re)
    if (m && m[2]) return m[2].trim()
  }
  return null
}

function extractTsBooleanConstant(source, names) {
  for (const name of names) {
    const re = new RegExp(
      `export\\s+const\\s+${name}\\s*(?::[^=]+)?=\\s*(true|false)\\b`,
      'm',
    )
    const m = source.match(re)
    if (m) return m[1] === 'true'
  }
  return null
}

function loadRepoConfig(rootDir) {
  let fileConfig = {}
  const configPath = join(rootDir, 'kodecite.audit.json')
  if (existsSync(configPath)) {
    try {
      fileConfig = JSON.parse(readFileSync(configPath, 'utf-8'))
    } catch (err) {
      throw new Error(`Invalid JSON in kodecite.audit.json: ${err.message}`)
    }
  }

  let tsOrigin = null
  let tsPreLaunchNoindex = null
  let tsBrokeragePhoneDisplay = null
  let tsLicenseNumber = null

  for (const relPath of SCALAR_CANDIDATE_FILES) {
    const full = join(rootDir, relPath)
    if (!existsSync(full)) continue
    const src = readFileSync(full, 'utf-8')
    if (!tsOrigin) {
      tsOrigin = extractTsStringConstant(src, ['ORIGIN', 'BASE_URL', 'SITE_URL'])
    }
    if (tsPreLaunchNoindex === null) {
      tsPreLaunchNoindex = extractTsBooleanConstant(src, ['PRE_LAUNCH_NOINDEX'])
    }
    if (!tsBrokeragePhoneDisplay) {
      tsBrokeragePhoneDisplay = extractTsStringConstant(src, ['BROKERAGE_PHONE_DISPLAY'])
    }
    if (!tsLicenseNumber) {
      tsLicenseNumber = extractTsStringConstant(src, ['LICENSE_NUMBER'])
    }
  }

  let agentJson = null
  let agentJsonRelPath = null
  for (const candidate of ['public/agent.json', 'public/.well-known/agent.json']) {
    const full = join(rootDir, candidate)
    if (existsSync(full)) {
      try {
        agentJson = JSON.parse(readFileSync(full, 'utf-8'))
        agentJsonRelPath = candidate
        break
      } catch {
        agentJson = { __parseError: true }
        agentJsonRelPath = candidate
        break
      }
    }
  }

  const originRaw =
    fileConfig.origin ||
    tsOrigin ||
    (typeof agentJson?.url === 'string' ? agentJson.url : null) ||
    (typeof agentJson?.homepage === 'string' ? agentJson.homepage : null)

  return {
    origin: originRaw ? originRaw.replace(/\/+$/, '') : null,
    archetype: fileConfig.archetype || 'auto', // 'auto' | 'service' | 'real-estate' | 'publisher'
    soleOrganization:
      typeof fileConfig.soleOrganization === 'boolean' ? fileConfig.soleOrganization : null,
    preLaunchNoindex:
      typeof fileConfig.allowPreLaunchNoindex === 'boolean'
        ? fileConfig.allowPreLaunchNoindex
        : tsPreLaunchNoindex === true,
    allowHomepageFaq: Boolean(fileConfig.allowHomepageFaq),
    allowTransactionalActions: Boolean(fileConfig.allowTransactionalActions),
    requireArticleCitations:
      typeof fileConfig.requireArticleCitations === 'boolean'
        ? fileConfig.requireArticleCitations
        : true,
    minArticleCitations:
      typeof fileConfig.minArticleCitations === 'number' ? fileConfig.minArticleCitations : 2,
    checkArticleOgParity:
      typeof fileConfig.checkArticleOgParity === 'boolean'
        ? fileConfig.checkArticleOgParity
        : true,
    forbiddenPhrases: Array.isArray(fileConfig.forbiddenPhrases)
      ? fileConfig.forbiddenPhrases.map((s) => String(s).toLowerCase())
      : [],
    ignoreRoutes: new Set(
      Array.isArray(fileConfig.ignoreRoutes)
        ? fileConfig.ignoreRoutes.map(normalizeRouteArg)
        : [],
    ),
    brokeragePhoneDisplay: tsBrokeragePhoneDisplay,
    licenseNumber: tsLicenseNumber,
    agentJson,
    agentJsonRelPath,
    hasConfigOverride: existsSync(configPath),
  }
}

// ─── 3. HTML & Schema Helpers ─────────────────────────────────────────────────

const CANDIDATE_BUILD_ROOTS = [
  '.next/server/app',
  '.next/output/functions',
  '.vercel/output/functions',
]

const PAGE_CONTAINER_TYPES = new Set([
  'WebPage',
  'AboutPage',
  'ProfilePage',
  'ContactPage',
  'CollectionPage',
  'ImageGallery',
  'VideoGallery',
  'MedicalWebPage',
  'QAPage',
  'RealEstateListing',
  'ItemPage',
  'SearchResultsPage',
  'FAQPage',
  'Article',
  'BlogPosting',
  'NewsArticle',
  'TechArticle',
])

// Node types whose @id is strictly bound to one route (never shared across multiple routes)
const ROUTE_EXCLUSIVE_TYPES = new Set([
  'WebPage',
  'AboutPage',
  'ProfilePage',
  'ContactPage',
  'CollectionPage',
  'ImageGallery',
  'VideoGallery',
  'MedicalWebPage',
  'QAPage',
  'ItemPage',
  'SearchResultsPage',
  'FAQPage',
  'BreadcrumbList',
])

const ARTICLE_TYPES = new Set(['Article', 'BlogPosting', 'NewsArticle', 'TechArticle'])
const FORBIDDEN_ACTION_TYPES = new Set([
  'BuyAction',
  'OrderAction',
  'PayAction',
  'SellAction',
  'DonateAction',
])
const ISO_DATETIME_TZ = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?([+-]\d{2}:\d{2}|Z)$/

function typesOf(node) {
  const t = node?.['@type']
  if (!t) return []
  return Array.isArray(t) ? t : [t]
}

function hasAnyType(node, set) {
  return typesOf(node).some((t) => set.has(t))
}

function classifyNode(obj) {
  if (!obj || typeof obj !== 'object' || typeof obj['@id'] !== 'string') return null
  const substantiveKeys = Object.keys(obj).filter(
    (k) => k !== '@context' && k !== '@id' && k !== '@type',
  )
  if ('@type' in obj && substantiveKeys.length > 0) return 'DEFINITION'
  return 'REFERENCE'
}

function walkNested(value, cb) {
  if (Array.isArray(value)) {
    for (const item of value) walkNested(item, cb)
    return
  }
  if (value && typeof value === 'object') {
    cb(value)
    for (const v of Object.values(value)) walkNested(v, cb)
  }
}

function findHtmlFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.endsWith('.func') || entry.name === '_next') continue
    const p = join(dir, entry.name)
    if (entry.isDirectory()) findHtmlFiles(p, acc)
    else if (entry.name.endsWith('.html')) acc.push(p)
  }
  return acc
}

function discoverBuiltHtml(rootDir) {
  for (const relRoot of CANDIDATE_BUILD_ROOTS) {
    const absRoot = join(rootDir, relRoot)
    const found = findHtmlFiles(absRoot)
    if (found.length > 0) {
      return {
        buildRoot: relRoot,
        entries: found
          .map((file) => {
            const routeKey = relative(absRoot, file)
              .replaceAll('\\', '/')
              .replace(/\.prerender-fallback\.html$/, '.html')
            return {
              file,
              relFile: relative(rootDir, file).replaceAll('\\', '/'),
              routeKey,
              routePath: routeKeyToPath(routeKey),
            }
          })
          .sort((a, b) => a.routePath.localeCompare(b.routePath)),
      }
    }
  }
  return { buildRoot: CANDIDATE_BUILD_ROOTS[0], entries: [] }
}

function routeKeyToPath(routeKey) {
  if (routeKey === 'index.html') return '/'
  const withoutHtml = routeKey.replace(/\/index\.html$/, '').replace(/\.html$/, '')
  // Strip Next.js route groups like (marketing)/about -> /about
  const segments = withoutHtml
    .split('/')
    .filter((seg) => seg && !(seg.startsWith('(') && seg.endsWith(')')))
  return segments.length === 0 ? '/' : `/${segments.join('/')}`
}

function isSystemRoute(routeKey) {
  return (
    /(?:^|\/)(?:_not-found|_global-error|404|500)\.html$/.test(routeKey) ||
    routeKey.endsWith('robots.txt')
  )
}

function extractJsonLdScripts(html) {
  const blocks = []
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m
  while ((m = re.exec(html)) !== null) blocks.push(m[1])
  return blocks
}

function extractMetaContent(html, attrName, attrVal) {
  const escaped = attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re1 = new RegExp(
    `<meta[^>]+${attrName}=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
    'i',
  )
  const m1 = html.match(re1)
  if (m1) return m1[1].replace(/&amp;/g, '&')
  const re2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${escaped}["']`,
    'i',
  )
  const m2 = html.match(re2)
  return m2 ? m2[1].replace(/&amp;/g, '&') : null
}

function extractCanonical(html) {
  const m1 = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)
  if (m1) return m1[1]
  const m2 = html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)
  return m2 ? m2[1] : null
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&rsquo;|&#x27;|&#39;|&apos;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&mdash;|&#8212;|&#x2014;/g, '—')
    .replace(/&ndash;|&#8211;|&#x2013;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeText(str) {
  return String(str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function normalizeSharedDefinition(node) {
  // Homepage/reviews routes legitimately attach `review` and `aggregateRating`
  // to `#business` / `#organization` while subpages omit them for DOM parity.
  const clone = { ...node }
  delete clone.review
  delete clone.aggregateRating
  return JSON.stringify(clone)
}

function inspectLogoPng(rootDir) {
  const logoPath = join(rootDir, 'public/logo.png')
  if (!existsSync(logoPath)) {
    return { exists: false }
  }
  const buf = readFileSync(logoPath)
  const isPng =
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf.toString('ascii', 1, 4) === 'PNG'
  if (!isPng) {
    return { exists: true, isPng: false }
  }
  const width = buf.readUInt32BE(16)
  const height = buf.readUInt32BE(20)
  return { exists: true, isPng: true, width, height }
}

// ─── 4. Git Diff -> Affected Route Detection ──────────────────────────────────

function detectGitChangedRoutes(rootDir, allRoutePaths, diffRef = 'HEAD~1') {
  const changedFiles = new Set()
  const runGit = (args) => {
    try {
      const out = execFileSync('git', args, {
        cwd: rootDir,
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      for (const line of out.split('\n')) {
        const trimmed = line.trim()
        if (trimmed) changedFiles.add(trimmed)
      }
      return true
    } catch {
      return false
    }
  }

  // Uncommitted staged + unstaged + untracked
  const hasGit = runGit(['status', '--porcelain'])
  if (!hasGit) return { available: false, routes: [], globalTouched: false }

  const normalizedFiles = new Set()
  for (const entry of changedFiles) {
    // Porcelain lines look like ` M app/page.tsx` or `?? app/new/page.tsx`
    const cleaned = entry.replace(/^[MADRCU?!]{1,2}\s+/, '').replace(/^.* -> /, '').trim()
    if (cleaned) normalizedFiles.add(cleaned)
  }
  changedFiles.clear()

  // Also include committed changes against diffRef (e.g., HEAD~1) for postbuild QA after commit
  try {
    const diffOut = execFileSync('git', ['diff', '--name-only', diffRef], {
      cwd: rootDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    for (const line of diffOut.split('\n')) {
      if (line.trim()) normalizedFiles.add(line.trim())
    }
  } catch {
    // Single-commit repo or missing ref; uncommitted status is still valid
  }

  const matchedRoutes = new Set()
  let globalTouched = false

  for (const f of normalizedFiles) {
    const norm = f.replaceAll('\\', '/')

    // Direct Next.js App Router file -> route mapping
    const appMatch = norm.match(/^(?:src\/)?app\/(.*)\/page\.(?:tsx|ts|jsx|js|mdx)$/)
    if (appMatch) {
      const segs = appMatch[1]
        .split('/')
        .filter((s) => s && !(s.startsWith('(') && s.endsWith(')')))
      const candidate = `/${segs.join('/')}`
      if (allRoutePaths.has(candidate)) {
        matchedRoutes.add(candidate)
      } else {
        // Dynamic segment like /blog/[slug]; match prefix
        const staticPrefix =
          '/' +
          segs
            .filter((s) => !s.startsWith('['))
            .join('/')
        for (const r of allRoutePaths) {
          if (staticPrefix !== '/' && r.startsWith(`${staticPrefix}/`)) {
            matchedRoutes.add(r)
          }
        }
      }
      continue
    }

    if (/^(?:src\/)?app\/page\.(?:tsx|ts|jsx|js)$/.test(norm)) {
      if (allRoutePaths.has('/')) matchedRoutes.add('/')
      continue
    }

    // Content markdown/mdx slug matching (e.g., content/blog/foo.mdx -> /blog/foo)
    const slugMatch = norm.match(/\/([a-z0-9-]+)\.(?:mdx?|json|ts)$/i)
    if (slugMatch && !norm.includes('schema') && !norm.includes('business')) {
      const slug = slugMatch[1]
      for (const r of allRoutePaths) {
        if (r === `/${slug}` || r.endsWith(`/${slug}`)) {
          matchedRoutes.add(r)
        }
      }
    }

    if (
      /^(?:src\/)?(?:lib|components)\/(?:schema|business|Footer|Navbar)/i.test(norm) ||
      /^(?:src\/)?app\/layout\.(?:tsx|ts|jsx|js)$/.test(norm)
    ) {
      globalTouched = true
    }
  }

  return {
    available: true,
    routes: [...matchedRoutes].sort(),
    globalTouched,
    touchedFileCount: normalizedFiles.size,
  }
}

// ─── 5. Main Execution ────────────────────────────────────────────────────────

const cli = parseArgs(process.argv.slice(2))
const rootDir = cli.cwd
const config = loadRepoConfig(rootDir)
const { buildRoot, entries: rawEntries } = discoverBuiltHtml(rootDir)

if (rawEntries.length === 0) {
  console.error(
    `🔴 Missing build output under ${CANDIDATE_BUILD_ROOTS.join(', ')} in ${rootDir}. Run \`npm run build\` first.`,
  )
  process.exit(2)
}

const rawCandidateEntries = rawEntries.filter(
  (e) => !isSystemRoute(e.routeKey) && !config.ignoreRoutes.has(e.routePath),
)

// Pre-scan robots meta so intentionally noindex utility routes (e.g. /free-consultation,
// /thank-you) are skipped when the rest of the site is indexable, while full-site
// preview noindex (PRE_LAUNCH_NOINDEX or non-prod VERCEL_ENV) audits every route.
const robotsPreScan = rawCandidateEntries.map((entry) => {
  const html = readFileSync(entry.file, 'utf-8')
  const robotsMeta = extractMetaContent(html, 'name', 'robots') || ''
  return { entry, html, isNoindex: /\bnoindex\b/i.test(robotsMeta) }
})

const totalNoindexCandidates = robotsPreScan.filter((r) => r.isNoindex).length
const isFullSitePreviewNoindex =
  config.preLaunchNoindex ||
  (robotsPreScan.length > 0 && totalNoindexCandidates === robotsPreScan.length)

const skippedUtilityNoindexRoutes = []
const auditablePages = []
for (const item of robotsPreScan) {
  if (!isFullSitePreviewNoindex && item.isNoindex && item.entry.routePath !== '/') {
    skippedUtilityNoindexRoutes.push(item.entry.routePath)
    continue
  }
  auditablePages.push(item)
}
const pageEntries = auditablePages.map((p) => p.entry)

// Fallback origin detection from homepage canonical if TS/agent.json wasn't found
if (!config.origin) {
  const homeItem = auditablePages.find((p) => p.entry.routePath === '/') || auditablePages[0]
  if (homeItem) {
    const homeCan = extractCanonical(homeItem.html)
    if (homeCan) {
      try {
        config.origin = new URL(homeCan).origin
      } catch {
        // leave null
      }
    }
  }
}

const ORIGIN = config.origin || ''
const failures = []
const warnings = []
const fail = (kind, detail) => failures.push({ kind, detail })
const warn = (kind, detail) => warnings.push({ kind, detail })

function isSiteScopedId(id) {
  return Boolean(ORIGIN && typeof id === 'string' && id.startsWith(`${ORIGIN}/`))
}

// Root layout zero-JSON-LD check
for (const layoutRel of ['app/layout.tsx', 'src/app/layout.tsx']) {
  const layoutAbs = join(rootDir, layoutRel)
  if (existsSync(layoutAbs)) {
    const layoutSrc = readFileSync(layoutAbs, 'utf-8')
    if (/<script[^>]+application\/ld\+json/i.test(layoutSrc)) {
      fail(
        'LAYOUT_EMITS_JSONLD',
        `${layoutRel} emits a JSON-LD <script> tag directly; consolidate into per-route @graph builders`,
      )
    }
  }
}

// Logo PNG binary check
const logoInfo = inspectLogoPng(rootDir)
if (!logoInfo.exists) {
  fail('MISSING_PUBLIC_LOGO', 'public/logo.png is missing (required 1:1 PNG for Organization.logo)')
} else if (!logoInfo.isPng) {
  fail('INVALID_PUBLIC_LOGO', 'public/logo.png does not have a valid PNG binary header')
} else if (logoInfo.width !== logoInfo.height || logoInfo.width < 112) {
  fail(
    'LOGO_DIMENSIONS',
    `public/logo.png must be square >= 112x112 (found ${logoInfo.width}x${logoInfo.height})`,
  )
} else if (logoInfo.width !== 512) {
  warn(
    'LOGO_NON_STANDARD_SIZE',
    `public/logo.png is ${logoInfo.width}x${logoInfo.height} (Kodecite standard is 512x512)`,
  )
}

// AI discovery & agent operability checks
const llmsPath = join(rootDir, 'public/llms.txt')
const hasLlmsTxt = existsSync(llmsPath)
let llmsContent = ''
if (!hasLlmsTxt) {
  warn('MISSING_LLMS_TXT', 'public/llms.txt not found')
} else {
  llmsContent = readFileSync(llmsPath, 'utf-8')
  if (!/when to use/i.test(llmsContent) || !/when not to use/i.test(llmsContent)) {
    warn(
      'LLMS_TXT_ROUTING_GUIDANCE',
      'public/llms.txt should include explicit "When to use" and "When NOT to use" sections for 100/100 is-agentic',
    )
  }
}
if (!config.agentJsonRelPath) {
  warn('MISSING_AGENT_JSON', 'Neither public/agent.json nor public/.well-known/agent.json found')
} else if (config.agentJson?.__parseError) {
  fail('INVALID_AGENT_JSON', `${config.agentJsonRelPath} contains invalid JSON`)
}

const hasMarkdownNegotiation = ['middleware.ts', 'src/middleware.ts', 'proxy.ts', 'src/proxy.ts'].some(
  (rel) => {
    const abs = join(rootDir, rel)
    if (!existsSync(abs)) return false
    const src = readFileSync(abs, 'utf-8')
    return /text\/markdown|prefersMarkdown/i.test(src)
  },
)

const hasHandoffUrls =
  Boolean(config.agentJson?.agent_interaction?.human_handoff_urls) ||
  /[?&]via=agent\b|human handoff url/i.test(llmsContent) ||
  ['lib/agent-handoff.ts', 'src/lib/agent-handoff.ts'].some((rel) => existsSync(join(rootDir, rel)))

const hasWebMcp =
  Boolean(config.agentJson?.agent_interaction?.webmcp_browser_tools) ||
  ['components/WebMcpBridge.tsx', 'src/components/WebMcpBridge.tsx'].some((rel) =>
    existsSync(join(rootDir, rel)),
  )

// First pass: parse every page's HTML & JSON-LD @graph
const definitions = new Map() // top-level @graph id -> [{ routePath, relFile, types, node, serialized, isRouteExclusive }]
const allDefinedIds = new Set() // top-level + nested defined @ids for dangling resolution
const references = new Map() // id -> [{ routePath, relFile }]
const routeSummaries = new Map() // routePath -> { canonical, noindex, nodes: [...], citationsCount }

let detectedRealEstate = false
let detectedPublisher = false
let detectedNoindexPages = 0
let articleCount = 0
let faqPageCount = 0

for (const { entry, html, isNoindex } of auditablePages) {
  const { relFile, routePath } = entry
  const visibleText = normalizeText(stripHtml(html))
  const isHomepage = routePath === '/'
  if (isNoindex) detectedNoindexPages++

  // Forbidden phrases check (if configured)
  for (const phrase of config.forbiddenPhrases) {
    if (visibleText.includes(phrase)) {
      fail('FORBIDDEN_COPY', `${routePath} (${relFile}) visibly contains retired phrase "${phrase}"`)
    }
  }

  // Canonical + OpenGraph checks
  const canonical = extractCanonical(html)
  const ogUrl = extractMetaContent(html, 'property', 'og:url')
  const ogImg = extractMetaContent(html, 'property', 'og:image')

  if (!canonical) {
    fail('MISSING_CANONICAL', `${routePath} (${relFile}) has no <link rel="canonical">`)
  } else {
    if (ORIGIN && !canonical.startsWith(ORIGIN)) {
      fail(
        'CANONICAL_ORIGIN_MISMATCH',
        `${routePath} canonical (${canonical}) does not start with ${ORIGIN}`,
      )
    }
    if (routePath !== '/' && canonical.endsWith('/')) {
      fail('TRAILING_SLASH_CANONICAL', `${routePath} canonical (${canonical}) has a trailing slash`)
    }
  }

  if (!ogUrl) {
    warn('MISSING_OG_URL', `${routePath} emitted no <meta property="og:url">`)
  } else if (canonical && ogUrl !== canonical) {
    fail('OG_URL_MISMATCH', `${routePath} og:url (${ogUrl}) !== canonical (${canonical})`)
  }

  if (!ogImg) {
    warn('MISSING_OG_IMAGE', `${routePath} emitted no <meta property="og:image">`)
  }

  if (isHomepage && isNoindex && !isFullSitePreviewNoindex) {
    fail(
      'UNEXPECTED_HOMEPAGE_NOINDEX',
      'Homepage emits robots noindex while subpages are indexable and PRE_LAUNCH_NOINDEX is false',
    )
  }

  // Authoritative .gov / .edu outbound link nofollow check
  const anchorRe = /<a\b[^>]*>/gi
  let aMatch
  while ((aMatch = anchorRe.exec(html)) !== null) {
    const tag = aMatch[0]
    const hrefM = tag.match(/\bhref=["']([^"']+)["']/i)
    const relM = tag.match(/\brel=["']([^"']+)["']/i)
    if (!hrefM || !relM || !/\bnofollow\b/i.test(relM[1])) continue
    try {
      const parsed = new URL(hrefM[1], ORIGIN || 'https://example.com')
      const host = parsed.hostname.toLowerCase()
      if (host.endsWith('.gov') || host.endsWith('.edu')) {
        fail(
          'NOFOLLOW_AUTHORITATIVE_LINK',
          `${routePath} places rel="${relM[1]}" on primary .gov/.edu link ${hrefM[1]}`,
        )
      }
    } catch {
      // ignore malformed href
    }
  }

  // JSON-LD single-script & @graph parsing
  const rawBlocks = extractJsonLdScripts(html)
  if (rawBlocks.length !== 1) {
    fail(
      'JSONLD_SCRIPT_COUNT',
      `${routePath} (${relFile}) emitted ${rawBlocks.length} JSON-LD <script> tags (expected exactly 1 unified @graph)`,
    )
    routeSummaries.set(routePath, {
      canonical,
      noindex: isNoindex,
      nodes: [],
      citationsCount: 0,
    })
    continue
  }

  let parsed
  try {
    parsed = JSON.parse(rawBlocks[0])
  } catch (err) {
    fail('JSONLD_PARSE_ERROR', `${routePath} (${relFile}): ${err.message}`)
    continue
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed['@graph'])) {
    fail(
      'MISSING_GRAPH_ARRAY',
      `${routePath} (${relFile}) root JSON-LD must be {"@context": "https://schema.org", "@graph": [...]}`,
    )
    continue
  }

  const graphNodes = parsed['@graph']
  const perPageDefIds = new Set()
  const summaryNodes = []
  let routeCitationsCount = 0
  let hasContainerNode = false
  let orgNodeCountOnPage = 0

  // Archetype signals
  for (const n of graphNodes) {
    const t = typesOf(n)
    if (t.includes('RealEstateAgent') || n?.['@id'] === `${ORIGIN}/#agent`) {
      detectedRealEstate = true
    }
    if (n?.['@id'] === `${ORIGIN}/#organization` && !t.includes('LocalBusiness') && !t.includes('RealEstateAgent')) {
      detectedPublisher = true
    }
  }

  for (const node of graphNodes) {
    if (!node || typeof node !== 'object') continue
    const nodeTypes = typesOf(node)
    const nodeId = typeof node['@id'] === 'string' ? node['@id'] : null

    if (hasAnyType(node, PAGE_CONTAINER_TYPES)) {
      hasContainerNode = true
    }
    if (nodeTypes.includes('Organization') && classifyNode(node) === 'DEFINITION') {
      orgNodeCountOnPage++
    }

    // Forbidden false transactional action check
    if (!config.allowTransactionalActions && hasAnyType(node, FORBIDDEN_ACTION_TYPES)) {
      fail(
        'FALSE_TRANSACTIONAL_ACTION',
        `${routePath} emits forbidden transactional action ${JSON.stringify(nodeTypes)}`,
      )
    }

    if (nodeId) {
      // Slash-before-hash check on non-root site @ids (e.g. https://site.com/about/#webpage)
      if (
        ORIGIN &&
        nodeId.startsWith(`${ORIGIN}/`) &&
        !nodeId.startsWith(`${ORIGIN}/#`) &&
        /\/#/.test(nodeId.slice(ORIGIN.length))
      ) {
        fail('SLASH_BEFORE_HASH_ID', `${routePath} uses trailing slash before # in ${nodeId}`)
      }

      const kind = classifyNode(node)
      if (kind === 'DEFINITION') {
        if (perPageDefIds.has(nodeId)) {
          fail(
            'PER_PAGE_DUPLICATE_ID',
            `${routePath} defines ${nodeId} more than once inside its @graph`,
          )
        }
        perPageDefIds.add(nodeId)
        allDefinedIds.add(nodeId)

        const expectedRouteUrl = ORIGIN ? `${ORIGIN}${routePath === '/' ? '' : routePath}` : ''
        const isPrimaryRouteArticle =
          hasAnyType(node, ARTICLE_TYPES) &&
          Boolean(
            (expectedRouteUrl && nodeId.startsWith(`${expectedRouteUrl}#`)) ||
              (canonical && node.url === canonical) ||
              node.mainEntityOfPage,
          )
        const isRouteExclusive = hasAnyType(node, ROUTE_EXCLUSIVE_TYPES) || isPrimaryRouteArticle
        if (!definitions.has(nodeId)) definitions.set(nodeId, [])
        definitions.get(nodeId).push({
          routePath,
          relFile,
          types: nodeTypes,
          node,
          serialized: normalizeSharedDefinition(node),
          isRouteExclusive,
        })
      } else if (kind === 'REFERENCE') {
        if (!references.has(nodeId)) references.set(nodeId, [])
        references.get(nodeId).push({ routePath, relFile })
      }
    }

    // Primary #business / #organization completeness check
    if (
      classifyNode(node) === 'DEFINITION' &&
      (nodeId === `${ORIGIN}/#business` || nodeId === `${ORIGIN}/#organization`)
    ) {
      const hasAddress = Boolean(node.address && typeof node.address === 'object')
      const hasContactPoint = Array.isArray(node.contactPoint)
        ? node.contactPoint.length > 0
        : Boolean(node.contactPoint && typeof node.contactPoint === 'object')
      if (!hasAddress || !hasContactPoint) {
        fail(
          'PRIMARY_ENTITY_INCOMPLETE',
          `${routePath} ${nodeId} must carry both PostalAddress and ContactPoint for 100/100 is-agentic`,
        )
      }
    }

    // FAQPage checks
    if (nodeTypes.includes('FAQPage')) {
      faqPageCount++
      if (isHomepage && !config.allowHomepageFaq) {
        warn(
          'HOMEPAGE_FAQ_SCHEMA',
          'Homepage emits FAQPage schema (verify every Q&A is visibly expanded/rendered without hidden accordions)',
        )
      }
      const questions = Array.isArray(node.mainEntity) ? node.mainEntity : []
      for (const q of questions) {
        const qNorm = normalizeText(q?.name || '')
        if (qNorm && !visibleText.includes(qNorm)) {
          fail(
            'FAQ_DOM_PARITY',
            `${routePath} FAQ question in JSON-LD is not visibly rendered in HTML: "${q.name}"`,
          )
        }
      }
    }

    // Primary Route Article / BlogPosting checks (skip cross-route related-article link stubs)
    const expectedRoutePrefix = ORIGIN ? `${ORIGIN}${routePath === '/' ? '' : routePath}` : ''
    const isPrimaryArticle =
      hasAnyType(node, ARTICLE_TYPES) &&
      Boolean(
        (nodeId && expectedRoutePrefix && nodeId.startsWith(`${expectedRoutePrefix}#`)) ||
          (canonical && node.url === canonical) ||
          node.mainEntityOfPage ||
          node.datePublished,
      )

    if (isPrimaryArticle) {
      articleCount++
      if (!node.datePublished || !ISO_DATETIME_TZ.test(String(node.datePublished))) {
        fail(
          'ARTICLE_DATE_PUBLISHED_TZ',
          `${routePath} datePublished (${node.datePublished}) lacks explicit ISO-8601 timezone offset`,
        )
      }
      if (node.dateModified && !ISO_DATETIME_TZ.test(String(node.dateModified))) {
        fail(
          'ARTICLE_DATE_MODIFIED_TZ',
          `${routePath} dateModified (${node.dateModified}) lacks explicit ISO-8601 timezone offset`,
        )
      }

      const rawImg = Array.isArray(node.image) ? node.image[0] : node.image
      const articleImgUrl = typeof rawImg === 'string' ? rawImg : rawImg?.url
      if (
        config.checkArticleOgParity &&
        articleImgUrl &&
        ogImg &&
        articleImgUrl !== ogImg
      ) {
        warn(
          'ARTICLE_OG_IMAGE_DIFF',
          `${routePath} Article.image (${articleImgUrl}) differs from meta og:image (${ogImg})`,
        )
      }

      const citations = Array.isArray(node.citation)
        ? node.citation
        : node.citation
          ? [node.citation]
          : []
      routeCitationsCount += citations.length

      if (config.requireArticleCitations) {
        const validHttps = citations.filter((c) => {
          const u = typeof c === 'string' ? c : c?.url
          return typeof u === 'string' && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(u.trim())
        })
        if (validHttps.length < config.minArticleCitations) {
          warn(
            'ARTICLE_LOW_CITATIONS',
            `${routePath} Article.citation has ${validHttps.length} https:// source(s) (target >= ${config.minArticleCitations})`,
          )
        }
        for (const c of citations) {
          const u = (typeof c === 'string' ? c : c?.url || '').trim()
          if (/^https?:\/\/legislature\.idaho\.gov\/?$/i.test(u)) {
            fail(
              'LAZY_ROOT_GOV_CITATION',
              `${routePath} cites bare root legislature.idaho.gov instead of specific statute section URL`,
            )
          }
        }
      }
    }

    // Walk nested properties for nested definitions, bare @id references, and forbidden actions
    for (const [propKey, propVal] of Object.entries(node)) {
      if (propKey === '@context' || propKey === '@id' || propKey === '@type') continue
      walkNested(propVal, (nested) => {
        if (!nested || typeof nested !== 'object') return
        if (!config.allowTransactionalActions && hasAnyType(nested, FORBIDDEN_ACTION_TYPES)) {
          fail(
            'FALSE_TRANSACTIONAL_ACTION',
            `${routePath} emits nested forbidden transactional action ${JSON.stringify(typesOf(nested))}`,
          )
        }
        const nid = nested['@id']
        if (typeof nid !== 'string') return
        if (
          ORIGIN &&
          nid.startsWith(`${ORIGIN}/`) &&
          !nid.startsWith(`${ORIGIN}/#`) &&
          /\/#/.test(nid.slice(ORIGIN.length))
        ) {
          fail('SLASH_BEFORE_HASH_ID', `${routePath} uses trailing slash before # in nested ${nid}`)
        }
        const nKind = classifyNode(nested)
        if (nKind === 'DEFINITION') {
          allDefinedIds.add(nid)
        } else {
          if (!references.has(nid)) references.set(nid, [])
          references.get(nid).push({ routePath, relFile })
        }
      })
    }

    // Collect concise node summary for Markdown QA table
    const sameAsList = Array.isArray(node.sameAs)
      ? node.sameAs
      : typeof node.sameAs === 'string'
        ? [node.sameAs]
        : []
    summaryNodes.push({
      id: nodeId || '(anonymous)',
      types: nodeTypes,
      sameAs: sameAsList,
    })
  }

  if (!hasContainerNode) {
    fail(
      'MISSING_PAGE_CONTAINER',
      `${routePath} (${relFile}) @graph lacks a page container node (WebPage, CollectionPage, ProfilePage, ContactPage, Article, etc.)`,
    )
  }

  // Real-estate external brokerage @id check
  const effectiveArchetype =
    config.archetype !== 'auto'
      ? config.archetype
      : detectedRealEstate
        ? 'real-estate'
        : detectedPublisher
          ? 'publisher'
          : 'service'

  if (effectiveArchetype === 'real-estate') {
    const agentNode = graphNodes.find((n) => n?.['@id'] === `${ORIGIN}/#agent`)
    if (agentNode && classifyNode(agentNode) === 'DEFINITION') {
      const worksForId = agentNode.worksFor?.['@id']
      if (worksForId && ORIGIN && !worksForId.startsWith(`${ORIGIN}/#`)) {
        fail(
          'EXTERNAL_BROKERAGE_ID',
          `${routePath} #agent.worksFor (${worksForId}) mints an @id on an external domain instead of ${ORIGIN}/#<brokerage>`,
        )
      }
    }
  }

  const enforceSoleOrg =
    config.soleOrganization !== null
      ? config.soleOrganization
      : effectiveArchetype === 'publisher'
  if (enforceSoleOrg && orgNodeCountOnPage > 1) {
    fail(
      'MULTIPLE_ORGANIZATIONS_ON_PUBLISHER',
      `${routePath} defines ${orgNodeCountOnPage} Organization nodes (expected sole #organization; third-party makers must use @type "Brand")`,
    )
  }

  routeSummaries.set(routePath, {
    canonical,
    noindex: isNoindex,
    nodes: summaryNodes,
    citationsCount: routeCitationsCount,
  })
}

// ─── 6. Whole-Site Cross-Page @id Uniqueness, Drift & Dangling Checks ────────

const resolvedArchetype =
  config.archetype !== 'auto'
    ? config.archetype
    : detectedRealEstate
      ? 'real-estate'
      : detectedPublisher
        ? 'publisher'
        : 'service'

const STRICT_CORE_FRAGMENTS = new Set([
  '/#business',
  '/#organization',
  '/#website',
  '/#agent',
  '/#owner',
  '/#founder',
])
const IDENTITY_OVERLAP_KEYS = ['name', 'legalName', 'telephone', 'email', 'sameAs']

function hasConflictingOverlap(defs) {
  for (const key of IDENTITY_OVERLAP_KEYS) {
    const seen = new Set()
    for (const d of defs) {
      if (d.node[key] !== undefined) {
        seen.add(JSON.stringify(d.node[key]))
      }
    }
    if (seen.size > 1) return key
  }
  return null
}

const siteScopedIds = [...allDefinedIds].filter(isSiteScopedId).sort()
let sharedCoreCount = 0

for (const [id, defs] of definitions.entries()) {
  if (!isSiteScopedId(id)) continue
  const anyRouteExclusive = defs.some((d) => d.isRouteExclusive)

  if (anyRouteExclusive) {
    if (defs.length > 1) {
      const locs = defs.map((d) => d.routePath).join(', ')
      fail(
        'DUPLICATE_ROUTE_EXCLUSIVE_ID',
        `${id} is a page-level entity defined across ${defs.length} routes: [${locs}]`,
      )
    }
  } else if (defs.length > 1) {
    sharedCoreCount++
    const relId = ORIGIN && id.startsWith(ORIGIN) ? id.slice(ORIGIN.length) : id
    if (STRICT_CORE_FRAGMENTS.has(relId)) {
      const uniqueShapes = new Set(defs.map((d) => d.serialized))
      if (uniqueShapes.size > 1) {
        fail(
          'DRIFTED_CORE_ENTITY',
          `Core entity ${id} has ${uniqueShapes.size} conflicting top-level shapes across ${defs.length} routes`,
        )
      }
    } else {
      const conflictKey = hasConflictingOverlap(defs)
      if (conflictKey) {
        fail(
          'DRIFTED_SHARED_ENTITY',
          `Shared entity ${id} has conflicting "${conflictKey}" values across ${defs.length} routes`,
        )
      }
    }
  }
}

for (const [refId, refLocs] of references.entries()) {
  if (!isSiteScopedId(refId)) continue
  if (!allDefinedIds.has(refId)) {
    const sampleRoutes = [...new Set(refLocs.map((r) => r.routePath))].slice(0, 5).join(', ')
    fail(
      'DANGLING_SITE_ID',
      `Site-scoped reference ${refId} has zero definitions anywhere in build (referenced from: ${sampleRoutes})`,
    )
  }
}

// ─── 7. Crisp Terminal Scorecard + Smart @id / sameAs Markdown Table ─────────

function shortenId(id) {
  if (!ORIGIN || !id.startsWith(ORIGIN)) return id
  const rest = id.slice(ORIGIN.length)
  return rest || '/'
}

function formatSameAsSummary(sameAs) {
  if (!sameAs || sameAs.length === 0) return '—'
  const hosts = sameAs.map((u) => {
    try {
      const parsed = new URL(u)
      const h = parsed.hostname.replace(/^www\./, '')
      if (h === 'en.wikipedia.org') {
        const slug = decodeURIComponent(parsed.pathname.replace('/wiki/', ''))
        return `wiki:${slug}`
      }
      if (h === 'wikidata.org') {
        return `wd:${parsed.pathname.replace('/wiki/', '')}`
      }
      return h
    } catch {
      return u
    }
  })
  if (hosts.length <= 4) return hosts.join(', ')
  return `${hosts.slice(0, 3).join(', ')} (+${hosts.length - 3} more)`
}

console.log('\n╔══════════════════════════════════════════════════════════════════╗')
console.log('║        KODECITE ENTITY-GRAPH & AGENT-READINESS AUDIT             ║')
console.log('╚══════════════════════════════════════════════════════════════════╝')
console.log(`  Origin            : ${ORIGIN || '(unresolved)'}`)
console.log(`  Archetype         : ${resolvedArchetype}${config.archetype === 'auto' ? ' (auto-detected)' : ''}`)
console.log(`  Build root        : ${buildRoot} (${pageEntries.length} indexable routes)`)
console.log(`  Site-scoped @ids  : ${siteScopedIds.length} unique (${sharedCoreCount} shared core w/ 0 drift)`)
console.log(`  References        : ${references.size} tracked`)
console.log(`  Articles / FAQs   : ${articleCount} Article(s) · ${faqPageCount} FAQPage(s)`)
console.log(
  `  Logo PNG IHDR     : ${
    logoInfo.exists && logoInfo.isPng
      ? `${logoInfo.width}x${logoInfo.height} (public/logo.png)`
      : 'MISSING / INVALID'
  }`,
)
console.log(
  `  AI Discovery      : llms.txt=${hasLlmsTxt ? 'yes' : 'no'} · agent.json=${
    config.agentJsonRelPath || 'no'
  }`,
)
console.log(
  `  Agent Operability : markdown-neg=${hasMarkdownNegotiation ? 'yes' : 'no'} · handoff-urls=${
    hasHandoffUrls ? 'yes' : 'no'
  } · webmcp=${hasWebMcp ? 'yes' : 'no'}`,
)

if (isFullSitePreviewNoindex) {
  console.log(
    `  ⚠️  Indexing Mode  : PRE-LAUNCH / PREVIEW NOINDEX (${detectedNoindexPages}/${pageEntries.length} routes noindex — ensure production indexing is enabled at launch)`,
  )
} else if (skippedUtilityNoindexRoutes.length > 0) {
  console.log(
    `  Skipped (noindex) : ${skippedUtilityNoindexRoutes.length} utility route(s) (${skippedUtilityNoindexRoutes.join(', ')})`,
  )
}

// Decide which routes to render in the Markdown @id · @type · sameAs QA table
const allRoutePathsSet = new Set(pageEntries.map((e) => e.routePath))
let routesToPrint = []
let tableHeaderNote = ''

if (!cli.summaryOnly) {
  if (cli.routes.length > 0) {
    routesToPrint = cli.routes.filter((r) => allRoutePathsSet.has(r))
    const missing = cli.routes.filter((r) => !allRoutePathsSet.has(r))
    if (missing.length > 0) {
      console.log(`  ℹ️  Requested --route not found in build: ${missing.join(', ')}`)
    }
    tableHeaderNote = `Selected Routes (${routesToPrint.length})`
  } else if (cli.verbose) {
    routesToPrint = pageEntries.map((e) => e.routePath)
    tableHeaderNote = `All Built Routes (${routesToPrint.length})`
  } else if (cli.changedOnly) {
    const gitInfo = detectGitChangedRoutes(rootDir, allRoutePathsSet, cli.diffRef || 'HEAD~1')
    routesToPrint = gitInfo.routes
    if (routesToPrint.length === 0 && gitInfo.globalTouched && allRoutePathsSet.has('/')) {
      routesToPrint = ['/']
      tableHeaderNote = `Changed vs ${cli.diffRef || 'HEAD~1'} (global schema/layout touched; showing / — pass --verbose for all ${pageEntries.length} routes)`
    } else {
      tableHeaderNote = `Changed Routes vs ${cli.diffRef || 'HEAD~1'} (${routesToPrint.length})`
    }
  } else if (pageEntries.length <= 15) {
    routesToPrint = pageEntries.map((e) => e.routePath)
    tableHeaderNote = `All Built Routes (${routesToPrint.length} <= 15 threshold)`
  } else {
    const gitInfo = detectGitChangedRoutes(rootDir, allRoutePathsSet, 'HEAD~1')
    if (gitInfo.routes.length > 0 && gitInfo.routes.length <= 15) {
      routesToPrint = gitInfo.routes
      tableHeaderNote = `Auto-Detected Changed Routes (${routesToPrint.length} of ${pageEntries.length} — pass --verbose for all)`
    } else if (gitInfo.routes.length > 15) {
      routesToPrint = gitInfo.routes.slice(0, 10)
      tableHeaderNote = `Changed Routes Sample (first 10 of ${gitInfo.routes.length} changed — pass --verbose for all ${pageEntries.length})`
    } else if (gitInfo.globalTouched && allRoutePathsSet.has('/')) {
      routesToPrint = ['/']
      tableHeaderNote = `Global Schema Touched (showing / of ${pageEntries.length} — pass --verbose for all)`
    } else {
      console.log(
        `\n  ℹ️  Route table omitted (${pageEntries.length} routes, 0 route-specific git changes vs HEAD~1). Pass --verbose, --diff <ref>, or --route </path> to inspect @id & sameAs rows.`,
      )
    }
  }
}

if (routesToPrint.length > 0) {
  console.log(`\n### @graph QA Map — ${tableHeaderNote}\n`)
  console.log('| Route | `@id` (relative to Origin) | `@type` | `sameAs` / Grounding |')
  console.log('| :--- | :--- | :--- | :--- |')
  for (const rPath of routesToPrint) {
    const info = routeSummaries.get(rPath)
    if (!info) continue
    info.nodes.forEach((n, idx) => {
      const routeCell =
        idx === 0
          ? `\`${rPath}\`${info.citationsCount > 0 ? ` *(${info.citationsCount} cit.)*` : ''}`
          : ''
      const typeCell = n.types.join(', ') || 'ref'
      console.log(
        `| ${routeCell} | \`${shortenId(n.id)}\` | \`${typeCell}\` | ${formatSameAsSummary(n.sameAs)} |`,
      )
    })
  }
}

if (warnings.length > 0) {
  console.log(`\n=== WARNINGS (${warnings.length}) ===`)
  const shownWarnings = cli.verbose ? warnings : warnings.slice(0, 8)
  for (const w of shownWarnings) {
    console.log(`  🟡 ${w.kind}: ${w.detail}`)
  }
  if (!cli.verbose && warnings.length > shownWarnings.length) {
    console.log(
      `  … and ${warnings.length - shownWarnings.length} more warning(s) (pass --verbose to list all)`,
    )
  }
}

if (failures.length > 0) {
  console.log(`\n=== INVARIANT FAILURES (${failures.length}) ===`)
  for (const f of failures) {
    console.log(`  🔴 ${f.kind}: ${f.detail}`)
  }
  console.log(`\n❌ Audit failed with ${failures.length} error(s).\n`)
  process.exit(1)
}

console.log(`\n✅ All Kodecite entity-graph & readiness invariants passed (0 errors).\n`)
process.exit(0)

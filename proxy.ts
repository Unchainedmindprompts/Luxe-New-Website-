import { NextResponse, type NextRequest } from "next/server";
import { BUSINESS, ORIGIN } from "./lib/business";
import {
  isNegotiablePath,
  prefersMarkdown,
} from "./lib/markdown-negotiation";

const REDIRECT_HOSTS = new Set(["luxewindowworks.com"]);

export const DISCOVERY_LINK_HEADER = `<${ORIGIN}/llms.txt>; rel="llms-txt", <${ORIGIN}/.well-known/agent.json>; rel="service-desc", <${ORIGIN}/api/capabilities/request-in-home-consultation>; rel="describedby"`;

export const HTML_VARY_HEADER =
  "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept";

/**
 * Permanently retired out-of-state (Seattle Eastside & Utah) expansion routes.
 * Returning HTTP 410 Gone + X-Robots-Tag: noindex instructs Google and AI search
 * crawlers to immediately de-index out-of-state pages rather than folding WA/UT
 * geographic relevance signals into Luxe's North Idaho commercial pages via 308s.
 */
export const RETIRED_OUT_OF_STATE_PATHS: ReadonlySet<string> = new Set([
  "/utah",
  "/eastside",
  "/areas/bellevue",
  "/areas/kirkland",
  "/areas/sammamish",
  "/areas/issaquah",
  "/areas/renton",
  "/areas/maple-valley",
  "/areas/salt-lake-city",
  "/areas/millcreek",
  "/areas/holladay",
  "/areas/draper",
  "/areas/south-jordan",
  "/areas/park-city",
  "/areas/heber-city",
  "/areas/midway",
  "/hunter-douglas-bellevue",
  "/hunter-douglas-kirkland",
  "/hunter-douglas-sammamish",
  "/hunter-douglas-issaquah",
  "/hunter-douglas-renton",
  "/hunter-douglas-maple-valley",
  "/hunter-douglas-salt-lake-city",
  "/hunter-douglas-millcreek",
  "/hunter-douglas-holladay",
  "/hunter-douglas-draper",
  "/hunter-douglas-south-jordan",
  "/hunter-douglas-park-city",
  "/hunter-douglas-heber-city",
  "/hunter-douglas-midway",
  "/blog/motorized-shades-park-city-deer-valley-wasatch-back-second-homes",
  "/blog/sheer-roman-and-motorized-shades-for-salt-lake-east-bench-holladay-and-south-jordan",
]);

function normalizeRetiredLookupPath(pathname: string): string {
  let clean = pathname.trim().toLowerCase();
  if (clean.length > 1 && clean.endsWith("/")) {
    clean = clean.replace(/\/+$/, "");
  }
  if (clean.endsWith(".md")) {
    clean = clean.slice(0, -3);
  }
  return clean || "/";
}

function renderRetiredGoneHtml(pathname: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Service Area Permanently Retired | ${BUSINESS.name}</title>
  <style>
    body { margin: 0; font-family: Georgia, -apple-system, BlinkMacSystemFont, sans-serif; background: #fdfcfa; color: #2e2e2e; display: flex; min-height: 100vh; align-items: center; justify-content: center; padding: 24px; }
    main { max-width: 560px; background: #ffffff; border: 1px solid #e6e2dc; border-radius: 16px; padding: 36px 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
    .eyebrow { font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #9c7b3e; margin: 0 0 10px; }
    h1 { font-size: 28px; line-height: 1.2; margin: 0 0 14px; }
    p { font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; line-height: 1.6; color: #57534e; margin: 0 0 18px; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
    a.btn { display: inline-block; padding: 12px 22px; border-radius: 999px; font-size: 14px; font-weight: 600; text-decoration: none; }
    a.primary { background: #c9a96e; color: #2e2e2e; }
    a.secondary { border: 1px solid #2e2e2e; color: #2e2e2e; }
  </style>
</head>
<body>
  <main>
    <p class="eyebrow">410 Gone &middot; North Idaho Exclusive Service</p>
    <h1>This out-of-state page (${pathname.replace(/[<>"'&]/g, "")}) has been permanently retired.</h1>
    <p><strong>${BUSINESS.name}</strong> is headquartered in Post Falls, Idaho and serves homeowners exclusively across North Idaho — <strong>Post Falls, Coeur d&rsquo;Alene, Hayden, Rathdrum, and Sandpoint</strong>.</p>
    <p>Looking for custom blinds, shades, plantation shutters, or motorized window treatments in North Idaho? Call or text <strong>${BUSINESS.phone}</strong> or explore our local pages below.</p>
    <div class="actions">
      <a class="btn primary" href="${ORIGIN}/areas">North Idaho Service Areas</a>
      <a class="btn secondary" href="${ORIGIN}/products">Explore Products</a>
      <a class="btn secondary" href="${ORIGIN}/book">Request a Free Quote</a>
    </div>
  </main>
</body>
</html>`;
}

function renderRetiredGoneMarkdown(pathname: string): string {
  return [
    `# 410 Gone — Out-of-State Page Permanently Retired (${pathname})`,
    "",
    `The former out-of-state page \`${pathname}\` has been permanently removed.`,
    "",
    `**${BUSINESS.name}** is headquartered in Post Falls, Idaho and serves homeowners exclusively in **North Idaho** (\`Post Falls\`, \`Coeur d'Alene\`, \`Hayden\`, \`Rathdrum\`, \`Sandpoint\`, and surrounding Kootenai & Bonner County \`838xx\` communities). We do not serve Washington or Utah.`,
    "",
    "## North Idaho Resources",
    `- **Homepage:** [${ORIGIN}](${ORIGIN})`,
    `- **North Idaho Service Areas:** [${ORIGIN}/areas](${ORIGIN}/areas)`,
    `- **Products Hub:** [${ORIGIN}/products](${ORIGIN}/products)`,
    `- **Free In-Home Quote / Callback:** [${ORIGIN}/book](${ORIGIN}/book) (${BUSINESS.phone})`,
    `- **LLM Instructions:** [${ORIGIN}/llms.txt](${ORIGIN}/llms.txt)`,
    "",
  ].join("\n");
}

export async function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase();
  if (host && REDIRECT_HOSTS.has(host)) {
    const url = new URL(
      request.nextUrl.pathname + request.nextUrl.search,
      ORIGIN
    );
    return NextResponse.redirect(url, 308);
  }

  const { pathname } = request.nextUrl;
  const method = request.method;
  const retiredLookup = normalizeRetiredLookupPath(pathname);

  if (RETIRED_OUT_OF_STATE_PATHS.has(retiredLookup)) {
    const wantsMd =
      pathname.toLowerCase().endsWith(".md") ||
      prefersMarkdown(request.headers.get("accept"));
    const body = wantsMd
      ? renderRetiredGoneMarkdown(retiredLookup)
      : renderRetiredGoneHtml(retiredLookup);
    return new NextResponse(method === "HEAD" ? null : body, {
      status: 410,
      headers: {
        "Content-Type": wantsMd
          ? "text/markdown; charset=utf-8"
          : "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        Vary: "Accept",
        Link: DISCOVERY_LINK_HEADER,
      },
    });
  }

  const negotiate = isNegotiablePath(pathname);

  if ((method === "GET" || method === "HEAD") && negotiate) {
    const wantsMd =
      pathname.endsWith(".md") ||
      prefersMarkdown(request.headers.get("accept"));
    if (wantsMd) {
      const { renderMarkdownForPath } = await import("./lib/markdown");
      const result = renderMarkdownForPath(pathname);
      const headers = new Headers({
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        Link: DISCOVERY_LINK_HEADER,
      });
      if (result.robots) {
        headers.set("X-Robots-Tag", result.robots);
      }
      return new NextResponse(method === "HEAD" ? null : result.body, {
        status: result.status,
        headers,
      });
    }
  }

  const response = NextResponse.next();
  if (negotiate) {
    response.headers.set("Vary", HTML_VARY_HEADER);
    response.headers.set("Link", DISCOVERY_LINK_HEADER);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

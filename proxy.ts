import { NextResponse, type NextRequest } from "next/server";
import { ORIGIN } from "./lib/business";
import {
  isNegotiablePath,
  prefersMarkdown,
} from "./lib/markdown-negotiation";

const REDIRECT_HOSTS = new Set(["luxewindowworks.com"]);

export const DISCOVERY_LINK_HEADER = `<${ORIGIN}/llms.txt>; rel="llms-txt", <${ORIGIN}/.well-known/agent.json>; rel="service-desc", <${ORIGIN}/api/capabilities/request-in-home-consultation>; rel="describedby"`;

export const HTML_VARY_HEADER =
  "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept";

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

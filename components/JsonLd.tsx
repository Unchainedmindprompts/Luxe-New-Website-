import { buildPageGraph, serializeJsonLd } from "@/lib/schema";

type JsonLdData = Record<string, unknown> | Record<string, unknown>[];

type JsonLdProps = {
  data: JsonLdData;
};

/**
 * Emits a single `<script type="application/ld+json">` block escaped with
 * `serializeJsonLd()` (`\u003c`). Automatically upgrades `@graph` payloads via
 * `buildPageGraph()` so `#business` (`#logo`, `PostalAddress`, `ContactPoint`),
 * `#website`, and `#owner` resolve locally on every indexable route.
 */
export function JsonLd({ data }: JsonLdProps) {
  const payload =
    !Array.isArray(data) && Array.isArray((data as { "@graph"?: unknown[] })["@graph"])
      ? buildPageGraph((data as { "@graph": unknown[] })["@graph"])
      : data;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(payload) }}
    />
  );
}

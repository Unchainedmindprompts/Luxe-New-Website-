import type { ArticleCitationNode } from "@/lib/blog-citations";

export function SourcesVerification({
  sources,
  heading = "Sources & Technical Standards",
  intro = "Specifications, safety rules, and thermal-performance claims on this page are cross-checked against official manufacturer documentation and federal standards:",
}: {
  sources: readonly ArticleCitationNode[];
  heading?: string;
  intro?: string;
}) {
  if (!sources || sources.length === 0) return null;

  return (
    <section
      aria-labelledby="sources-verification-heading"
      className="py-10 md:py-12 bg-warm-white border-t border-warm-gray-200/60"
    >
      <div className="container-luxe max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-2">
          Verified Primary References
        </p>
        <h2
          id="sources-verification-heading"
          className="font-serif text-xl sm:text-2xl text-charcoal mb-3"
        >
          {heading}
        </h2>
        <p className="text-sm text-warm-gray-600 leading-relaxed mb-4">
          {intro}
        </p>
        <ul className="space-y-2.5 text-sm text-warm-gray-700">
          {sources.map((src) => (
            <li key={src.url} className="flex items-start gap-2.5">
              <span
                className="text-gold-ink font-semibold mt-0.5 shrink-0"
                aria-hidden="true"
              >
                ↗
              </span>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 decoration-warm-gray-300 hover:decoration-gold hover:text-charcoal transition-colors leading-relaxed"
              >
                {src.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

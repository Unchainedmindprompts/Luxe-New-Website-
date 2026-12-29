import Link from "next/link";
import type { ArticlePathway as ArticlePathwayData } from "@/lib/article-pathways";
import { BUSINESS } from "@/lib/constants";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import { buildSmsHref } from "@/lib/sms";
import { TrackedCta } from "./TrackedCta";

export function ArticlePathway({
  pathway,
}: {
  pathway: ArticlePathwayData;
}) {
  return (
    <aside
      className="not-prose my-10 rounded-2xl border border-warm-gray-200/70 bg-cream px-6 py-7 sm:px-8 sm:py-8"
      aria-labelledby="article-pathway-heading"
    >
      <h2
        id="article-pathway-heading"
        className="font-serif text-2xl text-charcoal leading-snug"
      >
        {pathway.heading}
      </h2>
      <p className="mt-3 text-base text-warm-gray-600 leading-relaxed">
        {pathway.body}
      </p>
      <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap gap-3">
        <a
          href="#quick-quote"
          className="inline-flex items-center justify-center bg-gold hover:bg-gold-dark text-charcoal font-semibold px-6 py-3 rounded-full text-sm transition-colors"
        >
          Get a Quick Ballpark Below ↓
        </a>
        <TrackedCta
          href={pathway.productHref}
          event={CONVERSION_EVENTS.ProductCtaClick}
          className="inline-flex items-center justify-center bg-charcoal hover:bg-black text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors"
        >
          {pathway.productLabel}
        </TrackedCta>
        <TrackedCta
          href={pathway.bookHref}
          event={CONVERSION_EVENTS.ConsultCtaClick}
          className="inline-flex items-center justify-center border-2 border-charcoal text-charcoal hover:bg-charcoal hover:text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors"
        >
          {pathway.bookLabel}
        </TrackedCta>
      </div>
      <p className="mt-4 text-sm text-warm-gray-700">
        Want a quick answer first?{" "}
        <TrackedCta
          href={BUSINESS.phoneHref}
          event={CONVERSION_EVENTS.PhoneClick}
          className="font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink"
        >
          Call {BUSINESS.phone}
        </TrackedCta>{" "}
        or{" "}
        <TrackedCta
          href={buildSmsHref()}
          event={CONVERSION_EVENTS.TextClick}
          className="font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink"
        >
          text us a photo of your window
        </TrackedCta>
        .
      </p>
      {pathway.areaHref && pathway.areaLabel ? (
        <p className="mt-4 text-sm text-warm-gray-600">
          Also see{" "}
          <Link
            href={pathway.areaHref}
            className="text-gold-ink underline underline-offset-4 hover:text-charcoal font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 rounded-sm"
          >
            {pathway.areaLabel}
          </Link>
          .
        </p>
      ) : null}
    </aside>
  );
}

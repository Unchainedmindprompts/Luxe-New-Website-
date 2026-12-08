import Link from "next/link";
import { TrackedCta } from "@/components/TrackedCta";
import { BUSINESS } from "@/lib/constants";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import type { ProductPageData } from "@/lib/product-data";
import { buildProductSmsHref } from "@/lib/sms";

export function ProductBuyingGuide({
  guide,
  productName,
}: {
  guide: ProductPageData["buyingGuide"];
  productName?: string;
}) {
  if (!guide) return null;

  const smsHref = buildProductSmsHref(productName ?? "custom window treatments");

  return (
    <section
      id="pricing-guide"
      aria-labelledby="pricing-guide-heading"
      className="scroll-mt-28 py-14 md:py-20 bg-cream/50"
    >
      <div className="container-luxe max-w-3xl">
        <p className="text-gold-ink font-medium text-sm uppercase tracking-widest mb-3">
          Planning your project
        </p>
        <h2
          id="pricing-guide-heading"
          className="font-serif text-2xl sm:text-3xl text-charcoal mb-6"
        >
          {guide.heading}
        </h2>
        <div className="space-y-4 text-lg text-warm-gray-600 leading-relaxed">
          {guide.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {/* High-intent price-shopper capture card */}
        <div className="mt-8 rounded-2xl border border-warm-gray-200 bg-white p-6 sm:p-7 shadow-sm">
          <p className="font-serif text-xl text-charcoal">
            Want a rough ballpark before booking an in-home visit?
          </p>
          <p className="mt-2 text-sm sm:text-base text-warm-gray-700 leading-relaxed">
            Tell us roughly how many windows you&apos;re covering—or text a quick
            photo of your window—and we&apos;ll give you a straight, realistic
            range for your budget.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <a
              href="#quick-quote"
              className="inline-flex items-center justify-center rounded-full bg-gold hover:bg-gold-dark px-6 py-3 text-sm font-semibold text-charcoal transition-colors"
            >
              Get a Quick Ballpark Below ↓
            </a>
            <TrackedCta
              href={smsHref}
              event={CONVERSION_EVENTS.TextClick}
              className="inline-flex items-center justify-center rounded-full bg-charcoal hover:bg-black px-6 py-3 text-sm font-semibold text-white transition-colors"
            >
              Text a Window Photo
            </TrackedCta>
            <TrackedCta
              href={BUSINESS.phoneHref}
              event={CONVERSION_EVENTS.PhoneClick}
              className="inline-flex items-center justify-center rounded-full border border-charcoal px-6 py-3 text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors"
            >
              Call {BUSINESS.phone}
            </TrackedCta>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-start gap-4">
          {guide.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              {link.label} <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

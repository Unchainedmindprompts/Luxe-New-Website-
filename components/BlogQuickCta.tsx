import Image from "next/image";
import { TrackedCta } from "@/components/TrackedCta";
import { BUSINESS } from "@/lib/constants";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import { buildSmsHref } from "@/lib/sms";

const DIY_REPAIR_PATTERN =
  /restring|repair|fix|broken|clean|remove|take-down|troubleshoot|reset|batter|won-t|stuck/i;

export function BlogQuickCta({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const isDiyOrRepair = DIY_REPAIR_PATTERN.test(`${slug} ${title}`);

  const heading = isDiyOrRepair
    ? "Tired of fighting old cords or broken shades?"
    : "Want a quick ballpark or straight answer for your windows?";

  const body = isDiyOrRepair
    ? "If repairing an older blind isn’t worth the hassle, text us a quick photo of your window for honest ballpark pricing on modern cordless or motorized replacements across Post Falls, Coeur d’Alene, Hayden, Rathdrum, and Sandpoint."
    : "Skip the guesswork—text a photo of your window or request a 30-second callback. Based in Post Falls with 24 years in window treatments, serving Coeur d’Alene, Hayden, Rathdrum, and Sandpoint without showroom markup.";

  const smsHref = buildSmsHref(
    isDiyOrRepair
      ? "Hi Mark — I have an older blind/shade and wanted to see what upgrading would roughly cost: "
      : "Hi Mark — I was reading your window treatment guide and had a quick question: "
  );

  return (
    <aside
      aria-label="Quick specialist help"
      className="container-luxe max-w-3xl mt-4 mb-6"
    >
      <div className="rounded-2xl border border-warm-gray-200 bg-cream/85 px-5 py-5 sm:px-7 sm:py-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3.5 shrink-0">
            <Image
              src="/images/mark-photo.webp"
              alt="Mark Abplanalp, Owner of Luxe Window Works"
              width={56}
              height={56}
              className="w-14 h-14 rounded-full object-cover object-top border border-warm-gray-200 shrink-0"
            />
            <div className="sm:hidden">
              <p className="font-serif text-sm font-semibold text-charcoal">
                Mark Abplanalp &middot; Owner
              </p>
              <p className="text-xs text-warm-gray-700">
                <span className="text-gold-ink" aria-hidden="true">
                  ★★★★★
                </span>{" "}
                {BUSINESS.google.rating.toFixed(1)} ({BUSINESS.google.reviewCount}{" "}
                Google reviews)
              </p>
            </div>
          </div>

          <div className="flex-1">
            <div className="hidden sm:flex items-center gap-2 text-xs text-warm-gray-700 mb-1">
              <span className="font-semibold text-charcoal">
                Mark Abplanalp, Owner
              </span>
              <span aria-hidden="true">&middot;</span>
              <span>{BUSINESS.experience}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="text-gold-ink" aria-hidden="true">
                ★★★★★
              </span>
              <span>
                {BUSINESS.google.rating.toFixed(1)} ({BUSINESS.google.reviewCount}{" "}
                reviews)
              </span>
            </div>
            <p className="font-serif text-lg sm:text-xl text-charcoal leading-snug">
              {heading}
            </p>
            <p className="mt-1.5 text-sm text-warm-gray-700 leading-relaxed">
              {body}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-2.5">
          <TrackedCta
            href="#quick-quote"
            event={CONVERSION_EVENTS.ConsultCtaClick}
            className="inline-flex items-center justify-center rounded-full bg-gold hover:bg-gold-dark px-5 py-2.5 text-xs sm:text-sm font-semibold text-charcoal transition-colors"
          >
            Get a 15-Second Ballpark ↓
          </TrackedCta>
          <TrackedCta
            href={smsHref}
            event={CONVERSION_EVENTS.TextClick}
            className="inline-flex items-center justify-center rounded-full bg-charcoal hover:bg-black px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            Text a Window Photo
          </TrackedCta>
          <TrackedCta
            href={BUSINESS.phoneHref}
            event={CONVERSION_EVENTS.PhoneClick}
            className="inline-flex items-center justify-center rounded-full border border-charcoal px-5 py-2.5 text-xs sm:text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors"
          >
            Call {BUSINESS.phone}
          </TrackedCta>
        </div>
        <p className="mt-3 text-xs text-warm-gray-600">
          Single window to whole home &middot; Ready to pick a time?{" "}
          <TrackedCta
            href="/book#schedule"
            event={CONVERSION_EVENTS.ConsultCtaClick}
            className="font-semibold text-charcoal underline underline-offset-2 hover:text-gold-ink"
          >
            Open our North Idaho calendar →
          </TrackedCta>
        </p>
      </div>
    </aside>
  );
}

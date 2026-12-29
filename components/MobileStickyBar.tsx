"use client";

import { usePathname } from "next/navigation";
import { TrackedCta } from "@/components/TrackedCta";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import { BUSINESS } from "@/lib/constants";
import { buildSmsHref } from "@/lib/sms";

function hasInlineQuickQuote(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/gallery" ||
    pathname === "/products" ||
    pathname === "/areas" ||
    pathname.startsWith("/areas/") ||
    pathname.startsWith("/products/") ||
    pathname.startsWith("/hunter-douglas-") ||
    pathname.startsWith("/blog/")
  );
}

/**
 * Thumb-zone mobile action bar (`< 1024px`) giving homeowners immediate
 * one-tap access to Call, Text, or Request a Callback without hunting through
 * menus or committing to a 2-hour calendar slot first.
 */
export function MobileStickyBar() {
  const pathname = usePathname() ?? "/";
  const quoteHref =
    pathname === "/book"
      ? "#callback"
      : hasInlineQuickQuote(pathname)
        ? "#quick-quote"
        : "/book#callback";

  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-charcoal/95 backdrop-blur-md border-t border-white/15 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.28)]"
    >
      <div className="mx-auto max-w-lg grid grid-cols-[1fr_1fr_1.35fr] gap-2">
        <TrackedCta
          href={BUSINESS.phoneHref}
          event={CONVERSION_EVENTS.PhoneClick}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-3 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <svg className="w-4 h-4 text-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <span>Call</span>
        </TrackedCta>

        <TrackedCta
          href={buildSmsHref()}
          event={CONVERSION_EVENTS.TextClick}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-3 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition-colors"
        >
          <svg className="w-4 h-4 text-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>Text Us</span>
        </TrackedCta>

        <TrackedCta
          href={quoteHref}
          event={CONVERSION_EVENTS.ConsultCtaClick}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-gold hover:bg-gold-dark px-3.5 py-2 text-xs sm:text-sm font-semibold text-charcoal transition-colors"
        >
          Free Quote
        </TrackedCta>
      </div>
    </div>
  );
}

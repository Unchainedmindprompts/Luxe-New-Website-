"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { TrackedCta } from "@/components/TrackedCta";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import { BUSINESS, NAV_LINKS } from "@/lib/constants";
import { buildSmsHref } from "@/lib/sms";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Charcoal bar. The gold mark only reaches ~2:1 contrast against the old
  // warm-white header; on charcoal it clears 6:1, so the logo carries the bar
  // instead of fading into it. It also matches the footer, which is already
  // bg-charcoal — dark top, dark bottom, warm content between.
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-charcoal/95 backdrop-blur-sm border-b border-white/10">
      <div className="container-luxe flex items-center justify-between h-16 md:h-20">
        {/* Logo. The mark already reads "LUXE / WINDOW WORKS", so stacking the
            wordmark under it would repeat the name. "Hunter Douglas" sits
            beside it behind a hairline rule instead, stacked on two lines —
            a lockup rather than a stack: Luxe is the dealer, Hunter Douglas
            the carried brand, named beside it now that the business serves a
            second market where a geographic tagline would mislead. The rule
            and tagline drop away under sm so the mark never gets crowded on
            a phone. Explicit width/height are the intrinsic size so Next can
            reserve space and avoid layout shift; h-* + w-auto does the sizing. */}
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0"
          onClick={() => setMobileOpen(false)}
          aria-label="Luxe Window Works — home"
        >
          <Image
            src="/images/luxe-logo-white.webp"
            alt="Luxe Window Works"
            width={925}
            height={388}
            priority
            className="h-10 md:h-14 w-auto"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block h-8 md:h-10 w-px bg-white/20"
          />
          <span className="hidden sm:block text-[10px] md:text-[11px] text-white/75 tracking-[0.16em] uppercase leading-snug">
            Custom Blinds
            <br />
            Shades &amp; Shutters
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <div
              key={link.label}
              className="relative"
              onMouseEnter={() => link.children && setOpenDropdown(link.label)}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              {link.href === "/contact" ? (
              <TrackedCta
                href={link.href}
                event={CONVERSION_EVENTS.ContactCtaClick}
                className="text-sm text-white/85 hover:text-white transition-colors font-medium"
              >
                {link.label}
              </TrackedCta>
              ) : (
              <Link
                href={link.href}
                className="text-sm text-white/85 hover:text-white transition-colors font-medium"
              >
                {link.label}
                {link.children && (
                  <svg className="inline-block ml-1 w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                )}
              </Link>
              )}
              {link.children && openDropdown === link.label && (
                <div className="absolute top-full left-0 pt-2 w-56">
                  {/* Panel follows the bar. A white dropdown falling out of a
                      charcoal header reads as a rendering glitch. */}
                  <div className="bg-charcoal rounded-lg shadow-xl border border-white/10 py-2 max-h-[70vh] overflow-y-auto">
                    {link.children.map((child) =>
                      child.heading ? (
                        <span
                          key={child.label}
                          className="block px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65"
                        >
                          {child.label}
                        </span>
                      ) : (
                        <Link
                          key={child.href}
                          href={child.href!}
                          className="block px-4 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          <TrackedCta
            href="/book"
            event={CONVERSION_EVENTS.ConsultCtaClick}
            className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-charcoal text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Book a Consultation
          </TrackedCta>
          <TrackedCta
            href={BUSINESS.phoneHref}
            event={CONVERSION_EVENTS.PhoneClick}
            className="inline-flex items-center gap-2 text-white/85 hover:text-white text-sm font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            {BUSINESS.phone}
          </TrackedCta>
        </nav>

        {/* Mobile quick-call + menu */}
        <div className="lg:hidden flex items-center gap-2">
          <TrackedCta
            href={BUSINESS.phoneHref}
            event={CONVERSION_EVENTS.PhoneClick}
            aria-label={`Call Luxe Window Works at ${BUSINESS.phone}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
          >
            <svg className="w-3.5 h-3.5 text-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span className="hidden min-[380px]:inline">{BUSINESS.phone}</span>
            <span className="min-[380px]:hidden">Call</span>
          </TrackedCta>
          <button
            className="p-2 text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
          {mobileOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
          </button>
        </div>
      </div>

      {/* Mobile Nav — the header is fixed, so the open menu must cap its
          own height and scroll internally (same pattern as the desktop
          dropdown's max-h/overflow). Without this, expanding Service Areas
          (19 cities + headings) runs the list past the bottom of the
          screen with no way to scroll it. overscroll-contain keeps the
          gesture from chaining to the page behind the menu. */}
      {mobileOpen && (
        <div className="lg:hidden bg-charcoal border-t border-white/10 max-h-[calc(100dvh-4rem)] md:max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain">
          <nav className="container-luxe py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <div key={link.label}>
                {link.href === "/contact" ? (
                <TrackedCta
                  href={link.href}
                  event={CONVERSION_EVENTS.ContactCtaClick}
                  className="block py-3 text-white/85 font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </TrackedCta>
                ) : (
                <Link
                  href={link.href}
                  className="block py-3 text-white/85 font-medium"
                  onClick={() => {
                    if (!link.children) setMobileOpen(false);
                    else setOpenDropdown(openDropdown === link.label ? null : link.label);
                  }}
                >
                  {link.label}
                </Link>
                )}
                {link.children && openDropdown === link.label && (
                  <div className="pl-4 pb-2 space-y-1">
                    {link.children.map((child) =>
                      child.heading ? (
                        <span
                          key={child.label}
                          className="block pt-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65"
                        >
                          {child.label}
                        </span>
                      ) : (
                        <Link
                          key={child.href}
                          href={child.href!}
                          className="block py-2 text-sm text-white/60 hover:text-white"
                          onClick={() => setMobileOpen(false)}
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
            <TrackedCta
              href="/book"
              event={CONVERSION_EVENTS.ConsultCtaClick}
              className="flex items-center justify-center bg-gold text-charcoal font-semibold py-3 rounded-full mt-4"
              onClick={() => setMobileOpen(false)}
            >
              Book a Free Consultation
            </TrackedCta>
            <TrackedCta
              href={BUSINESS.phoneHref}
              event={CONVERSION_EVENTS.PhoneClick}
              className="flex items-center justify-center gap-2 border border-white/25 text-white font-medium py-3 rounded-full mt-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call Us: {BUSINESS.phone}
            </TrackedCta>
            <TrackedCta
              href={buildSmsHref()}
              event={CONVERSION_EVENTS.TextClick}
              className="flex items-center justify-center gap-2 border border-white/25 text-white font-medium py-3 rounded-full mt-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Text a Question or Window Photo
            </TrackedCta>
          </nav>
        </div>
      )}
    </header>
  );
}

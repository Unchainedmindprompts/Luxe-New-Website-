import Link from "next/link";
import { BUSINESS } from "@/lib/constants";
import { buildSmsHref } from "@/lib/sms";

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-warm-white pt-28 pb-20">
      <div className="container-luxe text-center max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-3">
          Error 404
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-charcoal mb-4">
          Page Not Found
        </h1>
        <p className="text-warm-gray-600 text-base sm:text-lg leading-relaxed mb-8">
          The page you&apos;re looking for may have moved or no longer exists.
          Explore our custom window treatment collections, local North Idaho
          service areas, or reach us directly below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-gold hover:bg-gold-dark text-charcoal font-semibold px-6 py-3 rounded-full transition-colors text-sm"
          >
            Back to Home
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center justify-center bg-charcoal hover:bg-black text-white font-semibold px-6 py-3 rounded-full transition-colors text-sm"
          >
            Book Free Consultation
          </Link>
          <a
            href={buildSmsHref()}
            className="inline-flex items-center justify-center border border-charcoal text-charcoal hover:bg-charcoal hover:text-white font-semibold px-6 py-3 rounded-full transition-colors text-sm"
          >
            Text a Window Photo
          </a>
        </div>
        <p className="text-sm text-warm-gray-700 mb-8">
          Need immediate help? Call or text{" "}
          <a
            href={BUSINESS.phoneHref}
            className="font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink"
          >
            {BUSINESS.phone}
          </a>
          .
        </p>
        <nav
          aria-label="Helpful destinations"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-charcoal"
        >
          <Link href="/products" className="underline underline-offset-4 hover:text-gold-ink transition-colors">
            Products &amp; Brands
          </Link>
          <Link href="/areas" className="underline underline-offset-4 hover:text-gold-ink transition-colors">
            Service Areas
          </Link>
          <Link href="/gallery" className="underline underline-offset-4 hover:text-gold-ink transition-colors">
            Project Gallery
          </Link>
          <Link href="/blog" className="underline underline-offset-4 hover:text-gold-ink transition-colors">
            Buying Guides
          </Link>
          <Link href="/contact" className="underline underline-offset-4 hover:text-gold-ink transition-colors">
            Contact Us
          </Link>
        </nav>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import { TrackedCta } from "@/components/TrackedCta";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import { BUSINESS, REVIEWS, SERVICE_AREAS } from "@/lib/constants";
import HunterDouglasFeature from "@/components/HunterDouglasFeature";
import { InlineQuickQuote } from "@/components/InlineQuickQuote";
import { buildPageGraph } from "@/lib/schema";
import { buildSmsHref } from "@/lib/sms";

export const metadata: Metadata = {
  title:
    "Custom Blinds, Window Shades & Plantation Shutters in Post Falls & Coeur d'Alene, ID | Luxe Window Works",
  description:
    "Based in Post Falls, ID with 24 years of experience. Custom wood & faux-wood blinds, cellular & solar shades, motorized shades, and plantation shutters across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint — quality brands without showroom markup.",
  alternates: {
    canonical: "https://www.luxewindowworks.com",
  },
};

function StarIcon() {
  return (
    <svg className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

const BASE = BUSINESS.url;

const webpageNode = {
  "@type": "WebPage",
  "@id": `${BASE}/#webpage`,
  url: BASE,
  name: "Custom Blinds, Window Shades & Plantation Shutters in Post Falls & Coeur d'Alene, ID | Luxe Window Works",
  description:
    "Custom blinds, window shades, plantation shutters, and motorized window treatments based in Post Falls, ID — backed by 24 years in window treatments and serving Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint.",
  isPartOf: { "@id": `${BASE}/#website` },
  about: { "@id": `${BASE}/#window-treatments` },
  mainEntity: { "@id": `${BASE}/#business` },
  hasPart: { "@id": `${BASE}/#faq` },
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: `${BASE}/share-image?v=20260924`,
    width: 1200,
    height: 630,
  },
  inLanguage: "en-US",
};

const HOMEPAGE_FAQS = [
  {
    question: "What areas in North Idaho does Luxe Window Works serve?",
    answer:
      "We are based in Post Falls, Idaho and serve homeowners throughout Post Falls, Coeur d'Alene, Hayden, Rathdrum, Sandpoint, and surrounding Kootenai County and Bonner County communities with free in-home consultations and professional installation.",
  },
  {
    question: "Do I have to buy high-end luxury shades for every window in my house?",
    answer:
      "Not at all. Because we carry smart-value lines like Alta Window Fashions, Norman, and TWO right alongside flagship Hunter Douglas collections—and operate without retail showroom rent—most of our North Idaho clients mix tiers: splurging on main living areas or tall glass, and choosing durable, budget-smart blinds or shades in bedrooms and secondary rooms.",
  },
  {
    question: "What's included in the lifetime installation guarantee?",
    answer:
      "Every window treatment we professionally install is backed by our Lifetime Installation Guarantee. If a treatment we installed develops any installation-related issue — a loose bracket, a misaligned headrail, anything tied to how it was mounted — we come back and make it right at no charge for as long as you own your North Idaho home.",
  },
  {
    question: "Why do you recommend cellular shades and composite shutters for North Idaho homes?",
    answer:
      "North Idaho windows face hot afternoon summer sun and freezing winter nights. Cellular (honeycomb) shades trap air inside hexagonal cells (up to R-7.86 insulation) to cut winter heat loss and summer heat gain, while Norman Woodlore Plus composite shutters stay rock-solid through seasonal humidity and freeze-thaw swings.",
  },
] as const;

const faqPageNode = {
  "@type": "FAQPage",
  "@id": `${BASE}/#faq`,
  isPartOf: { "@id": `${BASE}/#webpage` },
  mainEntity: HOMEPAGE_FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: f.answer,
    },
  })),
};

const homepageGraph = buildPageGraph([webpageNode, faqPageNode]);

const PROBLEM_PATHS = [
  {
    title: "Too Much Heat or Glare",
    body: "Cut harsh afternoon sun, lake glare, and UV fading without losing your North Idaho view.",
    href: "/products/solar-shades",
    image: "/images/solutions/heat-glare.webp",
    alt: "Solar roller shades softening afternoon sunlight in a warm living room",
  },
  {
    title: "Wood, Faux Wood & Composite Blinds",
    body: "Crisp, durable 2-inch and 2.5-inch custom blinds measured to fit—far sturdier than cut-down store blinds.",
    href: "/products/blinds",
    image: "/images/gallery/dark-blinds-tall-windows.webp",
    alt: "Custom horizontal blinds installed on tall sun-exposed windows",
  },
  {
    title: "Warmth, Privacy & Better Sleep",
    body: "Insulating honeycomb shades and blackout solutions built for cold Idaho winters and bright summer mornings.",
    href: "/products/cellular-shades",
    image: "/images/solutions/blackout-bedroom.webp",
    alt: "Closed cellular room darkening shades in a softly lit bedroom",
  },
  {
    title: "Motorized Shades & Shutters",
    body: "Effortless remote, app, or wall-switch control for tall great-room glass—plus permanent Norman & hardwood shutters.",
    href: "/products/motorization",
    image: "/images/solutions/motorized-shades.webp",
    alt: "A handheld remote controlling roller shades on tall living room windows",
  },
] as const;

const PROCESS_STEPS = [
  {
    title: "We Bring Real Samples to Your Light",
    body: "Compare colors, fabrics, slat sizes, and price tiers against your actual walls, trim, and daylight—never under showroom fluorescents.",
    image: "/images/gallery/flat-panel-roman-shades-timber-great-room.webp",
    alt: "Flat panel Roman shades installed throughout a North Idaho timber great room",
  },
  {
    title: "Splurge Where It Counts, Save Where It Doesn’t",
    body: "Mix flagship Hunter Douglas or Norman shutters in your main living rooms with smart-value Alta blinds and shades in bedrooms to hit your budget.",
    image: "/images/gallery/layered-shades-open-living-room.webp",
    alt: "Coordinated layered shades across an open living room and kitchen",
  },
  {
    title: "Precision Laser Measuring & Guaranteed Install",
    body: "No guesswork, no uneven brackets, and no subcontractors who disappear. Every job is measured and installed by us and backed for life.",
    image: "/images/gallery/white-shutters-primary-bedroom.webp",
    alt: "White plantation shutters custom fitted across a primary bedroom window wall",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <JsonLd data={homepageGraph} />

      {/* Hero: Clear North Idaho identity + Quality Without Showroom Markup */}
      <section aria-labelledby="hero-title" className="bg-charcoal pt-16 md:pt-20">
        <div className="relative isolate w-full overflow-hidden">
          <Image
            src="/images/luxe-completed-installation.webp"
            alt="Custom Roman shades installed by Luxe Window Works in a North Idaho living room with timber beams and a stone fireplace"
            fill
            className="object-cover object-[35%_center] md:object-center"
            priority
            sizes="100vw"
            quality={90}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/45 md:bg-transparent md:bg-gradient-to-r md:from-black/70 md:via-black/35 md:to-transparent"
          />
          <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 pt-14 pb-32 md:pt-24 md:pb-32 lg:pt-28 lg:pb-36 min-h-[620px] md:min-h-[680px] flex flex-col justify-center">
            <div className="max-w-2xl text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.55)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">
                Based in Post Falls &middot; Serving Coeur d&rsquo;Alene, Hayden, Rathdrum &amp; Sandpoint
              </p>
              <h1
                id="hero-title"
                className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.08] text-white text-balance"
              >
                Custom Blinds, Shades &amp; Shutters—Without the Showroom Markup.
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-white">
                Step up from big-box blinds without paying retail gallery overhead. Compare smart-value lines like Alta and Norman right alongside Hunter Douglas in your own daylight—professionally measured and installed, backed by 24 years of window treatment experience.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <TrackedCta
                  href="#quick-quote"
                  event={CONVERSION_EVENTS.ConsultCtaClick}
                  className="inline-flex items-center justify-center bg-gold hover:bg-gold-dark text-charcoal rounded-full px-7 py-4 font-semibold [text-shadow:none] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  Get a Free Quote or Ballpark
                </TrackedCta>
                <TrackedCta
                  href={BUSINESS.phoneHref}
                  event={CONVERSION_EVENTS.PhoneClick}
                  className="inline-flex items-center justify-center gap-2 border-2 border-white bg-black/30 hover:bg-white hover:text-charcoal text-white rounded-full px-7 py-4 font-semibold [text-shadow:none] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  Call {BUSINESS.phone}
                </TrackedCta>
              </div>
              <p className="mt-4 text-sm text-white/95">
                Have a quick question first?{" "}
                <TrackedCta
                  href={buildSmsHref()}
                  event={CONVERSION_EVENTS.TextClick}
                  className="font-semibold underline underline-offset-4 hover:text-gold transition-colors"
                >
                  Text us a photo of your window
                </TrackedCta>{" "}
                for honest feedback—no obligation.
              </p>
            </div>
          </div>
          <div className="absolute z-10 bottom-4 left-6 right-6 sm:left-10 sm:right-auto w-fit max-w-[calc(100%-3rem)] rounded-md bg-charcoal/85 px-4 py-2.5 text-white border border-white/10">
            <p className="text-xs font-medium leading-relaxed">
              Actual North Idaho installation by Luxe Window Works &middot; Custom Roman Shades
            </p>
          </div>
        </div>
      </section>

      {/* Trust banner */}
      <section className="bg-charcoal text-white py-5 border-t border-white/10">
        <div className="container-luxe">
          <div className="flex flex-wrap items-center justify-center gap-x-5 lg:gap-x-7 gap-y-3 text-sm lg:text-[15px]">
            <span className="text-warm-gray-300">Headquartered in Post Falls, ID</span>
            <span className="hidden md:inline text-warm-gray-600">|</span>
            <span className="text-warm-gray-300">{BUSINESS.experience}</span>
            <span className="hidden md:inline text-warm-gray-600">|</span>
            <span className="text-warm-gray-300">{BUSINESS.guarantee}</span>
            <span className="hidden md:inline text-warm-gray-600">|</span>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <StarIcon key={i} />
                ))}
              </div>
              <span className="text-warm-gray-300">
                {BUSINESS.google.rating.toFixed(1)} Google Rating ({BUSINESS.google.reviewCount} Reviews)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL #2: Problem-first navigation (ahead of brand brochures!) */}
      <section id="find-your-solution" className="py-16 md:py-24 bg-cream scroll-mt-24">
        <div className="container-luxe">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-3">
              Blinds &middot; Shades &middot; Plantation Shutters &middot; Motorization
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-charcoal leading-tight">
              What Are You Trying to Solve?
            </h2>
            <p className="mt-4 text-lg text-warm-gray-600 leading-relaxed">
              Start with the room or window problem—we bring the right options to your house.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROBLEM_PATHS.map((path) => (
              <Link
                key={path.title}
                href={path.href}
                className="group bg-white rounded-2xl border border-warm-gray-200/60 overflow-hidden hover:shadow-lg hover:border-gold/30 transition-all flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-warm-gray-100">
                  <Image
                    src={path.image}
                    alt={path.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-serif text-lg font-semibold text-charcoal group-hover:text-gold-ink transition-colors leading-snug">
                    {path.title}
                  </h3>
                  <p className="mt-3 text-sm text-warm-gray-600 leading-relaxed flex-1">
                    {path.body}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-5 text-sm font-semibold text-charcoal group-hover:text-gold-ink transition-colors">
                    See options
                    <svg
                      className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products/shutters"
              className="rounded-full bg-white border border-warm-gray-200 hover:border-charcoal px-5 py-2.5 text-sm font-semibold text-charcoal transition-colors"
            >
              Plantation Shutters →
            </Link>
            <Link
              href="/products/roller-shades"
              className="rounded-full bg-white border border-warm-gray-200 hover:border-charcoal px-5 py-2.5 text-sm font-semibold text-charcoal transition-colors"
            >
              Roller Shades →
            </Link>
            <Link
              href="/products/roman-shades"
              className="rounded-full bg-white border border-warm-gray-200 hover:border-charcoal px-5 py-2.5 text-sm font-semibold text-charcoal transition-colors"
            >
              Roman Shades →
            </Link>
            <Link
              href="/products/exterior-solar-shades"
              className="rounded-full bg-white border border-warm-gray-200 hover:border-charcoal px-5 py-2.5 text-sm font-semibold text-charcoal transition-colors"
            >
              Exterior Patio Shades →
            </Link>
            <Link
              href="/products"
              className="rounded-full bg-charcoal hover:bg-black text-white px-6 py-2.5 text-sm font-semibold transition-colors"
            >
              View All Products →
            </Link>
          </div>
        </div>
      </section>

      {/* SCROLL #3: Why Smart Value Buyers Choose Luxe Over Big-Box & Retail Showrooms */}
      <section className="py-16 md:py-24 bg-warm-white">
        <div className="container-luxe max-w-5xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-3">
              Quality Products &middot; Honest Local Pricing
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal leading-tight">
              Better Than Big-Box Blinds. Smarter Than Paying Showroom Rent.
            </h2>
            <p className="mt-4 text-lg text-warm-gray-600 leading-relaxed">
              You shouldn&apos;t have to choose between flimsy store-cut vinyl blinds and overpriced retail showroom quotes. Because we operate out of Post Falls without retail storefront overhead, your budget goes into better products and careful installation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-warm-gray-200 bg-white p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-warm-gray-600">
                Big-Box &amp; Online DIY
              </p>
              <h3 className="mt-2 font-serif text-xl text-charcoal">
                Cheap Upfront, Short Lifespan
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-warm-gray-600 leading-relaxed">
                <li>&bull; Cut-down vinyl and entry-grade mechanisms that warp or snap in North Idaho sun</li>
                <li>&bull; If your measurement is off by 1/4 inch, you own the mistake</li>
                <li>&bull; No design help matching undertones, mount depth, or light gaps</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-warm-gray-200 bg-white p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-warm-gray-600">
                Retail Galleries &amp; Franchises
              </p>
              <h3 className="mt-2 font-serif text-xl text-charcoal">
                High Overhead &amp; Sales Games
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-warm-gray-600 leading-relaxed">
                <li>&bull; Retail storefront leases and franchise royalties baked into your quote</li>
                <li>&bull; Inflated list prices dressed up as &ldquo;40% off this week only&rdquo;</li>
                <li>&bull; Commissioned reps pushing one pricey brand for every room</li>
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-gold bg-cream p-7 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-ink">
                Luxe Window Works &middot; Post Falls Direct
              </p>
              <h3 className="mt-2 font-serif text-xl text-charcoal">
                Custom Quality, Smart Value
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-charcoal leading-relaxed">
                <li>
                  <strong className="text-gold-ink">✓</strong>{" "}
                  <strong>6 custom brands in one visit:</strong> Compare value-smart{" "}
                  <Link href="/blog/alta-vs-hunter-douglas" className="underline underline-offset-2 hover:text-gold-ink">
                    Alta
                  </Link>{" "}
                  &amp;{" "}
                  <Link href="/products/norman" className="underline underline-offset-2 hover:text-gold-ink">
                    Norman
                  </Link>{" "}
                  side-by-side with{" "}
                  <Link href="/products/hunter-douglas" className="underline underline-offset-2 hover:text-gold-ink">
                    Hunter Douglas
                  </Link>
                </li>
                <li>
                  <strong className="text-gold-ink">✓</strong>{" "}
                  <strong>Room-by-room budget strategy:</strong> Splurge on main living spaces, save 25–35% on bedrooms
                </li>
                <li>
                  <strong className="text-gold-ink">✓</strong>{" "}
                  <strong>One honest written price</strong> + our Lifetime Installation Guarantee
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL #4: Founder specialist proof + Featured testimonial */}
      <section className="pb-16 md:pb-20 bg-warm-white">
        <div className="container-luxe max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] gap-8 lg:gap-12 items-center bg-cream rounded-3xl border border-warm-gray-200/70 p-6 sm:p-10">
            <div className="mx-auto w-48 sm:w-56 md:w-full">
              <Image
                src="/images/mark-photo.webp"
                alt="Mark Abplanalp, Owner of Luxe Window Works in Post Falls, ID — 24 Years in Window Treatments"
                width={600}
                height={700}
                sizes="(min-width: 768px) 300px, 224px"
                className="rounded-2xl object-cover w-full shadow-sm"
              />
            </div>
            <div>
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <StarIcon key={i} />
                ))}
                <span className="ml-2 text-xs font-semibold uppercase tracking-widest text-gold-ink">
                  Independent &amp; Locally Based &middot; Not a Franchise
                </span>
              </div>
              <blockquote className="font-serif text-2xl sm:text-3xl text-charcoal leading-snug italic">
                &ldquo;His design recommendation proved to be perfect.&rdquo;
              </blockquote>
              <p className="mt-2 text-sm text-warm-gray-600 font-medium">
                — Brad G., Verified North Idaho Google Review
              </p>
              <p className="mt-4 text-warm-gray-700 leading-relaxed">
                Founded by <strong className="text-charcoal">Mark Abplanalp</strong>{" "}
                (in window treatments since 2002), Luxe Window Works is based right here in{" "}
                <strong className="text-charcoal">Post Falls</strong>{" "}
                and serves homeowners across Coeur d&rsquo;Alene, Hayden, Rathdrum, and Sandpoint. Whether you need durable faux-wood blinds for three bedrooms, Norman Woodlore plantation shutters, or motorized shades for a tall lake-view great room, we handle every detail—from bringing samples to your windows to precision laser measuring and our Lifetime Installation Guarantee.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <TrackedCta
                  href={buildSmsHref()}
                  event={CONVERSION_EVENTS.TextClick}
                  className="inline-flex items-center justify-center rounded-full bg-charcoal hover:bg-black text-white px-5 py-3 text-sm font-semibold transition-colors"
                >
                  Text a Window Photo
                </TrackedCta>
                <TrackedCta
                  href={BUSINESS.phoneHref}
                  event={CONVERSION_EVENTS.PhoneClick}
                  className="inline-flex items-center justify-center rounded-full border border-charcoal text-charcoal hover:bg-charcoal hover:text-white px-5 py-3 text-sm font-semibold transition-colors"
                >
                  Call {BUSINESS.phone}
                </TrackedCta>
                <Link
                  href="/about"
                  className="inline-block px-2 py-2 text-sm font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink transition-colors"
                >
                  Meet Mark &amp; how we work →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL #5: On-page 15-Second Quick Quote Form */}
      <InlineQuickQuote market="north-idaho" />

      {/* SCROLL #6: Process with real Luxe installation photography */}
      <section className="py-20 md:py-24 bg-warm-white">
        <div className="container-luxe">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-charcoal leading-tight">
              A Simpler Way to Buy Blinds, Shades &amp; Shutters
            </h2>
            <p className="mt-4 text-lg text-warm-gray-600 leading-relaxed">
              Personal guidance from your first look at samples to final installation—built around your windows and the budget you want to stay comfortable in.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {PROCESS_STEPS.map((step, i) => (
              <div
                key={step.title}
                className="group bg-white rounded-2xl border border-warm-gray-200/60 shadow-sm overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-warm-gray-100">
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(min-width: 768px) 33vw, 100vw"
                  />
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <div className="w-10 h-10 bg-gold/10 rounded-full flex items-center justify-center mb-5">
                    <span className="font-serif text-lg text-gold-ink font-semibold">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl text-charcoal leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-warm-gray-600 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SCROLL #7: Customer reviews */}
      <section className="py-20 md:py-24 bg-cream">
        <div className="container-luxe">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-gold-ink font-medium text-sm uppercase tracking-widest mb-4">
              5.0 ★ Across {BUSINESS.google.reviewCount} Google Reviews
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-charcoal leading-tight">
              Why North Idaho Homeowners Recommend Luxe
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REVIEWS.map((review, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl p-8 border border-warm-gray-200/60 shadow-sm ${
                  i === 0 ? "md:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(review.rating)].map((_, j) => (
                    <StarIcon key={j} />
                  ))}
                </div>
                <p className="text-charcoal leading-relaxed text-[15px]">
                  &ldquo;{review.text}&rdquo;
                </p>
                <p className="mt-4 text-sm text-warm-gray-600 font-medium">
                  — {review.author}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <a
              href={BUSINESS.google.mapsUrl}
              target="_blank"
              rel="noopener nofollow"
              className="inline-flex items-center gap-2 text-charcoal hover:text-gold-ink font-medium transition-colors group"
            >
              <span className="flex">
                {[...Array(5)].map((_, i) => (
                  <StarIcon key={i} />
                ))}
              </span>
              Read all {BUSINESS.google.reviewCount} reviews on Google
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* SCROLL #8: Pure 100% North Idaho Service Areas */}
      <section className="py-16 md:py-20 bg-warm-white">
        <div className="container-luxe max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-3">
              100% Local North Idaho Service
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-charcoal leading-tight">
              Based in Post Falls &middot; Serving Kootenai &amp; Bonner County
            </h2>
            <p className="mt-4 text-warm-gray-600 text-base md:text-lg leading-relaxed">
              We bring our mobile sample library directly to homes throughout Post Falls, Coeur d&apos;Alene, Hayden, Rathdrum, Sandpoint, and surrounding North Idaho communities.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SERVICE_AREAS.map((area) => (
              <Link
                key={area.slug}
                href={`/areas/${area.slug}`}
                className="group bg-cream/70 hover:bg-charcoal border border-warm-gray-200 rounded-2xl p-5 text-center transition-all hover:shadow-md"
              >
                <p className="font-serif text-lg font-semibold text-charcoal group-hover:text-white transition-colors">
                  {area.name}, ID
                </p>
                <p className="mt-1.5 text-xs text-warm-gray-600 group-hover:text-warm-gray-300 leading-relaxed">
                  Local blinds, shades &amp; shutters →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brand collections below the fold: Norman, TWO, and Hunter Douglas */}
      <section className="py-12 bg-cream border-t border-warm-gray-200">
        <div className="container-luxe max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-warm-gray-200 p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink">
                Norman Partner Since 2009
              </p>
              <h2 className="mt-2 font-serif text-2xl text-charcoal">
                Norman® Woodlore &amp; Normandy Shutters &amp; Blinds
              </h2>
              <p className="mt-3 text-sm text-warm-gray-600 leading-relaxed">
                Moisture-tough Woodlore® Plus composite shutters, prescription-dried Normandy® hardwood shutters, SmartPrivacy® blinds, and Portrait™ honeycomb shades—custom built for North Idaho freeze-thaw winters.
              </p>
            </div>
            <Link
              href="/products/norman"
              className="mt-6 inline-block text-sm font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink"
            >
              Explore Norman Shutters &amp; Blinds →
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-warm-gray-200 p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink">
                Indoor &amp; 4-Season Outdoor Living
              </p>
              <h2 className="mt-2 font-serif text-2xl text-charcoal">
                TWO Shutters, Shades &amp; Weatherwell Elite
              </h2>
              <p className="mt-3 text-sm text-warm-gray-600 leading-relaxed">
                Interior hardwood and polyresin shutters, Colourvue roller shades, Shadesol patio shades, and lockable Weatherwell Elite aluminum shutters for covered North Idaho decks and patios.
              </p>
            </div>
            <Link
              href="/products/two"
              className="mt-6 inline-block text-sm font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink"
            >
              Explore the TWO Collection →
            </Link>
          </div>
        </div>
      </section>

      <HunterDouglasFeature />

      {/* FAQ */}
      <section className="py-16 md:py-20 bg-cream">
        <div className="container-luxe max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-charcoal">
              Frequently Asked Questions
            </h2>
          </div>
          <dl className="space-y-8">
            {HOMEPAGE_FAQS.map((f) => (
              <div key={f.question}>
                <dt className="font-serif text-lg md:text-xl text-charcoal leading-snug">
                  {f.question}
                </dt>
                <dd className="mt-2 text-base md:text-lg text-warm-gray-600 leading-relaxed">
                  {f.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Final consultation invitation */}
      <section className="py-20 md:py-28 bg-charcoal text-white">
        <div className="container-luxe text-center max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl leading-tight">
            Ready to Compare Options in Your Own Light?
          </h2>
          <p className="mt-6 text-lg text-warm-gray-300 leading-relaxed">
            Custom blinds, shades, and shutters without showroom markup. Free in-home consultation across Post Falls, Coeur d&apos;Alene, Hayden, Rathdrum, and Sandpoint.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <TrackedCta
              href="/book"
              event={CONVERSION_EVENTS.ConsultCtaClick}
              className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-charcoal font-semibold px-8 py-4 rounded-full text-lg transition-all hover:shadow-lg"
            >
              Get a Free Quote or Consultation
            </TrackedCta>
            <TrackedCta
              href={BUSINESS.phoneHref}
              event={CONVERSION_EVENTS.PhoneClick}
              className="inline-flex items-center justify-center gap-2 border-2 border-white/70 hover:border-white hover:bg-white hover:text-charcoal text-white font-semibold px-8 py-4 rounded-full text-lg transition-all"
            >
              Call {BUSINESS.phone}
            </TrackedCta>
          </div>
          <p className="mt-5 text-sm text-warm-gray-300">
            Or{" "}
            <TrackedCta
              href={buildSmsHref()}
              event={CONVERSION_EVENTS.TextClick}
              className="font-semibold text-white underline underline-offset-4 hover:text-gold transition-colors"
            >
              text us a photo of your window
            </TrackedCta>{" "}
            at {BUSINESS.phone} for quick, no-pressure feedback.
          </p>
        </div>
      </section>
    </>
  );
}

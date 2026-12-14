import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import HdCategoryStrip from "@/components/HdCategoryStrip";
import { InlineQuickQuote } from "@/components/InlineQuickQuote";
import { JsonLd } from "@/components/JsonLd";
import NorthIdahoReviewsStrip from "@/components/NorthIdahoReviewsStrip";
import { TrackedCta } from "@/components/TrackedCta";
import { cityRef } from "@/lib/cities";
import { BUSINESS } from "@/lib/constants";
import { HUNTER_DOUGLAS } from "@/lib/hunter-douglas";
import {
  getHdCitySiblings,
  HD_CITY_CONFIGS,
  HD_INSTALLATION_GALLERY,
  HD_MOTORIZED_BEDROOM_IMAGE,
  type HdCitySlug,
} from "@/lib/hunter-douglas-city-data";
import { CUSTOM_WINDOW_TREATMENTS } from "@/lib/schema";
import { buildCitySmsHref } from "@/lib/sms";

function BookButton({
  children = "Book Your Free Consultation",
}: {
  children?: React.ReactNode;
}) {
  return (
    <TrackedCta
      href="/book"
      event="ConsultCtaClick"
      className="inline-block rounded-full bg-charcoal px-7 py-4 text-center font-semibold text-white hover:bg-black transition-colors"
    >
      {children}
    </TrackedCta>
  );
}

export function HunterDouglasCityPage({ slug }: { slug: HdCitySlug }) {
  const city = HD_CITY_CONFIGS[slug];
  const pageHref = `${BUSINESS.url}/hunter-douglas-${city.slug}`;
  const siblings = getHdCitySiblings(slug);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#webpage`,
              url: pageHref,
              name: `Hunter Douglas Window Treatments in ${city.cityName}`,
              description: city.description,
              isPartOf: { "@id": `${BUSINESS.url}/#website` },
              mainEntity: {
                "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#service`,
              },
              about: [
                { "@id": `${BUSINESS.url}/products/hunter-douglas#service` },
                { "@id": HUNTER_DOUGLAS["@id"] },
                cityRef(city.schemaCityName),
              ],
              spatialCoverage: cityRef(city.schemaCityName),
              breadcrumb: {
                "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#breadcrumb`,
              },
              hasPart: {
                "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#faq`,
              },
              primaryImageOfPage: {
                "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#primaryimage`,
              },
              inLanguage: "en-US",
            },
            {
              "@type": "Service",
              "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#service`,
              url: pageHref,
              name: `Hunter Douglas Window Treatments in ${city.cityName}`,
              serviceType: CUSTOM_WINDOW_TREATMENTS,
              brand: { "@id": HUNTER_DOUGLAS["@id"] },
              provider: { "@id": `${BUSINESS.url}/#business` },
              areaServed: cityRef(city.schemaCityName),
              description: city.description,
              mainEntityOfPage: {
                "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#webpage`,
              },
              offers: { "@id": `${BUSINESS.url}/#free-consultation-offer` },
            },
            {
              "@type": "ImageObject",
              "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#primaryimage`,
              contentUrl: `${BUSINESS.url}${city.heroImage}`,
              width: city.heroImageWidth,
              height: city.heroImageHeight,
              caption: city.heroImageCaption,
              creator: { "@id": `${BUSINESS.url}/#business` },
              creditText: "Luxe Window Works",
            },
            {
              "@type": "FAQPage",
              "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#faq`,
              isPartOf: {
                "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#webpage`,
              },
              mainEntity: city.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
            {
              "@type": "BreadcrumbList",
              "@id": `${BUSINESS.url}/hunter-douglas-${city.slug}#breadcrumb`,
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: BUSINESS.url },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: city.cityName,
                  item: `${BUSINESS.url}/areas/${city.slug}`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: "Hunter Douglas",
                  item: pageHref,
                },
              ],
            },
          ],
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: city.cityName, href: `/areas/${city.slug}` },
          { label: "Hunter Douglas" },
        ]}
      />

      {city.heroVariant === "split" ? (
        <section className="grid bg-cream lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-12 sm:px-10 sm:py-16 xl:px-16 xl:py-20">
            <p className="text-xs uppercase tracking-[.18em] text-warm-gray-700">
              Your authorized Hunter Douglas dealer
            </p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.1] text-charcoal sm:text-5xl xl:text-6xl">
              Hunter Douglas Window Treatments in {city.cityName}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-warm-gray-700">
              {city.heroIntro}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <TrackedCta
                href="#quick-quote"
                event="ConsultCtaClick"
                className="inline-block rounded-full bg-gold hover:bg-gold-dark px-7 py-4 text-center font-semibold text-charcoal transition-colors"
              >
                Get a Free Quote or Ballpark
              </TrackedCta>
              <TrackedCta
                href={BUSINESS.phoneHref}
                event="PhoneClick"
                className="inline-block rounded-full border-2 border-charcoal px-6 py-3.5 font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors"
              >
                Call {BUSINESS.phone}
              </TrackedCta>
              <TrackedCta
                href={buildCitySmsHref(city.cityName)}
                event="TextClick"
                className="font-semibold text-charcoal underline underline-offset-4 hover:text-gold-ink"
              >
                Text a Window Photo
              </TrackedCta>
            </div>
            <p className="mt-6 text-sm text-warm-gray-700">
              24 years of experience · Lifetime installation guarantee
            </p>
          </div>
          <div className="relative min-h-[300px] sm:min-h-[420px] lg:min-h-[640px]">
            <Image
              src={city.heroImage}
              alt={city.heroImageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center"
            />
          </div>
        </section>
      ) : (
        <section
          aria-label={`Hunter Douglas window treatments in ${city.cityName}`}
          className="bg-charcoal"
        >
          <div className="relative isolate w-full overflow-hidden">
            <Image
              src={city.heroImage}
              alt={city.heroImageAlt}
              fill
              priority
              sizes="100vw"
              quality={90}
              className="object-cover object-[35%_center] md:object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-black/35 md:bg-transparent md:bg-gradient-to-r md:from-black/60 md:via-black/20 md:to-transparent"
            />
            <div className="relative z-10 mx-auto flex min-h-[560px] max-w-[1440px] flex-col justify-center px-6 pt-16 pb-40 sm:px-10 md:min-h-[640px] md:pt-24 md:pb-36">
              <div className="max-w-2xl text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.55)]">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-white/90">
                  Hunter Douglas · {city.cityName}, Idaho
                </p>
                <h1 className="font-serif text-4xl leading-[1.1] text-white text-balance sm:text-5xl lg:text-6xl">
                  Hunter Douglas Window Treatments in {city.cityName}
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-white sm:text-lg">
                  {city.heroIntro}
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <TrackedCta
                    href="#quick-quote"
                    event="ConsultCtaClick"
                    className="inline-flex items-center justify-center rounded-full bg-gold px-7 py-4 font-semibold text-charcoal [text-shadow:none] hover:bg-gold-dark transition-colors"
                  >
                    Get a Free Quote or Ballpark
                  </TrackedCta>
                  <TrackedCta
                    href={BUSINESS.phoneHref}
                    event="PhoneClick"
                    className="inline-flex items-center justify-center rounded-full border-2 border-white bg-black/30 px-6 py-3.5 font-semibold text-white [text-shadow:none] hover:bg-white hover:text-charcoal transition-colors"
                  >
                    Call {BUSINESS.phone}
                  </TrackedCta>
                  <TrackedCta
                    href={buildCitySmsHref(city.cityName)}
                    event="TextClick"
                    className="px-2 py-2 font-semibold text-white underline underline-offset-4 hover:text-gold"
                  >
                    Text a Window Photo
                  </TrackedCta>
                </div>
                <p className="mt-6 text-sm text-white/85">
                  24 years of experience · Lifetime installation guarantee
                </p>
              </div>
            </div>
            <div className="absolute bottom-5 left-6 right-6 z-10 w-fit max-w-[calc(100%-3rem)] rounded-md bg-charcoal/80 px-4 py-3 text-white sm:left-10 sm:right-auto">
              <Image
                src="/images/brands/hunter-douglas-white-horizontal.png"
                alt="Hunter Douglas"
                width={2048}
                height={295}
                className="h-auto w-[180px] sm:w-[220px]"
                sizes="(min-width: 640px) 220px, 180px"
              />
              <p className="mt-2 text-[11px] leading-relaxed sm:text-xs">
                Vignette® Roman Shades by Hunter Douglas
              </p>
              <p className="mt-1 text-[10px] text-white/80 sm:text-[11px]">
                An actual Luxe Window Works installation
              </p>
            </div>
          </div>
        </section>
      )}

      <section
        id="installations"
        className="container-luxe scroll-mt-24 py-14 md:py-20"
      >
        <div className="mb-8 max-w-2xl">
          <p className="text-xs uppercase tracking-[.18em] text-warm-gray-700">
            Our work, in real homes
          </p>
          <h2 className="mt-3 font-serif text-3xl text-charcoal sm:text-4xl">
            Hunter Douglas Installations
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-warm-gray-700">
            {city.installationsIntro}
          </p>
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
          <Image
            src={HD_MOTORIZED_BEDROOM_IMAGE}
            alt="Hunter Douglas shades on bedroom windows and French doors"
            width={1800}
            height={1350}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="w-full rounded-sm"
          />
          <div className="lg:pt-4">
            <h3 className="font-serif text-2xl text-charcoal sm:text-3xl">
              Light and privacy, at your fingertips.
            </h3>
            <p className="mt-5 leading-relaxed text-warm-gray-700">
              From morning light to evening privacy, motorized shades make
              changing the feel of a room simple. We’ll help you explore
              PowerView® automation for compatible Hunter Douglas treatments and
              choose controls that suit your routine.
            </p>
            <Link
              href="/blog/why-we-love-hunter-douglas-powerview-motorized-shades"
              className="mt-6 inline-block font-semibold underline underline-offset-4"
            >
              Explore PowerView with Luxe →
            </Link>
          </div>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {HD_INSTALLATION_GALLERY.map((p) => (
            <Image
              key={p.src}
              src={p.src}
              alt={p.alt}
              width={p.width}
              height={p.height}
              sizes="(min-width: 640px) 33vw, 100vw"
              className="aspect-[4/5] w-full rounded-sm object-cover"
            />
          ))}
        </div>
      </section>

      <section className="bg-charcoal py-14 text-white md:py-20">
        <div className="container-luxe">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[.18em] text-gold">
              {city.cityName}, we bring the samples to you
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
              Choose in the light you live in.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray-300">
              {city.inHomeIntro}
            </p>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              [
                "Compare samples",
                "See colors and textures alongside your floors, walls and furniture. Talk through privacy, glare and how much light you want in each room.",
              ],
              [
                "Get a tailored quote",
                "We measure your windows, check mounting details and compare your selected products and controls. You’ll know what is included before ordering.",
              ],
              [
                "Enjoy careful installation",
                "Luxe handles the fit, finishing details and operation of your new treatments, backed by our lifetime installation guarantee.",
              ],
            ].map(([title, text], i) => (
              <div key={title}>
                <p className="text-sm text-gold">0{i + 1}</p>
                <h3 className="mt-3 font-serif text-2xl">{title}</h3>
                <p className="mt-4 leading-relaxed text-warm-gray-300">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-luxe py-14 md:py-20">
        <div className="max-w-2xl">
          <h2 className="font-serif text-3xl text-charcoal sm:text-4xl">
            Start with what your room needs.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-warm-gray-700">
            You don’t need to choose a collection before we meet. These are a
            few starting points for your consultation.
          </p>
        </div>
        <div className="mt-9 grid gap-6 md:grid-cols-3">
          {city.collections.map((c) => (
            <article
              key={c.anchor}
              className="border border-warm-gray-200 bg-cream p-7"
            >
              <p className="text-sm text-warm-gray-700">{c.collection}</p>
              <h3 className="mt-3 font-serif text-2xl text-charcoal">
                {c.name}
              </h3>
              <p className="mt-4 leading-relaxed text-warm-gray-700">{c.text}</p>
              <Link
                href={`/products/hunter-douglas#${c.anchor}`}
                className="mt-6 inline-block font-semibold underline underline-offset-4"
              >
                Explore {c.collection} →
              </Link>
            </article>
          ))}
        </div>
        <p className="mt-8 text-warm-gray-700">
          Prefer roller shades, wood blinds or shutters?{" "}
          <Link
            href="/products/hunter-douglas#collections"
            className="font-semibold underline underline-offset-4"
          >
            Explore the full Hunter Douglas collection.
          </Link>
        </p>
      </section>

      <HdCategoryStrip />

      <section className="bg-cream py-14 md:py-20">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-3xl text-charcoal sm:text-4xl">
            Hunter Douglas pricing for your {city.pricingShortCity} home
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-warm-gray-700">
            Your window sizes, fabric, collection and controls determine the
            price. We’ll talk through your priorities, measure professionally
            and prepare a quote that includes installation.
          </p>
          <p className="mt-4 leading-relaxed text-warm-gray-700">
            {city.pricingSecondParagraph}
          </p>
          <div className="mt-7">
            <BookButton>Compare Options at Home</BookButton>
          </div>
        </div>
      </section>

      <NorthIdahoReviewsStrip />

      <InlineQuickQuote
        defaultCity={`${city.cityName}, ID`}
        contextLabel={city.cityName}
        contextKind="city"
        market="north-idaho"
      />

      <section className="container-luxe max-w-4xl py-14 md:py-20">
        <h2 className="mb-8 font-serif text-3xl text-charcoal sm:text-4xl">
          Your Hunter Douglas questions, answered.
        </h2>
        <dl className="divide-y divide-warm-gray-200">
          {city.faqs.map((f) => (
            <div key={f.question} className="py-5">
              <dt className="text-lg font-semibold text-charcoal">
                <h3>{f.question}</h3>
              </dt>
              <dd className="mt-3 leading-relaxed text-warm-gray-700">
                {f.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-cream py-14 text-center md:py-20">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-3xl text-charcoal sm:text-4xl">
            Let’s find the right light for your home.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-warm-gray-700">
            Book your free Hunter Douglas consultation in {city.cityName}. We’ll
            bring the samples and help you take the next step.
          </p>
          <div className="mt-8">
            <BookButton />
          </div>
          <p className="mt-5">
            <TrackedCta
              href={BUSINESS.phoneHref}
              event="PhoneClick"
              className="underline underline-offset-4"
            >
              Call {BUSINESS.phone}
            </TrackedCta>
          </p>
          <p className="mt-8 text-sm text-warm-gray-700">
            <Link
              href={`/areas/${city.slug}`}
              className="underline underline-offset-4"
            >
              More window treatment options in {city.cityName}
            </Link>
          </p>
          <p className="mt-4 text-sm text-warm-gray-700">
            Hunter Douglas in other North Idaho cities we serve:{" "}
            {siblings.map((s, i) => (
              <span key={s.href}>
                {i > 0 && " · "}
                <Link href={s.href} className="underline underline-offset-4">
                  {s.label}
                </Link>
              </span>
            ))}
          </p>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ConsultationExpect } from "@/components/ConsultationExpect";
import { InlineQuickQuote } from "@/components/InlineQuickQuote";
import { RelatedDecisionArticles } from "@/components/RelatedDecisionArticles";
import { ExteriorShadeOptions } from "@/components/ExteriorShadeOptions";
import { ProductBuyingGuide } from "@/components/ProductBuyingGuide";
import EastsideHdBlock from "@/components/EastsideHdBlock";
import { EASTSIDE_HD } from "@/lib/eastside-hd";
import UtahHdBlock from "@/components/UtahHdBlock";
import { UTAH_HD } from "@/lib/utah-hd";
import NorthIdahoHdBlock from "@/components/NorthIdahoHdBlock";
import { NORTH_IDAHO_HD } from "@/lib/north-idaho-hd";
import { CdaProductProof } from "@/components/CdaClientReviews";
import { TrackedCta } from "@/components/TrackedCta";
import { CONVERSION_EVENTS } from "@/lib/conversion-events";
import { PRODUCT_DECISION_ARTICLES } from "@/lib/article-pathways";
import { BUSINESS, SERVICE_AREAS } from "@/lib/constants";
import { buildProductSmsHref } from "@/lib/sms";
import { cityRef } from "@/lib/cities";
import { CUSTOM_WINDOW_TREATMENTS } from "@/lib/schema";
import { productPages } from "@/lib/product-data";
import type { ProductPageData, ProductVideo } from "@/lib/product-data";
import YoutubeEmbed from "@/components/YoutubeEmbed";
import { RelatedVideos } from "@/components/RelatedVideos";
import { videoRef, videosForService } from "@/lib/videos";

// The hero's secondary CTA points at the on-page pricing guide for every
// interior product. The instant estimator that used to sit here was retired
// in Oct 2026; every product is now quoted after a consultation.
const PRICING_GUIDANCE_LABELS: Record<string, string> = {
  blinds: "See Blinds Pricing Guidance",
  "cellular-shades": "See Cellular Shade Pricing Guidance",
  "solar-shades": "See Solar Shade Pricing Guidance",
  "roller-shades": "See Roller Shade Pricing Guidance",
  "banded-shades": "See Banded Shade Pricing Guidance",
  "roman-shades": "See Roman Shade Pricing Guidance",
  shutters: "See Shutter Pricing Guidance",
  motorization: "See Motorization Pricing Guidance",
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(productPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = productPages[slug];
  if (!product) return {};

  const pageUrl = `${BUSINESS.url}/products/${slug}`;
  const ogImageUrl = product.image
    ? `${BUSINESS.url}${product.image}`
    : product.video
      ? `https://img.youtube.com/vi/${product.video.youtubeId}/maxresdefault.jpg`
      : `${BUSINESS.url}/images/hero-modern-living.webp`;

  return {
    title: product.metaTitle,
    description: product.metaDescription,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: product.metaTitle,
      description: product.metaDescription,
      url: pageUrl,
      type: "website",
      images: [
        {
          url: ogImageUrl,
          alt: `${product.name} — ${BUSINESS.name}`,
        },
      ],
    },
  };
}

function buildVideoNode(pageUrl: string, video: ProductVideo) {
  return {
    "@type": "VideoObject",
    "@id": `${pageUrl}#${video.idSlug}`,
    name: video.title,
    description: video.description,
    thumbnailUrl: `https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`,
    uploadDate: video.uploadDate,
    duration: video.duration,
    embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
    publisher: { "@id": `${BUSINESS.url}/#business` },
  };
}

function ProductGraphSchema({ product, slug }: { product: ProductPageData; slug: string }) {
  const pageUrl = `${BUSINESS.url}/products/${slug}`;
  const ogImageUrl = product.image
    ? `${BUSINESS.url}${product.image}`
    : product.video
      ? `https://img.youtube.com/vi/${product.video.youtubeId}/maxresdefault.jpg`
      : `${BUSINESS.url}/images/hero-modern-living.webp`;

  const inlineVideoRefs = [
    ...(product.video ? [{ "@id": `${pageUrl}#${product.video.idSlug}` }] : []),
    ...(product.secondVideo ? [{ "@id": `${pageUrl}#${product.secondVideo.idSlug}` }] : []),
  ];
  const allSubjectVideos = [...videosForService(slug).map(videoRef), ...inlineVideoRefs];

  const webpageNode = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: product.metaTitle,
    description: product.metaDescription,
    isPartOf: { "@id": `${BUSINESS.url}/#website` },
    about: { "@id": `${BUSINESS.url}/#business` },
    mainEntity: { "@id": `${pageUrl}#service` },
    breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: ogImageUrl,
    },
    inLanguage: "en-US",
  };

  const breadcrumbNode = {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BUSINESS.url },
      { "@type": "ListItem", position: 2, name: "Products", item: `${BUSINESS.url}/products` },
      { "@type": "ListItem", position: 3, name: product.name, item: pageUrl },
    ],
  };

  const serviceNode = {
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: `Custom ${product.name} Service`,
    serviceType: CUSTOM_WINDOW_TREATMENTS,
    provider: { "@id": `${BUSINESS.url}/#business` },
    ...(allSubjectVideos.length ? { subjectOf: allSubjectVideos } : {}),
    areaServed: SERVICE_AREAS.filter((area) => area.state === "ID").map((area) => cityRef(area.name)),
    description:
      `${product.name} for your home — consultation, product guidance, ` +
      `measurement, custom order, and professional installation by ` +
      `${BUSINESS.name}, backed by the ${BUSINESS.guarantee}. ${product.solution}`,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".product-subheadline"],
    },
  };

  const faqNode = {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    isPartOf: { "@id": `${pageUrl}#webpage` },
    mainEntity: product.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          webpageNode,
          breadcrumbNode,
          serviceNode,
          faqNode,
          ...(product.video ? [buildVideoNode(pageUrl, product.video)] : []),
          ...(product.secondVideo ? [buildVideoNode(pageUrl, product.secondVideo)] : []),
        ],
      }}
    />
  );
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = productPages[slug];
  if (!product) notFound();
  const isExterior = slug === "exterior-solar-shades";
  // The one Eastside connection these pages carry (Mark's routing rule,
  // Oct 17 2026): a Hunter Douglas only block linking to the HD page,
  // the /eastside overview and the six HD city pages. Undefined for
  // categories with no Hunter Douglas line, which render exactly as before.
  const eastsideHd = EASTSIDE_HD[slug];
  // The Utah twin of the block above (added Nov 4, 2026): a Hunter
  // Douglas block linking to the /utah overview and the eight HD city
  // pages, rendered at the same placements so both markets sit together.
  const utahHd = UTAH_HD[slug];
  // The North Idaho twin of the blocks above (added Nov 4, 2026): a
  // Hunter Douglas block linking to the five North Idaho HD city pages,
  // rendered at the same placements so all three markets sit together.
  // Copy differs deliberately: Luxe installs in North Idaho, so the
  // lifetime installation guarantee applies here.
  const northIdahoHd = NORTH_IDAHO_HD[slug];

  return (
    <>
      <ProductGraphSchema product={product} slug={slug} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name },
        ]}
      />

      {/* Hero */}
      <section className="bg-cream pb-16 md:pb-24">
        <div className="container-luxe max-w-4xl">
          <p className="text-gold-ink font-medium text-sm uppercase tracking-widest mb-4">
            {product.name}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-charcoal leading-tight text-balance">
            {product.headline}
          </h1>
          <p className="product-subheadline mt-6 text-lg md:text-xl text-warm-gray-600 leading-relaxed">
            {product.subheadline}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <TrackedCta
              href="#quick-quote"
              event={CONVERSION_EVENTS.ProductCtaClick}
              className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-charcoal font-semibold px-8 py-4 rounded-full text-lg transition-all hover:shadow-lg"
            >
              {isExterior ? "Request an Exterior Shade Quote" : "Get a Quick Quote or Ballpark"}
            </TrackedCta>
            <Link href={isExterior ? "#exterior-options" : "#pricing-guide"} className="inline-flex items-center justify-center gap-2 bg-charcoal hover:bg-warm-gray-800 text-white font-semibold px-8 py-4 rounded-full text-lg transition-all hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
              {isExterior ? "Compare Exterior Shade Options" : PRICING_GUIDANCE_LABELS[slug] ?? "See Pricing Guidance"} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="mt-4 text-sm text-warm-gray-600">{isExterior ? "Exterior shades receive a project-specific quote after we review the opening, fabric, mounting, and controls. The consultation is free; your project quote includes professional measuring and installation." : slug === "shutters" ? "Shutters are quoted after we confirm your windows, frames, materials, and panel layout. Professional measuring and installation included." : "Priced for your home after we confirm your windows, fabrics, and operating choices during a free in-home consultation. Professional measuring and installation included."}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-charcoal">
            <TrackedCta href={BUSINESS.phoneHref} event={CONVERSION_EVENTS.PhoneClick} className="font-semibold underline underline-offset-4 hover:text-gold-ink">Call {BUSINESS.phone}</TrackedCta>
            <span className="text-warm-gray-600" aria-hidden="true">&middot;</span>
            <TrackedCta href={buildProductSmsHref(product.name)} event={CONVERSION_EVENTS.TextClick} className="font-semibold underline underline-offset-4 hover:text-gold-ink">Text a Window Photo for Quick Feedback</TrackedCta>
          </div>
        </div>
      </section>

      {/* Product image or video */}
      <section className="container-luxe -mt-4 mb-16">
        {product.heroVideo ? (
          /* Square, and capped narrower than the image hero, because the clip
             is 720x720 and the motion that matters — the shade travelling up
             and down — happens at the top and bottom of frame. Forcing it into
             the 16:9 box the image hero uses would crop away the actual
             demonstration. */
          <div className="max-w-xl mx-auto relative aspect-square rounded-2xl overflow-hidden bg-warm-gray-100">
            <video
              className="absolute inset-0 w-full h-full object-cover"
              src={product.heroVideo.src}
              poster={product.heroVideo.poster}
              aria-label={product.heroVideo.label}
              /* muted and playsInline are both load-bearing: browsers block
                 autoplay with sound, and without playsInline iOS Safari takes
                 the video fullscreen instead of playing it in place. */
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
          </div>
        ) : product.video ? (
          <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden">
            <YoutubeEmbed videoId={product.video.youtubeId} title={product.video.title} />
          </div>
        ) : product.image ? (
          <div className="max-w-4xl mx-auto relative aspect-[16/9] rounded-2xl overflow-hidden">
            {/* sizes is required on a fill image. Without it Next assumes
                100vw and picks a variant for the wrong slot — this hero was
                being served a 675px file into an 896px box and upscaled by the
                browser. The container is capped by max-w-4xl at 896px, so say
                so. The gallery images below already do this correctly. */}
            <Image
              src={product.image}
              alt={`${product.name} — installed by Luxe Window Works`}
              fill
              className="object-cover"
              priority
              sizes="(min-width: 896px) 896px, 100vw"
            />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto aspect-[16/7] bg-warm-gray-200 rounded-2xl flex items-center justify-center">
            <div className="text-center p-8">
              <svg className="w-16 h-16 text-warm-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-warm-gray-700 text-sm font-medium">{product.name} — Professional photography</p>
              <p className="text-warm-gray-600 text-xs mt-1">Real installation photos to be added</p>
            </div>
          </div>
        )}
      </section>

      <ProductBuyingGuide guide={product.buyingGuide} productName={product.name} />

      {/* Beside the buying guide's Hunter Douglas mention, on the pages
          that have one. The remaining categories carry the block ahead of
          the final CTA below. */}
      {eastsideHd?.placement === "after-guide" && (
        <EastsideHdBlock data={eastsideHd} />
      )}
      {utahHd?.placement === "after-guide" && (
        <UtahHdBlock data={utahHd} />
      )}
      {northIdahoHd?.placement === "after-guide" && (
        <NorthIdahoHdBlock data={northIdahoHd} />
      )}

      <RelatedVideos videos={videosForService(slug)} />

      {/* The Problem */}
      <section className="py-16 md:py-20 bg-warm-white">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-6">
            The Problem
          </h2>
          <p className="text-warm-gray-600 leading-relaxed text-lg">
            {product.problem}
          </p>
        </div>
      </section>

      {/* The Solution */}
      <section className="py-16 md:py-20 bg-cream/50">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-6">
            The Solution
          </h2>
          <p className="text-warm-gray-600 leading-relaxed text-lg">
            {product.solution}
          </p>
        </div>
      </section>

      {isExterior && <ExteriorShadeOptions />}

      {/* Product-specific guidance or owner insight */}
      <section className="py-16 md:py-20 bg-warm-white">
        <div className="container-luxe max-w-3xl">
          <div className="bg-linen/60 border border-warm-gray-200/60 rounded-2xl p-8 md:p-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal">
                {isExterior ? "What We Check Before Recommending a System" : <>Installer&apos;s Insight</>}
              </h2>
            </div>
            <p className={`text-warm-gray-600 leading-relaxed text-[17px] ${isExterior ? "" : "italic"}`}>
              {isExterior ? product.expertInsight : <>“{product.expertInsight}”</>}
            </p>
          </div>
        </div>
      </section>

      {/* Features & Ideal For */}
      <section className="py-16 md:py-20 bg-cream/50">
        <div className="container-luxe max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Features */}
            <div>
              <h2 className="font-serif text-2xl text-charcoal mb-6">Key Features</h2>
              <ul className="space-y-3">
                {product.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-gold mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-warm-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Ideal For */}
            <div>
              <h2 className="font-serif text-2xl text-charcoal mb-6">Ideal For</h2>
              <ul className="space-y-3">
                {product.idealFor.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-gold mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span className="text-warm-gray-600">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Local Context */}
      <section className="py-16 md:py-20 bg-warm-white">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-6">
            {isExterior ? "Exterior Shades for Your Home" : `Why ${product.name} for Your Home`}
          </h2>
          <p className="text-warm-gray-600 leading-relaxed text-lg">
            {product.localContext}
          </p>
          {isExterior && <p className="mt-5 text-warm-gray-600 leading-relaxed">Explore our <Link href="/areas/coeur-d-alene" className="font-medium text-charcoal underline underline-offset-4 decoration-gold">window treatment service in Coeur d’Alene</Link> to compare options for the rest of your home.</p>}
        </div>
      </section>

      {/* Install gallery — only renders when product has gallery photos. */}
      {product.gallery && product.gallery.length > 0 && (
        <section className="py-16 md:py-20 bg-cream/50">
          <div className="container-luxe max-w-5xl">
            <div className="text-center mb-10">
              <p className="text-gold-ink font-medium text-sm uppercase tracking-widest mb-3">
                Real Work
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal">
                Recent {product.name} Installs
              </h2>
            </div>
            <div className={`grid gap-5 ${product.gallery.length === 1 ? "grid-cols-1 max-w-2xl mx-auto" : product.gallery.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3"}`}>
              {product.gallery.map((photo) => (
                <div
                  key={photo.src}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-warm-gray-100"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    sizes="(min-width: 768px) 50vw, 100vw"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Second video — only renders when a product has a secondVideo (currently motorization). */}
      {product.secondVideo && (
        <section className="py-16 md:py-20 bg-warm-white">
          <div className="container-luxe max-w-4xl">
            <h2 className="font-serif text-2xl sm:text-3xl text-charcoal text-center mb-8">
              See It in Action
            </h2>
            <div className="rounded-2xl overflow-hidden">
              <YoutubeEmbed
                videoId={product.secondVideo.youtubeId}
                title={product.secondVideo.title}
              />
            </div>
          </div>
        </section>
      )}

      <CdaProductProof slug={slug} />

      <RelatedDecisionArticles
        articles={PRODUCT_DECISION_ARTICLES[slug] ?? []}
      />

      <ConsultationExpect productName={product.name} outdoor={isExterior} />

      <InlineQuickQuote
        contextLabel={product.name}
        contextKind="product"
        market={isExterior ? "north-idaho" : "all"}
      />

      {/* FAQ */}
      <section className="py-16 md:py-20 bg-cream/50">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-8">
            Common Questions About {product.name}
          </h2>
          <div className="space-y-6">
            {product.faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 md:p-8 border border-warm-gray-200/60">
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-3">
                  {faq.question}
                </h3>
                <p className="text-warm-gray-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories with no buying guide carry the Eastside Hunter Douglas
          block here, ahead of the final CTA. */}
      {eastsideHd?.placement === "before-cta" && (
        <EastsideHdBlock data={eastsideHd} />
      )}
      {utahHd?.placement === "before-cta" && (
        <UtahHdBlock data={utahHd} />
      )}
      {northIdahoHd?.placement === "before-cta" && (
        <NorthIdahoHdBlock data={northIdahoHd} />
      )}

      {/* CTA */}
      <section className="py-20 md:py-28 bg-charcoal text-white">
        <div className="container-luxe text-center max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl sm:text-4xl leading-tight">
            {/* "Are" agreed with the plural product names and broke on the
                singular ones — "Ready to See If Motorization Are Right".
                This phrasing reads correctly for every entry in the set. */}
            Ready to See What {product.name} Can Do in Your Home?
          </h2>
          <p className="mt-6 text-lg text-warm-gray-300 leading-relaxed">
            Start with our free concierge consultation to get personalized recommendations,
            or call us directly to schedule a free in-home visit.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <TrackedCta
              href="/book"
              event={CONVERSION_EVENTS.ProductCtaClick}
              className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-charcoal font-semibold px-8 py-4 rounded-full text-lg transition-all hover:shadow-lg"
            >
              Book Your Free Consultation
            </TrackedCta>
            <TrackedCta
              href={BUSINESS.phoneHref}
              event={CONVERSION_EVENTS.PhoneClick}
              className="inline-flex items-center justify-center gap-2 border-2 border-warm-gray-600 text-white hover:border-white font-semibold px-8 py-4 rounded-full text-lg transition-all"
            >
              Call {BUSINESS.phone}
            </TrackedCta>
            <TrackedCta
              href={buildProductSmsHref(product.name)}
              event={CONVERSION_EVENTS.TextClick}
              className="px-3 py-2 font-semibold text-white underline underline-offset-4 hover:text-gold transition-colors text-base"
            >
              Text a Window Photo
            </TrackedCta>
          </div>
        </div>
      </section>
    </>
  );
}

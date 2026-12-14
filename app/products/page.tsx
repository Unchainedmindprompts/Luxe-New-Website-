import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import { InlineQuickQuote } from "@/components/InlineQuickQuote";
import { BUSINESS, DEFAULT_OG_IMAGE, PRODUCTS } from "@/lib/constants";
import { HD_URL } from "@/lib/hunter-douglas";
import { NORMAN_URL } from "@/lib/norman";
import { TWO_URL } from "@/lib/two";
import { productPages } from "@/lib/product-data";

/**
 * Same source as the homepage product cards: each category photo comes from
 * productPages.image, with the motorization YouTube thumbnail as fallback.
 */
function getProductCardImage(slug: string): string {
  const p = productPages[slug];
  if (p?.image) return p.image;
  if (p?.video) return `https://img.youtube.com/vi/${p.video.youtubeId}/maxresdefault.jpg`;
  return "/images/hero-modern-living.webp";
}

/**
 * The products hub.
 *
 * This page was missing, and its absence showed up in three places at once.
 * The header's "Products" dropdown pointed at /products/cellular-shades, the
 * breadcrumb on every product page did the same, and the BreadcrumbList schema
 * declared that the entity named "Products" *was* the cellular shades URL —
 * so the site was telling Google a category and one of its members were the
 * same thing. All three now resolve here.
 *
 * It also gives the category searches somewhere to land. "Window treatments"
 * and "window coverings" are how people name the whole category rather than a
 * specific product, and until now every page on the site answered to a single
 * product instead. And it gives the nine product pages a hub linking to all of
 * them, which they badly need: Search Console has them at average positions 21
 * to 57 largely because almost nothing pointed at them.
 */

const PAGE_URL = `${BUSINESS.url}/products`;

export const metadata: Metadata = {
  title: "Custom Blinds, Shades & Shutters in Post Falls & CDA | Luxe",
  description:
    "Every window covering we install — blinds, cellular shades, solar shades, roller shades, Roman shades, plantation shutters, and motorization. Custom measured and professionally installed across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint. Free in-home consultation.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Custom Blinds, Shades & Shutters in North Idaho | Luxe Window Works",
    description:
      "Blinds, shades, plantation shutters, and motorization — custom measured and installed across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint.",
    type: "website",
    url: PAGE_URL,
    images: [DEFAULT_OG_IMAGE],
  },
};

function ProductsHubSchema() {
  const aluminumUrl = `${BUSINESS.url}/products/aluminum-shutters`;
  const collectionPageSchema = {
    "@type": "CollectionPage",
    "@id": `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: "Window Treatments & Window Coverings — Luxe Window Works",
    description:
      "The full range of window treatments Luxe Window Works measures and installs across Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint, ID.",
    isPartOf: { "@id": `${BUSINESS.url}/#website` },
    about: { "@id": `${BUSINESS.url}/#business` },
    breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${BUSINESS.url}/share-image?v=20260924`,
      width: 1200,
      height: 630,
    },
    inLanguage: "en-US",
    hasPart: [
      { "@id": `${BUSINESS.url}/products/hunter-douglas#webpage` },
      { "@id": `${BUSINESS.url}/products/two#webpage` },
      { "@id": `${BUSINESS.url}/products/norman#webpage` },
      { "@id": `${aluminumUrl}#webpage` },
      ...PRODUCTS.map((p) => ({
        "@id": `${BUSINESS.url}/products/${p.slug}#webpage`,
      })),
    ],
    mainEntity: {
      "@type": "ItemList",
      name: "Window Treatments Installed by Luxe Window Works",
      numberOfItems: PRODUCTS.length + 4,
      itemListElement: [
        ...PRODUCTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          url: `${BUSINESS.url}/products/${p.slug}`,
          item: { "@id": `${BUSINESS.url}/products/${p.slug}#service` },
        })),
        {
          "@type": "ListItem",
          position: PRODUCTS.length + 1,
          name: "TWO Collection",
          url: TWO_URL,
          item: { "@id": `${BUSINESS.url}/products/two#webpage` },
        },
        {
          "@type": "ListItem",
          position: PRODUCTS.length + 2,
          name: "Hunter Douglas Collection",
          url: HD_URL,
          item: { "@id": `${BUSINESS.url}/products/hunter-douglas#webpage` },
        },
        {
          "@type": "ListItem",
          position: PRODUCTS.length + 3,
          name: "Norman Collection",
          url: NORMAN_URL,
          item: { "@id": `${BUSINESS.url}/products/norman#webpage` },
        },
        {
          "@type": "ListItem",
          position: PRODUCTS.length + 4,
          name: "Weatherwell Elite Aluminum Shutters",
          url: aluminumUrl,
          item: { "@id": `${aluminumUrl}#service` },
        },
      ],
    },
  };

  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${PAGE_URL}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BUSINESS.url },
      { "@type": "ListItem", position: 2, name: "Products", item: PAGE_URL },
    ],
  };

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [collectionPageSchema, breadcrumbSchema],
      }}
    />
  );
}

export default function ProductsHubPage() {
  return (
    <>
      <ProductsHubSchema />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />

      {/* Hero */}
      <section className="pt-20 md:pt-28 pb-12 md:pb-16 bg-warm-white">
        <div className="container-luxe max-w-3xl text-center">
          <p className="text-gold-ink font-medium text-sm uppercase tracking-widest mb-4">
            Products
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-charcoal leading-tight text-balance">
            Custom Blinds, Shades &amp; Plantation Shutters in North Idaho.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-warm-gray-600 leading-relaxed">
            Blinds, shades, plantation shutters, and motorization — every one
            custom measured to your actual window opening and installed by us,
            not dropped off in a box. Below is the full range, and what each one
            is genuinely good at.
          </p>
        </div>
      </section>

      {/* Product grid */}
      <section className="py-12 md:py-16 bg-cream">
        <div className="container-luxe max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRODUCTS.map((product) => (
              <Link
                key={product.slug}
                href={`/products/${product.slug}`}
                className="group flex flex-col bg-white rounded-2xl border border-warm-gray-200/60 overflow-hidden hover:shadow-lg hover:border-gold/30 transition-all"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-warm-gray-100">
                  <Image
                    src={getProductCardImage(product.slug)}
                    alt={`${product.name} — installed by Luxe Window Works`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(min-width: 768px) 45vw, 90vw"
                  />
                </div>
                <div className="p-6 sm:p-8 flex flex-col flex-1">
                  <h2 className="font-serif text-2xl text-charcoal group-hover:text-gold-ink transition-colors mb-3">
                    {product.name}
                  </h2>
                  <p className="text-warm-gray-600 leading-relaxed mb-6">
                    {product.shortDescription}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-charcoal group-hover:text-gold-ink transition-colors mt-auto">
                    See {product.name.toLowerCase()} details
                    <svg
                      className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Guidance — the honest answer to "which one do I need?" */}
      <section className="py-16 md:py-20 bg-warm-white">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-6">
            Not sure which one you need?
          </h2>
          <p className="text-warm-gray-600 leading-relaxed text-lg mb-4">
            Most people arrive knowing the problem, not the product — a room
            that bakes in the afternoon, a window you can&apos;t reach, a view
            you want to keep without the glare. That is the right way round.
            Describe the problem and the product follows from it.
          </p>
          <p className="text-warm-gray-600 leading-relaxed text-lg mb-4">
            The short version: <strong className="text-charcoal">cellular
            shades</strong> for heat and cold, <strong className="text-charcoal">
            solar shades</strong> for glare and views, <strong className="text-charcoal">
            plantation shutters</strong> when you want something permanent that
            adds value, <strong className="text-charcoal">blinds</strong> for
            precise everyday light control, and{" "}
            <strong className="text-charcoal">motorization</strong> on anything
            that is awkward to reach. Roller, Roman, and banded shades are
            mostly about the look you are after.
          </p>
          <p className="text-warm-gray-600 leading-relaxed text-lg">
            Still deciding?{" "}
            <Link href="/book" className="text-gold-ink underline underline-offset-4 hover:text-charcoal font-medium">
              Book a free in-home consultation
            </Link>{" "}
            and we&apos;ll bring samples to your windows, in your light.
          </p>
        </div>
      </section>

      <section className="container-luxe pt-8"><div className="bg-cream p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><p className="text-charcoal"><span className="font-semibold">Discover Hunter Douglas.</span> Beautiful fabrics, thoughtful light control and Luxe’s personal service.</p><Link href="/products/hunter-douglas" className="font-semibold text-charcoal underline underline-offset-4 shrink-0">Explore the Collection →</Link></div></section>
      <section className="container-luxe py-8"><div className="border-y border-warm-gray-200 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><p className="text-charcoal"><span className="font-semibold">Discover TWO.</span> Six product families of shutters, shades and automation.</p><Link href="/products/two" className="font-semibold text-charcoal underline underline-offset-4 shrink-0">Explore the TWO Collection →</Link></div></section>
      <section className="container-luxe pb-8"><div className="bg-cream p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><p className="text-charcoal"><span className="font-semibold">Discover Norman.</span> Normandy hardwood, Woodlore Plus composite, and InvisibleTilt shutters, from a Norman dealer since 2009.</p><Link href="/products/norman" className="font-semibold text-charcoal underline underline-offset-4 shrink-0">Explore the Norman Collection →</Link></div></section>

      {/* Where we install — ties the category page to the local pages */}
      <section className="py-16 md:py-20 bg-cream/50">
        <div className="container-luxe max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-6">
            Where we install
          </h2>
          <p className="text-warm-gray-600 leading-relaxed text-lg">
            Everything above is measured and installed directly by us across
            Post Falls, Coeur d&apos;Alene, Hayden, Rathdrum, and Sandpoint. Each community
            we serve has its own page covering what tends to work in that
            town&apos;s homes and climate. See them all on our{" "}
            <Link href="/areas" className="text-gold-ink underline underline-offset-4 hover:text-charcoal font-medium">
              service areas page
            </Link>
            .
          </p>
        </div>
      </section>

      <InlineQuickQuote market="all" />

      {/* CTA */}
      <section className="py-20 md:py-28 bg-charcoal text-white">
        <div className="container-luxe text-center max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl sm:text-4xl leading-tight">
            See them in your own windows, in your own light.
          </h2>
          <p className="mt-6 text-lg text-warm-gray-300 leading-relaxed">
            Samples look different on a showroom wall than they do on your
            window. We bring them to you — free, and with no obligation.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/book"
              className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-charcoal font-semibold px-8 py-4 rounded-full text-lg transition-all hover:shadow-lg"
            >
              Book a Free Consultation
            </a>
            <a
              href={BUSINESS.phoneHref}
              className="inline-flex items-center justify-center gap-2 border border-white/30 hover:bg-white/10 text-white font-medium px-8 py-4 rounded-full text-lg transition-colors"
            >
              Call {BUSINESS.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

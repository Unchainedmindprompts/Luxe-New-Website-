import { Metadata } from "next";
import { Suspense } from "react";

// Fully static: the post list comes from markdown read at build time.
export const dynamicParams = false;
import Link from "next/link";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BUSINESS } from "@/lib/constants";
import { getAllPosts, getReadingTime } from "@/lib/blog";

const PAGE_URL = `${BUSINESS.url}/blog`;
const DESCRIPTION = `Expert window treatment advice from ${BUSINESS.name}. Buying guides, product comparisons, and installation insights for homes in Post Falls, Coeur d'Alene, Hayden, Rathdrum, and Sandpoint, ID.`;

export const metadata: Metadata = {
  title: "Window Blinds, Shades & Shutters Buying Guides | North Idaho",
  description: DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Blog | Luxe Window Works",
    description: DESCRIPTION,
    url: PAGE_URL,
    type: "website",
    images: [
      {
        url: `${BUSINESS.url}/images/area-hero-living-room.webp`,
        width: 1200,
        height: 960,
        alt: "Sunlit living room with sheer horizontal shades across floor-to-ceiling windows",
      },
    ],
  },
};

function BlogListSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            "@id": `${PAGE_URL}#webpage`,
            url: PAGE_URL,
            name: "Blog | Window Treatment Tips & Guides",
            description: DESCRIPTION,
            isPartOf: { "@id": `${BUSINESS.url}/#website` },
            about: { "@id": `${BUSINESS.url}/#business` },
            mainEntity: { "@id": `${PAGE_URL}` },
            breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: `${BUSINESS.url}/images/area-hero-living-room.webp`,
              width: 1200,
              height: 960,
            },
            inLanguage: "en-US",
          },
          {
            "@type": "Blog",
            "@id": `${PAGE_URL}`,
            name: "Luxe Window Works Blog",
            description:
              "Expert window treatment advice, buying guides, and design inspiration from 24 years of hands-on experience — by Mark Abplanalp, owner of Luxe Window Works.",
            url: PAGE_URL,
            inLanguage: "en-US",
            author: { "@id": `${BUSINESS.url}/#owner` },
            publisher: { "@id": `${BUSINESS.url}/#business` },
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${PAGE_URL}#breadcrumb`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: BUSINESS.url },
              { "@type": "ListItem", position: 2, name: "Blog", item: PAGE_URL },
            ],
          },
        ],
      }}
    />
  );
}

async function PostGrid() {
  const posts = await getAllPosts();

  if (posts.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-warm-white">
        <div className="container-luxe text-center text-warm-gray-600">
          No posts yet — check back soon.
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-warm-white">
      <div className="container-luxe">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl overflow-hidden border border-warm-gray-200/60 hover:border-gold/40 hover:shadow-lg transition-all duration-300"
            >
              {/* Image */}
              {post.featuredImage ? (
                <div className="relative aspect-[16/10] overflow-hidden bg-cream">
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              ) : (
                <div className="aspect-[16/10] bg-cream flex items-center justify-center">
                  <svg className="w-12 h-12 text-warm-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                </div>
              )}

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <time
                    className="text-warm-gray-600 text-sm"
                    dateTime={post.date}
                  >
                    {new Date(post.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </time>
                  <span className="text-warm-gray-300">·</span>
                  <span className="text-warm-gray-600 text-sm">
                    {getReadingTime(post.wordCount)}
                  </span>
                </div>
                <h2 className="font-serif text-lg text-charcoal leading-snug group-hover:text-gold-ink transition-colors line-clamp-3">
                  {post.title}
                </h2>
                <p className="mt-3 text-warm-gray-600 text-sm leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function PostGridSkeleton() {
  return (
    <section className="py-16 md:py-24 bg-warm-white">
      <div className="container-luxe">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-warm-gray-200/60 animate-pulse">
              <div className="aspect-[16/10] bg-cream" />
              <div className="p-6">
                <div className="h-3 bg-warm-gray-200 rounded w-1/2 mb-4" />
                <div className="h-4 bg-warm-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-warm-gray-200 rounded w-4/5 mb-4" />
                <div className="h-3 bg-warm-gray-200 rounded w-full mb-1" />
                <div className="h-3 bg-warm-gray-200 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function BlogPage() {
  return (
    <>
      <BlogListSchema />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog" },
        ]}
      />

      {/* Hero — renders immediately before the DB query completes */}
      <section className="relative pt-24 md:pt-32 pb-12 md:pb-16 overflow-hidden min-h-[350px] md:min-h-[400px] flex items-center">
        {/* Same photo as the service area pages, but positioned at 70% rather
            than their 82%: this hero is 400px tall against their 500px, so the
            vertical crop is tighter and 82% would clip the top of the woman's
            head. Right-anchored under sm, where the crop flips to horizontal
            and a centred cover loses the figures entirely. */}
        <Image
          src="/images/area-hero-living-room.webp"
          alt="Sunlit living room with sheer horizontal shades across floor-to-ceiling windows, a woman and child reading on the sofa"
          fill
          className="object-cover object-[right_center] sm:object-[center_70%]"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-charcoal/55" />
        <div className="container-luxe relative max-w-4xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
            Window Treatment Insights
          </h1>
          <p className="mt-4 text-lg text-warm-gray-200 leading-relaxed">
            Expert advice, buying guides, and design inspiration from 24 years
            of hands-on window treatment experience.
          </p>
        </div>
      </section>

      {/* Post grid stays inside Suspense so the hero paints first */}
      <Suspense fallback={<PostGridSkeleton />}>
        <PostGrid />
      </Suspense>

      {/* CTA */}
      <section className="py-16 bg-cream">
        <div className="container-luxe text-center max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mb-4">
            Have Questions About Your Windows?
          </h2>
          <p className="text-warm-gray-600 mb-8">
            Based in Post Falls, we offer free in-home consultations across Post Falls, Coeur d&apos;Alene, Hayden, Rathdrum, and Sandpoint.
            Get personalized advice for your specific windows.
          </p>
          <Link
            href="/book"
            className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-charcoal font-semibold px-8 py-4 rounded-full text-lg transition-all hover:shadow-lg"
          >
            Get Personalized Advice Now
          </Link>
        </div>
      </section>
    </>
  );
}

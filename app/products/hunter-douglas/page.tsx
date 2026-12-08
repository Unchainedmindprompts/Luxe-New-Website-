import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RelatedDecisionArticles } from "@/components/RelatedDecisionArticles";
import { InlineQuickQuote } from "@/components/InlineQuickQuote";
import Breadcrumbs from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrackedCta } from "@/components/TrackedCta";
import { BUSINESS, SERVICE_AREAS } from "@/lib/constants";
import { buildProductSmsHref } from "@/lib/sms";
import { cityRef } from "@/lib/cities";
import { HD_CATEGORIES, HD_FAQS, HD_URL, HUNTER_DOUGLAS } from "@/lib/hunter-douglas";
import { RelatedVideos } from "@/components/RelatedVideos";
import { videoRef, videosForService } from "@/lib/videos";

const HD_PAGE = `${BUSINESS.url}/products/hunter-douglas`;

export const metadata: Metadata = {
  title: "Hunter Douglas Collections | Luxe Window Works",
  description: "Explore Hunter Douglas shades, blinds, shutters, drapery and PowerView automation with Luxe Window Works. Free in-home consultations, custom measurements and installation in North Idaho, on Seattle's Eastside, and in the Salt Lake area.",
  alternates: { canonical: HD_URL },
  openGraph: { title: "Discover Hunter Douglas | Luxe Window Works", description: "Beautiful light. Personal service. Explore Hunter Douglas with your Hunter Douglas dealer.", url: HD_URL, images: [{ url: `${BUSINESS.url}/images/luxe-completed-installation.webp`, width: 2048, height: 1152, alt: "Hunter Douglas Vignette Roman Shades installed by Luxe Window Works" }] },
};

export default function HunterDouglasPage() {
  const videos = videosForService("hunter-douglas");
  return <>
    <JsonLd data={{ "@context": "https://schema.org", "@graph": [
      { "@type": "CollectionPage", "@id": `${HD_PAGE}#webpage`, url: HD_URL, name: "Hunter Douglas Collections", description: metadata.description, isPartOf: { "@id": `${BUSINESS.url}/#website` }, about: [{ "@id": HUNTER_DOUGLAS["@id"] }, { "@id": `${HD_PAGE}#service` }], breadcrumb: { "@id": `${HD_PAGE}#breadcrumb` }, primaryImageOfPage: { "@type": "ImageObject", url: `${BUSINESS.url}/images/luxe-completed-installation.webp`, width: 2048, height: 1152 }, mainEntity: { "@type": "ItemList", name: "Hunter Douglas Product Categories", numberOfItems: HD_CATEGORIES.length, itemListElement: HD_CATEGORIES.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: `${HD_PAGE}#${p.id}` })) } },
      { "@type": "Service", "@id": `${HD_PAGE}#service`, url: HD_URL, name: "Hunter Douglas Consultation and Installation", serviceType: "Custom Window Treatments", brand: { "@id": HUNTER_DOUGLAS["@id"] }, provider: { "@id": `${BUSINESS.url}/#business` }, areaServed: SERVICE_AREAS.map(a => cityRef(a.name)), description: "In-home Hunter Douglas product guidance, professional measurements and installation in North Idaho, on Seattle's Eastside, and in the Salt Lake area.", mainEntityOfPage: { "@id": `${HD_PAGE}#webpage` }, subjectOf: videos.map(videoRef) },
      { "@type": "FAQPage", "@id": `${HD_PAGE}#faq`, isPartOf: { "@id": `${HD_PAGE}#webpage` }, mainEntity: HD_FAQS.map(f => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) },
      { "@type": "BreadcrumbList", "@id": `${HD_PAGE}#breadcrumb`, itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: BUSINESS.url }, { "@type": "ListItem", position: 2, name: "Products", item: `${BUSINESS.url}/products` }, { "@type": "ListItem", position: 3, name: "Hunter Douglas", item: HD_URL }] },
    ] }} />
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: "Hunter Douglas" }]} />
    <section className="bg-cream grid lg:grid-cols-2">
      <div className="px-6 sm:px-10 lg:px-14 xl:px-20 py-12 sm:py-16 lg:py-20 flex flex-col justify-center">
        <p className="text-xs uppercase tracking-[.18em] text-warm-gray-700">Your Hunter Douglas dealer</p>
        <h1 className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-[1.08] text-charcoal mt-5">Hunter Douglas.<br /><span className="text-warm-gray-700">The personal<br className="hidden xl:block" /> touch of Luxe.</span></h1>
        <p className="mt-7 text-lg text-warm-gray-700 leading-relaxed max-w-xl">The morning light. The view you love. The privacy you need at the end of the day. Let’s find the Hunter Douglas window treatments that make your home feel right.</p>
        <div className="mt-8 flex flex-wrap items-center gap-4"><a href="#quick-quote" className="rounded-full bg-gold hover:bg-gold-dark text-charcoal px-7 py-4 font-semibold transition-colors">Get a Free Quote or Ballpark</a><a href="#collections" className="px-2 py-4 font-semibold text-charcoal underline underline-offset-4">Explore the collection ↓</a></div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-charcoal"><TrackedCta href={BUSINESS.phoneHref} event="PhoneClick" className="font-semibold underline underline-offset-4 hover:text-gold-ink">Call {BUSINESS.phone}</TrackedCta><span className="text-warm-gray-600" aria-hidden="true">&middot;</span><TrackedCta href={buildProductSmsHref("Hunter Douglas window treatments")} event="TextClick" className="font-semibold underline underline-offset-4 hover:text-gold-ink">Text a Window Photo</TrackedCta></div>
      </div>
      <figure className="relative min-h-[340px] sm:min-h-[460px] lg:min-h-[640px]">
        <Image src="/images/luxe-completed-installation.webp" alt="Luxe Window Works installation of Hunter Douglas Vignette Roman Shades in a timber-beamed living room" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[65%_center]" />
        <figcaption className="absolute left-5 right-5 bottom-5 w-fit max-w-[calc(100%-2.5rem)] bg-charcoal/85 text-white rounded-md p-4"><Image src="/images/brands/hunter-douglas-white-horizontal.png" alt="Hunter Douglas" width={2048} height={295} className="w-[190px] h-auto" sizes="190px" /><p className="mt-2 text-xs">Vignette® · An actual Luxe installation</p></figcaption>
      </figure>
    </section>
    <section className="container-luxe py-14 md:py-20 text-center max-w-3xl"><p className="uppercase tracking-[.18em] text-xs text-warm-gray-700">Beautiful windows begin with a conversation</p><h2 className="font-serif text-3xl sm:text-4xl text-charcoal mt-4">See the possibilities.<br />Then see them in your home.</h2><p className="mt-6 text-lg leading-relaxed text-warm-gray-700">A photo can catch your eye. Seeing the fabric in your own light is what makes the choice feel easy. We bring the samples, talk through your priorities and help you find the right fit, room by room.</p></section>
    <RelatedVideos videos={videos} />
    <section id="collections" aria-labelledby="collection-heading" className="scroll-mt-24 bg-cream py-12 md:py-16">
      <div className="container-luxe">
        <div className="max-w-3xl mb-8">
          <p className="text-xs uppercase tracking-[.18em] text-warm-gray-700">Find your style</p>
          <h2 id="collection-heading" className="font-serif text-3xl sm:text-4xl text-charcoal mt-3">So many ways to make it yours.</h2>
          <p className="mt-5 text-lg text-warm-gray-700 leading-relaxed">From soft sheers to tailored shutters, explore the Hunter Douglas collections below. We bring samples to homes in North Idaho, on Seattle’s Eastside, and in the Salt Lake area and help compare fabrics, controls, and installation details.</p>
        </div>
        <nav aria-label="Hunter Douglas product categories" className="flex flex-wrap gap-2 mb-10">
          {HD_CATEGORIES.map(p => <a key={p.id} href={`#${p.id}`} className="rounded-full border border-warm-gray-300 bg-white px-4 py-2 text-sm text-charcoal hover:bg-charcoal hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{p.title}</a>)}
        </nav>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
          {HD_CATEGORIES.map(p => <article id={p.id} key={p.id} className="scroll-mt-28 bg-white overflow-hidden flex flex-col border border-warm-gray-200 rounded-sm">
            <div className="relative aspect-[2/1]"><Image src={p.image} alt={p.alt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" /></div>
            <div className="p-6 lg:p-7 flex flex-col flex-1">
              <h3 className="font-serif text-2xl text-charcoal">{p.title}</h3>
              <p className="mt-3 text-sm font-semibold text-warm-gray-700 leading-relaxed">{p.collections}</p>
              <p className="mt-4 text-warm-gray-700 leading-relaxed">{p.description}</p>
              <Link href="/book" className="mt-auto pt-6 text-sm font-semibold text-charcoal underline underline-offset-4" aria-label={`Explore ${p.title} with Luxe`}>Explore with Luxe →</Link>
            </div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="bg-charcoal text-white py-14 md:py-20"><div className="container-luxe"><div className="max-w-2xl"><p className="text-gold text-xs uppercase tracking-[.18em]">Hunter Douglas design. Luxe care.</p><h2 className="font-serif text-3xl sm:text-4xl mt-4">Every detail, handled.</h2></div><div className="grid md:grid-cols-3 gap-8 lg:gap-14 mt-10">{[{ title: "Samples in your space", text: "Compare colors, textures and light control where you’ll live with them. We bring the showroom to you." }, { title: "Measured to fit", text: "Dimensions, mounting depth and practical details are verified professionally before your custom order is placed." }, { title: "Installed with care", text: "Professional installation in every market we serve: Luxe’s lifetime installation guarantee in North Idaho, and Hunter Douglas Installation Services on the Eastside and in Utah." }].map((x, i) => <div key={x.title}><p className="text-gold text-sm">0{i + 1}</p><h3 className="font-serif text-2xl mt-3">{x.title}</h3><p className="mt-4 text-warm-gray-300 leading-relaxed">{x.text}</p></div>)}</div></div></section>
    <section className="container-luxe py-14 md:py-20 max-w-3xl">
      <h2 className="font-serif text-3xl text-charcoal">Hunter Douglas pricing, measured for your home.</h2>
      <p className="mt-5 text-lg text-warm-gray-700 leading-relaxed">Your collection, fabric, window sizes, and controls shape the quote. We bring samples to homes across North Idaho, Seattle’s Eastside, and the Salt Lake area, then confirm the details before you order. Professional measurements and installation are included.</p>
      <p className="mt-4 text-warm-gray-700 leading-relaxed">Every Hunter Douglas quote is prepared for your home after we confirm the collection, fabric, window sizes, and controls. If PowerView is on your wish list, we’ll also discuss power options and any accessories needed for your preferred controls.</p>
      <div className="mt-6 flex flex-col items-start gap-4"><Link href="/book" className="font-semibold underline underline-offset-4">Request your Hunter Douglas consultation →</Link><Link href="/products/motorization" className="underline underline-offset-4">Explore motorized shade installation →</Link></div>
    </section>
    <div className="container-luxe pb-10 max-w-3xl">
      <p><Link href="/hunter-douglas-coeur-d-alene" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Coeur d’Alene →</Link></p>
      <p className="mt-3"><Link href="/eastside" className="font-semibold underline underline-offset-4">Explore Seattle’s Eastside Hunter Douglas service →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-bellevue" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Bellevue →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-kirkland" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Kirkland →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-sammamish" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Sammamish →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-issaquah" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Issaquah →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-renton" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Renton →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-maple-valley" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Maple Valley →</Link></p>
      <p className="mt-3"><Link href="/utah" className="font-semibold underline underline-offset-4">Explore Utah’s Salt Lake area Hunter Douglas &amp; Alta service →</Link></p>
      <p className="mt-3"><Link href="/hunter-douglas-salt-lake-city" className="font-semibold underline underline-offset-4">Arrange a Hunter Douglas in-home consultation in Salt Lake City →</Link></p>
    </div>
    <RelatedDecisionArticles articles={[{ title: "Why We Love Hunter Douglas PowerView Motorized Shades", slug: "why-we-love-hunter-douglas-powerview-motorized-shades" }]} />
    <InlineQuickQuote contextLabel="Hunter Douglas Window Treatments" contextKind="product" market="all" />
    <section className="container-luxe py-14 md:py-20 max-w-4xl"><h2 className="font-serif text-3xl sm:text-4xl text-charcoal mb-8">A few questions, answered.</h2>{HD_FAQS.map(f => <details key={f.question} className="border-b border-warm-gray-200 py-5"><summary className="cursor-pointer text-charcoal font-semibold text-lg pr-4">{f.question}</summary><p className="mt-4 text-warm-gray-700 leading-relaxed">{f.answer}</p></details>)}</section>
    <section className="bg-cream py-14 md:py-20 text-center"><div className="container-luxe max-w-3xl"><h2 className="font-serif text-3xl sm:text-4xl text-charcoal">Let’s find your kind of beautiful.</h2><p className="mt-6 text-lg text-warm-gray-700 leading-relaxed">See the fabrics. Compare the options. In your own home.<br />Serving North Idaho, Seattle’s Eastside, and the Salt Lake area.</p><Link href="/book" className="inline-block mt-8 rounded-full bg-charcoal text-white font-semibold px-8 py-4">Schedule a Free In-Home Consultation</Link><p className="mt-5"><a href={BUSINESS.phoneHref} className="text-charcoal underline underline-offset-4">Call {BUSINESS.phone}</a></p><p className="text-xs text-warm-gray-700 mt-10">Collection photography courtesy of Hunter Douglas. Featured Luxe installation identified separately.</p></div></section>
  </>;
}

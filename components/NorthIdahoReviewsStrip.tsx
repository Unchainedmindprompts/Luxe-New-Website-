import { BUSINESS } from "@/lib/constants";

const reviews = [
  {
    name: "Kris Toop",
    text: "He responded right away, communicated exceptionally well throughout the entire process, and quickly came out to measure our windows. He brought plenty of samples, patiently answered our questions, and helped us determine the best options for our home.",
  },
  {
    name: "Paul Weaver",
    text: "Mark has installed window coverings in four of our homes over the years. He is very good at providing tailored recommendations based on your needs and budget.",
  },
];

export default function NorthIdahoReviewsStrip() {
  return (
    <section
      aria-labelledby="north-idaho-google-reviews"
      className="bg-cream/50 py-14 md:py-20"
    >
      <div className="container-luxe max-w-4xl">
        <p className="text-xs uppercase tracking-[.18em] text-gold-ink">
          Google Reviews
        </p>
        <h2
          id="north-idaho-google-reviews"
          className="mt-4 font-serif text-3xl text-charcoal sm:text-4xl"
        >
          Rated {BUSINESS.google.rating.toFixed(1)} on Google Across North Idaho.
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-warm-gray-700">
          Luxe Window Works holds a {BUSINESS.google.rating.toFixed(1)} rating
          across {BUSINESS.google.reviewCount} Google reviews from local
          homeowners—backed by {BUSINESS.experience} of hands-on measuring and
          installation experience and our {BUSINESS.guarantee}.
        </p>
        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {reviews.map((review) => (
            <article
              key={review.name}
              className="bg-white rounded-2xl border border-warm-gray-200/60 p-6 md:p-8"
            >
              <p className="text-gold" aria-hidden="true">
                ★★★★★
              </p>
              <p className="mt-4 leading-relaxed text-warm-gray-700">
                {review.text}
              </p>
              <p className="mt-5 font-semibold text-charcoal">{review.name}</p>
              <p className="text-sm text-warm-gray-600">
                North Idaho homeowner &middot; Google review
              </p>
            </article>
          ))}
        </div>
        <p className="mt-8">
          <a
            href={BUSINESS.google.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-charcoal underline underline-offset-4 decoration-gold hover:text-gold-ink"
          >
            Read all {BUSINESS.google.reviewCount} reviews on Google
          </a>
        </p>
      </div>
    </section>
  );
}

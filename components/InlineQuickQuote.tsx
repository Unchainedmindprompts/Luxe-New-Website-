"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrackedCta } from "@/components/TrackedCta";
import { CONVERSION_EVENTS, trackConversionEvent } from "@/lib/conversion-events";
import { parseInquiryHandoffParams } from "@/lib/agent-handoff";
import { readOriginatingPath } from "@/lib/originating-path";
import { BUSINESS } from "@/lib/constants";
import { isValidInquiryEmail, isValidInquiryPhone } from "@/lib/inquiry-validation";
import { buildCitySmsHref, buildProductSmsHref, buildSmsHref } from "@/lib/sms";

export type InlineQuoteMarket = "north-idaho" | "all";

interface InlineQuickQuoteProps {
  /** Pre-populates city so city-page visitors do not need to re-type it */
  defaultCity?: string;
  /** Human-readable context shown in heading (e.g. "Post Falls", "Motorized Shades") */
  contextLabel?: string;
  /** Controls North Idaho trust bullets */
  market?: InlineQuoteMarket;
  /** Distinguishes city vs product SMS prompt */
  contextKind?: "city" | "product" | "general";
}

const MARKET_COPY: Record<
  InlineQuoteMarket,
  {
    lineNote: string;
    bullets: [string, string];
  }
> = {
  "north-idaho": {
    lineNote: "Local Post Falls & North Idaho specialist line — call or text anytime.",
    bullets: [
      "Compare smart-value Alta & Norman alongside Hunter Douglas & TWO in your own light",
      "Based in Post Falls · Measured & installed directly by Luxe · Lifetime Installation Guarantee",
    ],
  },
  all: {
    lineNote: "Local Post Falls & North Idaho specialist line — call or text anytime.",
    bullets: [
      "Compare smart-value Alta & Norman alongside Hunter Douglas & TWO in your own light",
      "No showroom markup · Measured & installed directly by Luxe · Lifetime Installation Guarantee",
    ],
  },
};

const PROJECT_TOPICS = [
  "Blinds",
  "Cellular / Roller Shades",
  "Plantation Shutters",
  "Motorized Shades",
  "Patio / Exterior",
  "Just Want a Ballpark",
] as const;

export function InlineQuickQuote({
  defaultCity = "",
  contextLabel,
  market = "all",
  contextKind = "general",
}: InlineQuickQuoteProps) {
  const uid = useId();
  const pathname = usePathname() ?? "/";
  const [form, setForm] = useState({
    firstName: "",
    phone: "",
    email: "",
    city: defaultCity,
    contactMethod: "Text message",
    message: "",
  });
  const [topics, setTopics] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [viaAgent, setViaAgent] = useState(false);
  const startedAt = useRef(Date.now());
  const pending = useRef(false);
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.search) return;
    const prefill = parseInquiryHandoffParams(window.location.search);
    if (!prefill.hasAnyPrefill) return;
    setForm((prev) => ({
      firstName: prefill.name || prev.firstName,
      phone: prefill.phone || prev.phone,
      email: prefill.email || prev.email,
      city: prefill.city || prev.city,
      contactMethod: prefill.contactMethod || prev.contactMethod,
      message: prefill.notes || prev.message,
    }));
    if (prefill.hasOptionalDetails) setShowDetails(true);
    if (prefill.viaAgent) setViaAgent(true);
  }, []);

  const smsHref =
    contextKind === "city" && contextLabel
      ? buildCitySmsHref(contextLabel)
      : contextKind === "product" && contextLabel
        ? buildProductSmsHref(contextLabel)
        : buildSmsHref();

  const marketMeta = MARKET_COPY[market];

  function validate() {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "Please enter your name";
    const hasPhone = form.phone.trim() !== "";
    const hasEmail = form.email.trim() !== "";
    const phoneOk = hasPhone && isValidInquiryPhone(form.phone);
    const emailOk = hasEmail && isValidInquiryEmail(form.email);
    if (!phoneOk && !emailOk) {
      if (hasEmail && !emailOk) {
        e.email = "Enter a valid email address";
      } else if (hasPhone && !phoneOk) {
        e.phone = "Enter a valid 10-digit phone number";
      } else {
        e.phone = "Enter a phone number or email address";
      }
    } else if (hasEmail && !emailOk) {
      e.email = "Enter a valid email address";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current || submitting || !validate()) return;
    pending.current = true;
    setSubmitting(true);

    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          phone: form.phone,
          email: form.email,
          city: form.city,
          contactMethod: form.contactMethod,
          message: form.message,
          ...(topics.length > 0
            ? { problem: topics.join(", ").slice(0, 100) }
            : {}),
          source: "inline-quick-quote",
          originatingPath: readOriginatingPath(pathname),
          _hp: hp,
          elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean };
      if (!response.ok || result.ok !== true) {
        throw new Error("Submit failed");
      }
      trackConversionEvent(CONVERSION_EVENTS.ContactFormSubmit, {
        page_path: pathname,
        originating_path: readOriginatingPath(pathname),
      });
      setSubmitted(true);
    } catch {
      setErrors({
        form: `Something went wrong. Please call or text ${BUSINESS.phone} or email ${BUSINESS.email}.`,
      });
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section
      id="quick-quote"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 py-14 md:py-20 bg-cream border-y border-warm-gray-200/70"
    >
      <div className="container-luxe max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-start">
          {/* Left column: Direct Specialist Proof + Text-a-Photo Micro-Offer */}
          <div className="lg:col-span-2 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink">
              Fast Ballpark or Free In-Home Visit
            </p>
            <h2
              id={`${uid}-heading`}
              className="font-serif text-2xl sm:text-3xl text-charcoal leading-tight"
            >
              {contextLabel
                ? `Get a Quick Answer or Free Quote for ${contextLabel}`
                : "Get a Quick Ballpark or Free Consultation"}
            </h2>
            <p className="text-warm-gray-700 text-base leading-relaxed">
              Skip the showroom and skip the sales pressure. Ask a pricing question,
              text a quick photo of your window for honest guidance, or request a
              callback to check appointment availability.
            </p>

            <div className="bg-white rounded-2xl border border-warm-gray-200 p-5 shadow-sm">
              <div className="flex items-center gap-3.5">
                <Image
                  src="/images/mark-photo.webp"
                  alt="Mark Abplanalp, Owner of Luxe Window Works"
                  width={64}
                  height={64}
                  className="w-14 h-14 rounded-full object-cover object-top border border-warm-gray-200 shrink-0"
                />
                <div>
                  <p className="font-serif text-base font-semibold text-charcoal leading-snug">
                    Mark Abplanalp
                  </p>
                  <p className="text-xs text-warm-gray-700">
                    Owner &middot; {BUSINESS.experience}
                  </p>
                  <p className="text-xs text-charcoal font-medium mt-0.5">
                    <span className="text-gold-ink" aria-hidden="true">
                      ★★★★★
                    </span>{" "}
                    {BUSINESS.google.rating.toFixed(1)} &middot;{" "}
                    {BUSINESS.google.reviewCount} Google reviews
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <TrackedCta
                  href={smsHref}
                  event={CONVERSION_EVENTS.TextClick}
                  className="inline-flex items-center justify-center rounded-xl bg-charcoal hover:bg-black px-3 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors text-center"
                >
                  Text a Photo
                </TrackedCta>
                <TrackedCta
                  href={BUSINESS.phoneHref}
                  event={CONVERSION_EVENTS.PhoneClick}
                  className="inline-flex items-center justify-center rounded-xl border border-charcoal px-3 py-2.5 text-xs sm:text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors text-center"
                >
                  Call {BUSINESS.phone}
                </TrackedCta>
              </div>
              <p className="mt-2.5 text-xs text-warm-gray-600">
                {marketMeta.lineNote}
              </p>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-warm-gray-700">
              {marketMeta.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <span className="text-gold-ink font-bold mt-0.5" aria-hidden="true">
                    ✓
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column: 15-Second Inline Form */}
          <div className="lg:col-span-3">
            {submitted ? (
              <div className="bg-white rounded-2xl border border-warm-gray-200 p-7 sm:p-9 text-center shadow-sm">
                <div className="w-14 h-14 rounded-full bg-gold/15 flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-7 h-7 text-gold-ink"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">
                  Request Received
                </h3>
                <p className="text-warm-gray-700 leading-relaxed mb-5">
                  Thank you—we usually reply the <strong>same business day</strong>{" "}
                  (always within 24 hours) by your preferred method. No appointment
                  is booked yet.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href="/book#schedule"
                    className="inline-flex items-center justify-center rounded-full bg-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-black transition-colors"
                  >
                    Want to pick a calendar time now? →
                  </Link>
                  <TrackedCta
                    href={smsHref}
                    event={CONVERSION_EVENTS.TextClick}
                    className="inline-flex items-center justify-center rounded-full border border-charcoal px-6 py-3 text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors"
                  >
                    Text a Window Photo
                  </TrackedCta>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl border border-warm-gray-200 p-6 sm:p-8 shadow-sm space-y-4"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink">
                    15-Second Callback or Ballpark Request
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl text-charcoal mt-1">
                    Have Us Text, Call, or Email You
                  </h3>
                </div>

                {viaAgent && (
                  <p
                    role="status"
                    className="rounded-xl border border-gold/40 bg-cream px-4 py-2.5 text-xs font-medium text-charcoal"
                  >
                    Pre-filled from your assistant — review your details and
                    submit.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor={`${uid}-name`}
                      className="block text-sm font-medium text-charcoal mb-1"
                    >
                      Your Name *
                    </label>
                    <input
                      id={`${uid}-name`}
                      type="text"
                      required
                      autoComplete="name"
                      aria-invalid={!!errors.firstName}
                      aria-describedby={errors.firstName ? `${uid}-name-err` : undefined}
                      value={form.firstName}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, firstName: e.target.value }))
                      }
                      placeholder="Your name"
                      className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold ${
                        errors.firstName ? "border-red-500" : "border-warm-gray-200"
                      }`}
                    />
                    {errors.firstName && (
                      <p id={`${uid}-name-err`} className="text-red-700 text-xs mt-1">
                        {errors.firstName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${uid}-city`}
                      className="block text-sm font-medium text-charcoal mb-1"
                    >
                      Town{" "}
                      <span className="text-warm-gray-600 font-normal">
                        (optional)
                      </span>
                    </label>
                    <input
                      id={`${uid}-city`}
                      type="text"
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, city: e.target.value }))
                      }
                      placeholder="Post Falls, Coeur d'Alene, Hayden…"
                      className="w-full bg-white border border-warm-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor={`${uid}-phone`}
                      className="block text-sm font-medium text-charcoal mb-1"
                    >
                      Phone Number
                    </label>
                    <input
                      id={`${uid}-phone`}
                      type="tel"
                      autoComplete="tel"
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
                      value={form.phone}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, phone: e.target.value }))
                      }
                      placeholder="(208) 555-0100"
                      className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold ${
                        errors.phone ? "border-red-500" : "border-warm-gray-200"
                      }`}
                    />
                    {errors.phone && (
                      <p id={`${uid}-phone-err`} className="text-red-700 text-xs mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${uid}-email`}
                      className="block text-sm font-medium text-charcoal mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id={`${uid}-email`}
                      type="email"
                      autoComplete="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? `${uid}-email-err` : undefined}
                      value={form.email}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold ${
                        errors.email ? "border-red-500" : "border-warm-gray-200"
                      }`}
                    />
                    {errors.email && (
                      <p id={`${uid}-email-err`} className="text-red-700 text-xs mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>
                <p className="-mt-2 text-xs text-warm-gray-600">
                  Enter either a phone number or email address—whichever works best.
                </p>

                <div>
                  <p className="text-xs font-medium text-charcoal mb-2">
                    What are you looking at?{" "}
                    <span className="text-warm-gray-600 font-normal">
                      (optional — tap any)
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PROJECT_TOPICS.map((topic) => {
                      const active = topics.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setTopics((prev) =>
                              prev.includes(topic)
                                ? prev.filter((t) => t !== topic)
                                : [...prev, topic]
                            )
                          }
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-charcoal bg-charcoal text-white"
                              : "border-warm-gray-200 bg-cream/70 text-charcoal hover:border-gold"
                          }`}
                        >
                          {active ? `✓ ${topic}` : topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    aria-expanded={showDetails}
                    onClick={() => setShowDetails((prev) => !prev)}
                    className="text-xs sm:text-sm font-semibold text-charcoal underline underline-offset-4 decoration-gold hover:text-gold-ink transition-colors"
                  >
                    {showDetails
                      ? "− Hide optional window notes & reply preference"
                      : "+ Add window count, room notes, or reply preference (optional)"}
                  </button>

                  <div className={showDetails ? "mt-3 space-y-4" : "hidden"}>
                    <div>
                      <label
                        htmlFor={`${uid}-msg`}
                        className="block text-sm font-medium text-charcoal mb-1"
                      >
                        How many windows or what are you solving?{" "}
                        <span className="text-warm-gray-600 font-normal">
                          (optional)
                        </span>
                      </label>
                      <textarea
                        id={`${uid}-msg`}
                        rows={2}
                        value={form.message}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, message: e.target.value }))
                        }
                        placeholder="e.g. 4 west-facing windows with afternoon glare, bedroom blackout, or motorized high glass…"
                        className="w-full bg-white border border-warm-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold resize-none"
                      />
                    </div>

                    <fieldset>
                      <legend className="text-sm font-medium text-charcoal mb-1.5">
                        Preferred reply method
                      </legend>
                      <div className="flex flex-wrap gap-5">
                        {["Text message", "Phone call", "Email"].map((method) => (
                          <label
                            key={method}
                            className="flex items-center gap-2 text-sm text-charcoal cursor-pointer"
                          >
                            <input
                              type="radio"
                              name={`${uid}-contactMethod`}
                              value={method}
                              checked={form.contactMethod === method}
                              onChange={() =>
                                setForm((f) => ({ ...f, contactMethod: method }))
                              }
                            />
                            {method}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </div>

                {/* Honeypot */}
                <input
                  type="text"
                  name="_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  style={{
                    position: "absolute",
                    left: "-9999px",
                    width: 1,
                    height: 1,
                    opacity: 0,
                  }}
                />

                {errors.form && (
                  <p role="alert" className="text-red-700 text-sm text-center">
                    {errors.form}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gold hover:bg-gold-dark disabled:bg-warm-gray-200 disabled:text-warm-gray-600 text-charcoal font-semibold py-3.5 rounded-xl text-base transition-colors"
                >
                  {submitting ? "Sending…" : "Get My Quick Ballpark / Callback"}
                </button>

                <p className="text-center text-xs text-warm-gray-600">
                  Single window to whole home &middot; Usually same-day local reply
                  (within 24 hrs) &middot; Or{" "}
                  <Link
                    href="/book#schedule"
                    className="font-semibold text-charcoal underline underline-offset-2 hover:text-gold-ink"
                  >
                    pick an appointment slot on our calendar
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrackedCta } from "@/components/TrackedCta";
import { CONVERSION_EVENTS, trackConversionEvent } from "@/lib/conversion-events";
import { parseInquiryHandoffParams } from "@/lib/agent-handoff";
import { readOriginatingPath } from "@/lib/originating-path";
import { BUSINESS, REVIEWS } from "@/lib/constants";
import { isValidInquiryEmail, isValidInquiryPhone } from "@/lib/inquiry-validation";
import { buildSmsHref } from "@/lib/sms";
import { CalendlyScheduleTracker } from "./CalendlyScheduleTracker";
import { CalendlyEmbed } from "./CalendlyEmbed";

const BOOK_TOPICS = [
  "Blinds",
  "Cellular / Roller Shades",
  "Plantation Shutters",
  "Motorized Shades",
  "Patio / Exterior",
  "Just Want a Ballpark",
] as const;

export default function BookPage() {
  const pathname = usePathname() ?? "/book";
  const [form, setForm] = useState({
    firstName: "",
    phone: "",
    email: "",
    city: "",
    contactMethod: "Phone call",
    message: "",
  });
  const [topics, setTopics] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [viaAgent, setViaAgent] = useState(false);
  const startedAt = useRef(Date.now());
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

  function validate() {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    const hasPhone = form.phone.trim() !== "";
    const hasEmail = form.email.trim() !== "";
    const phoneOk = hasPhone && isValidInquiryPhone(form.phone);
    const emailOk = hasEmail && isValidInquiryEmail(form.email);
    if (!phoneOk && !emailOk) {
      if (hasEmail && !emailOk) {
        e.email = "Valid email required";
      } else if (hasPhone && !phoneOk) {
        e.phone = "Valid phone number required";
      } else {
        e.phone = "Enter a phone number or email address";
      }
    } else if (hasEmail && !emailOk) {
      e.email = "Valid email required";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          email: form.email,
          phone: form.phone,
          city: form.city,
          contactMethod: form.contactMethod,
          message: form.message,
          ...(topics.length > 0
            ? { problem: topics.join(", ").slice(0, 100) }
            : {}),
          source: "book",
          originatingPath: readOriginatingPath(pathname),
          _hp: hp,
          elapsedMs: Date.now() - startedAt.current,
        }),
      });

      if (!res.ok) throw new Error("Submit failed");
      trackConversionEvent(CONVERSION_EVENTS.ContactFormSubmit, {
        page_path: pathname,
        originating_path: readOriginatingPath(pathname),
      });
      setSubmitted(true);
    } catch {
      setErrors({
        form: `Something went wrong. Please call us at ${BUSINESS.phone} or email ${BUSINESS.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  function field(
    id: keyof typeof form,
    label: string,
    type = "text",
    placeholder = ""
  ) {
    return (
      <div>
        <label
          htmlFor={id}
          className="block text-sm font-medium text-charcoal mb-1.5"
        >
          {label}
        </label>
        <input
          id={id}
          type={type}
          autoComplete={
            id === "firstName"
              ? "name"
              : id === "phone"
                ? "tel"
                : id === "email"
                  ? "email"
                  : id === "city"
                    ? "address-level2"
                    : undefined
          }
          required={id === "firstName"}
          aria-invalid={!!errors[id]}
          aria-describedby={errors[id] ? `${id}-error` : undefined}
          value={form[id]}
          onChange={(e) => setForm((f) => ({ ...f, [id]: e.target.value }))}
          placeholder={placeholder}
          className={`w-full bg-white border rounded-lg px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors ${
            errors[id] ? "border-red-400" : "border-warm-gray-200"
          }`}
        />
        {errors[id] && (
          <p id={`${id}-error`} className="text-red-700 text-xs mt-1">
            {errors[id]}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-warm-white min-h-screen">
      {/* Hero */}
      <div className="bg-charcoal text-white pt-28 pb-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-3">
            Free &middot; No Obligation &middot; Single Room to Whole Home
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Start With a Quick Call, Text, or In-Home Visit
          </h1>
          <p className="text-warm-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Not ready to pick an appointment time yet? Request a quick callback,
            text a photo of your window for honest ballpark guidance, or choose
            a time on our calendar below. Luxury and value-minded budgets welcome.
          </p>
          <nav
            aria-label="Ways to get started"
            className="mt-7 flex flex-wrap justify-center gap-3 text-sm"
          >
            <a
              href="#callback"
              className="rounded-full bg-gold hover:bg-gold-dark px-5 py-3 font-semibold text-charcoal transition-colors"
            >
              Request a Quick Call / Text
            </a>
            <TrackedCta
              href={buildSmsHref()}
              event={CONVERSION_EVENTS.TextClick}
              className="rounded-full border border-white/35 bg-white/5 hover:bg-white/15 px-5 py-3 font-semibold text-white transition-colors"
            >
              Text a Window Photo
            </TrackedCta>
            <TrackedCta
              href={BUSINESS.phoneHref}
              event={CONVERSION_EVENTS.PhoneClick}
              className="rounded-full border border-white/35 bg-white/5 hover:bg-white/15 px-5 py-3 font-semibold text-white transition-colors"
            >
              Call {BUSINESS.phone}
            </TrackedCta>
            <a
              href="#schedule"
              className="rounded-full border border-white/35 hover:bg-white/15 px-5 py-3 font-semibold text-white transition-colors"
            >
              Pick a Calendar Time ↓
            </a>
          </nav>
        </div>
      </div>

      {/* OPTION 1 (FIRST): Fast, low-friction Callback / Ballpark Request + Specialist Proof */}
      <div
        id="callback"
        className="scroll-mt-24 max-w-6xl mx-auto px-4 pt-12 pb-14 grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-12"
      >
        {/* Form */}
        <div className="lg:col-span-3">
          {submitted ? (
            <div className="bg-white rounded-2xl border border-warm-gray-200 p-8 sm:p-10 text-center shadow-sm">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-5">
                <svg
                  className="w-8 h-8 text-gold-ink"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="font-serif text-2xl font-bold text-charcoal mb-3">
                Request Received
              </h2>
              <p className="text-warm-gray-600 leading-relaxed mb-6">
                Your request is in. We&apos;ll reach out within{" "}
                <strong>24 hours</strong> by your preferred method to answer
                your questions and, if you&apos;d like, find a convenient time
                for a free in-home visit.
              </p>
              <div className="mb-6 flex flex-wrap justify-center gap-3">
                <a
                  href="#schedule"
                  className="inline-flex items-center justify-center rounded-full bg-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-black transition-colors"
                >
                  Want to lock in a calendar time now? ↓
                </a>
              </div>
              <p className="text-sm text-warm-gray-600 mb-6">
                Prefer to reach out right away?{" "}
                <TrackedCta
                  href={BUSINESS.phoneHref}
                  event={CONVERSION_EVENTS.PhoneClick}
                  className="text-gold-ink font-medium underline underline-offset-2 hover:text-charcoal"
                >
                  Call {BUSINESS.phone}
                </TrackedCta>{" "}
                or{" "}
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="text-gold-ink font-medium underline underline-offset-2 hover:text-charcoal"
                >
                  {BUSINESS.email}
                </a>
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-warm-gray-600 hover:text-charcoal transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to home
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-warm-gray-200 p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-1">
                  Option 1 &middot; Fastest (Takes 30 Seconds)
                </p>
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  Have Us Call, Text, or Email You First
                </h2>
                <p className="mt-1.5 text-sm text-warm-gray-600 leading-relaxed">
                  Ask a quick pricing question, check availability in your area,
                  or let us help you find a time—no calendar commitment needed
                  right now.
                </p>
              </div>

              {viaAgent && (
                <p
                  role="status"
                  className="rounded-xl border border-gold/40 bg-cream px-4 py-2.5 text-xs font-medium text-charcoal"
                >
                  Pre-filled from your assistant — review your details below and
                  submit, or pick a calendar slot directly below.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field("firstName", "Your Name *", "text", "Your name")}
                {field(
                  "city",
                  "Town (optional)",
                  "text",
                  "Post Falls, Coeur d'Alene, Hayden…"
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field("phone", "Phone Number", "tel", "(208) 555-0100")}
                {field("email", "Email Address", "email", "you@example.com")}
              </div>
              <p className="-mt-2 text-xs text-warm-gray-600">
                Enter either a phone number or email address—whichever you prefer.
              </p>

              <div>
                <p className="text-xs font-medium text-charcoal mb-2">
                  What are you looking at?{" "}
                  <span className="text-warm-gray-600 font-normal">
                    (optional — tap any)
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {BOOK_TOPICS.map((topic) => {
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

                <div className={showDetails ? "mt-4 space-y-4" : "hidden"}>
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-charcoal mb-1.5"
                    >
                      How many windows or what are you solving?{" "}
                      <span className="text-warm-gray-600 font-normal">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="message"
                      rows={3}
                      value={form.message}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, message: e.target.value }))
                      }
                      placeholder="e.g. 4 west-facing living room windows with afternoon glare, or comparing Hunter Douglas vs. mid-range options…"
                      className="w-full bg-white border border-warm-gray-200 rounded-lg px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors resize-none"
                    />
                  </div>

                  <fieldset>
                    <legend className="text-sm font-medium text-charcoal mb-2">
                      How should we respond?
                    </legend>
                    <div className="flex flex-wrap gap-5">
                      {["Phone call", "Text message", "Email"].map((method) => (
                        <label
                          key={method}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="contactMethod"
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

              {/* Honeypot — hidden from humans, catches bots. */}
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
                className="w-full bg-gold hover:bg-gold-dark disabled:bg-warm-gray-200 disabled:text-warm-gray-600 text-charcoal font-semibold py-4 rounded-xl text-base transition-colors"
              >
                {submitting ? "Sending…" : "Request My Quick Callback / Quote"}
              </button>

              <p className="text-center text-xs text-warm-gray-600">
                No obligation &middot; Usually same-day local reply (always within 24 hours) &middot; Or{" "}
                <a
                  href="#schedule"
                  className="font-semibold text-charcoal underline underline-offset-2 hover:text-gold-ink"
                >
                  pick an appointment slot on the calendar below
                </a>
                .
              </p>
            </form>
          )}
        </div>

        {/* Sidebar: Direct Specialist Proof + Text-a-Photo Micro-Offer + Reviews */}
        <div className="lg:col-span-2 space-y-6">
          {/* Founder / Direct Specialist + Text a Photo card */}
          <div className="bg-cream rounded-2xl border border-warm-gray-200 p-6 sm:p-7">
            <div className="flex items-center gap-4 mb-4">
              <Image
                src="/images/mark-photo.webp"
                alt="Mark Abplanalp, Owner of Luxe Window Works"
                width={72}
                height={72}
                className="w-16 h-16 rounded-full object-cover object-top border border-warm-gray-200 shrink-0"
              />
              <div>
                <p className="font-serif text-lg font-semibold text-charcoal leading-snug">
                  Mark Abplanalp
                </p>
                <p className="text-xs text-warm-gray-700 mt-0.5">
                  Owner &middot; 24 Years Window Treatment Experience
                </p>
              </div>
            </div>
            <p className="text-sm text-warm-gray-700 leading-relaxed">
              When you call or text, you reach a 24-year specialist directly—not
              a call center or commissioned sales script. Have a tricky window
              or want a rough ballpark first?{" "}
              <strong className="text-charcoal">
                Text a quick photo of your window
              </strong>{" "}
              and we&apos;ll give you a straight answer.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <TrackedCta
                href={buildSmsHref()}
                event={CONVERSION_EVENTS.TextClick}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-charcoal hover:bg-black px-3.5 py-3 text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                Text a Photo
              </TrackedCta>
              <TrackedCta
                href={BUSINESS.phoneHref}
                event={CONVERSION_EVENTS.PhoneClick}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-charcoal px-3.5 py-3 text-xs sm:text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white transition-colors"
              >
                Call {BUSINESS.phone}
              </TrackedCta>
            </div>
            <p className="mt-3 text-xs text-warm-gray-600">
              Local Post Falls &amp; North Idaho specialist line — call or text anytime.
            </p>
          </div>

          <div className="bg-charcoal rounded-2xl p-6 sm:p-7 text-white">
            <div className="flex items-center gap-1 mb-1">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className="w-4 h-4 text-gold"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="text-white font-semibold text-sm ml-1">5.0</span>
              <span className="text-warm-gray-400 text-sm ml-1">
                &middot; {BUSINESS.google.reviewCount} Google reviews
              </span>
            </div>
            <p className="text-warm-gray-300 text-sm italic leading-relaxed mt-3 mb-4">
              &ldquo;{REVIEWS[0].text}&rdquo; — {REVIEWS[0].author}
            </p>
            <div className="border-t border-white/10 pt-4 space-y-2 text-xs text-warm-gray-300 leading-relaxed">
              <p>
                &bull; Compare flagship <strong className="text-white">Hunter Douglas</strong> alongside high-value <strong className="text-white">Alta</strong> &amp; <strong className="text-white">Norman</strong> options
              </p>
              <p>
                &bull; Transparent written pricing—never inflated &ldquo;40% off&rdquo; list games
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Divider into Option 2 (Self-Booking Calendar) */}
      <div className="max-w-4xl mx-auto px-4 pt-2">
        <div className="flex items-center gap-4">
          <div className="h-px bg-warm-gray-200 flex-1" />
          <p className="text-sm text-warm-gray-600 font-medium whitespace-nowrap">
            Or pick an appointment time directly
          </p>
          <div className="h-px bg-warm-gray-200 flex-1" />
        </div>
      </div>

      {/* OPTION 2: Human self-booking calendar */}
      <div id="schedule" className="max-w-4xl mx-auto px-4 pt-10 pb-20 scroll-mt-24">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-ink mb-2">
            Option 2 &middot; Direct Calendar Booking
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal">
            Ready to Schedule Your Free In-Home Visit?
          </h2>
          <p className="mt-2 max-w-2xl mx-auto text-warm-gray-600 text-sm sm:text-base leading-relaxed">
            Most visits take 45–60 minutes (our calendar holds up to 2 hours so
            multi-room projects never feel rushed). Select a date and time below
            to confirm your appointment.
          </p>
        </div>
        <CalendlyEmbed />
        <CalendlyScheduleTracker />
      </div>
    </div>
  );
}

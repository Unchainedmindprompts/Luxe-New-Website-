"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import { usePathname } from "next/navigation";
import { BUSINESS } from "@/lib/constants";
import {
  CONVERSION_EVENTS,
  trackConversionEvent,
  shouldSendMetaCustomEvents,
} from "@/lib/conversion-events";
import {
  parseInquiryHandoffParams,
  type PreferredReplyMethod,
} from "@/lib/agent-handoff";
import { readOriginatingPath } from "@/lib/originating-path";
import { validateHumanInquiry } from "@/lib/inquiry-validation";

const CONTACT_TOPICS = [
  "Blinds",
  "Cellular / Roller Shades",
  "Plantation Shutters",
  "Motorized Shades",
  "Patio / Exterior",
  "Just Want a Ballpark",
] as const;

export default function ContactForm({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname() ?? "/contact";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [needs, setNeeds] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [contactMethod, setContactMethod] =
    useState<PreferredReplyMethod>("Phone call");
  const [showDetails, setShowDetails] = useState(false);
  const [viaAgent, setViaAgent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string>("");
  const startedAt = useRef(Date.now());

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.search) return;
    const prefill = parseInquiryHandoffParams(window.location.search);
    if (!prefill.hasAnyPrefill) return;
    if (prefill.name) setName(prefill.name);
    if (prefill.phone) setPhone(prefill.phone);
    if (prefill.email) setEmail(prefill.email);
    if (prefill.city) setCity(prefill.city);
    if (prefill.notes) setNeeds(prefill.notes);
    if (prefill.contactMethod) setContactMethod(prefill.contactMethod);
    if (prefill.hasOptionalDetails) setShowDetails(true);
    if (prefill.viaAgent) setViaAgent(true);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: (formData.get("name") as string) || "",
      phone: (formData.get("phone") as string) || "",
      email: (formData.get("email") as string) || "",
      city: (formData.get("city") as string) || "",
      needs: (formData.get("needs") as string) || "",
      ...(topics.length > 0
        ? { problem: topics.join(", ").slice(0, 100) }
        : {}),
      contactMethod: (formData.get("contactMethod") as string) || "",
      source: "contact",
      originatingPath: readOriginatingPath(pathname),
      _hp: (formData.get("_hp") as string) || "",
      elapsedMs: Date.now() - startedAt.current,
    };

    const check = validateHumanInquiry(payload);
    if (!check.ok) {
      setError(check.error);
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Submit failed");

      // Only fire Facebook Pixel Lead event on ACTUAL successful send —
      // not on button click, which would inflate the metric.
      if (
        shouldSendMetaCustomEvents() &&
        typeof window !== "undefined" &&
        typeof (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq ===
          "function"
      ) {
        (window as unknown as { fbq: (...args: unknown[]) => void }).fbq("track", "Lead");
      }
      trackConversionEvent(CONVERSION_EVENTS.ContactFormSubmit, {
        page_path: pathname,
        originating_path: readOriginatingPath(pathname),
      });

      setSubmitted(true);
    } catch {
      setError(
        `Something went wrong. Please call us at ${BUSINESS.phone} or email ${BUSINESS.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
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
        <h3 className="font-serif text-2xl text-charcoal mb-2">Thank You!</h3>
        <p className="text-warm-gray-600">
          We&apos;ll be in touch within 24 hours to discuss your project and
          arrange your free consultation. Your appointment is confirmed once we
          agree on a time.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={compact ? "space-y-4" : "space-y-5"}
    >
      {viaAgent && (
        <p
          role="status"
          className="rounded-xl border border-gold/40 bg-cream px-4 py-2.5 text-xs font-medium text-charcoal"
        >
          Pre-filled from your assistant — review your details below and click
          send.
        </p>
      )}

      {/* Upfront Row 1: Name + Town */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-charcoal mb-1.5"
          >
            Name <span className="text-gold-ink">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-warm-gray-200 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-warm-white"
            placeholder="Your name"
          />
        </div>

        <div>
          <label
            htmlFor="city"
            className="block text-sm font-medium text-charcoal mb-1.5"
          >
            Town{" "}
            <span className="text-warm-gray-600 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            id="city"
            name="city"
            autoComplete="address-level2"
            maxLength={100}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full border border-warm-gray-200 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-warm-white"
            placeholder="Post Falls, Coeur d'Alene, Hayden…"
          />
        </div>
      </div>

      {/* Upfront Row 2: Phone OR Email */}
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-charcoal mb-1.5"
            >
              Phone
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              autoComplete="tel"
              maxLength={30}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-warm-gray-200 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-warm-white"
              placeholder="(208) 555-0123"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-charcoal mb-1.5"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-warm-gray-200 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-warm-white"
              placeholder="you@example.com"
            />
          </div>
        </div>
        <p className="text-xs text-warm-gray-600 mt-1.5">
          Enter either a phone number or email address—whichever works best for
          you.
        </p>
      </div>

      {/* 1-Tap Project Topic Chips */}
      <div>
        <p className="text-xs font-medium text-charcoal mb-2">
          What are you looking at?{" "}
          <span className="text-warm-gray-600 font-normal">
            (optional — tap any)
          </span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CONTACT_TOPICS.map((topic) => {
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

      {/* Progressive Disclosure Toggle */}
      <div>
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((prev) => !prev)}
          className="text-xs sm:text-sm font-semibold text-charcoal underline underline-offset-4 decoration-gold hover:text-gold-ink transition-colors"
        >
          {showDetails
            ? "− Hide optional project notes & reply preference"
            : "+ Add window count, room notes, or reply preference (optional)"}
        </button>

        <div className={showDetails ? "mt-4 space-y-4" : "hidden"}>
          <div>
            <label
              htmlFor="needs"
              className="block text-sm font-medium text-charcoal mb-1.5"
            >
              What do you need help with?{" "}
              <span className="text-warm-gray-600 font-normal">(optional)</span>
            </label>
            <textarea
              id="needs"
              name="needs"
              rows={compact ? 2 : 3}
              maxLength={2000}
              value={needs}
              onChange={(e) => setNeeds(e.target.value)}
              className="w-full border border-warm-gray-200 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-warm-gray-600 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-warm-white resize-none"
              placeholder="e.g. 4 west-facing windows with afternoon glare, plantation shutters, or motorized shades…"
            />
          </div>

          <fieldset>
            <legend className="block text-sm font-medium text-charcoal mb-2">
              Preferred reply method
            </legend>
            <div className="flex flex-wrap gap-4">
              {(["Phone call", "Text message", "Email"] as const).map(
                (method) => (
                  <label
                    key={method}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="contactMethod"
                      value={method}
                      checked={contactMethod === method}
                      onChange={() => setContactMethod(method)}
                      className="w-4 h-4 text-charcoal border-warm-gray-300 focus:ring-gold"
                    />
                    <span className="text-sm text-warm-gray-700">{method}</span>
                  </label>
                )
              )}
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
        style={{
          position: "absolute",
          left: "-9999px",
          width: 1,
          height: 1,
          opacity: 0,
        }}
      />

      {error && (
        <p role="alert" className="text-red-700 text-sm text-center">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-gold hover:bg-gold-dark disabled:bg-warm-gray-200 disabled:text-warm-gray-600 text-charcoal font-semibold py-3.5 rounded-full transition-colors text-sm sm:text-base"
      >
        {submitting ? "Sending…" : "Send My Question / Quote Request"}
      </button>

      <p className="text-xs text-warm-gray-600 text-center">
        No obligation &middot; Usually same-day local reply (always within 24 hours) &middot; Single window to whole home.
      </p>
    </form>
  );
}

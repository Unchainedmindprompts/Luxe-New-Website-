/**
 * Pure validation & sanitization helpers for human consultation inquiry forms
 * (`/contact`, `/book#callback`, `/free-consultation`, and `processHuman` in
 * `lib/consult-handler.ts`).
 *
 * Agent-intended requests (`source: "agent"`, `contractVersion`, `idempotencyKey`)
 * continue to run through the strict `contract 1.0` validator in `lib/consult-validation.ts`.
 *
 * Human forms require `name` plus AT LEAST ONE valid contact method (`phone` OR `email`),
 * with `message`/`needs` optional so homeowners and authorized browser agents can submit
 * low-friction inquiries cleanly.
 */

import { sanitizeOriginatingPath } from "./originating-path";

export const INQUIRY_LIMITS = {
  name: 100,
  firstName: 100,
  lastName: 100,
  phone: 30,
  email: 200,
  address: 200,
  city: 100,
  message: 2000,
  needs: 2000,
  contactMethod: 50,
  problem: 100,
  source: 50,
  originatingPath: 200,
} as const;

export type InquiryFieldName = keyof typeof INQUIRY_LIMITS;

const MULTILINE_INQUIRY_FIELDS: ReadonlySet<InquiryFieldName> = new Set([
  "message",
  "needs",
]);

// eslint-disable-next-line no-control-regex
const CONTROLS_KEEPING_BREAKS = /[\u0000-\u0008\u000B-\u001F\u007F]/g;
// eslint-disable-next-line no-control-regex
const CONTROLS_ALL = /[\u0000-\u001F\u007F]/g;

export const INQUIRY_EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanInquiryText(raw: string, multiline = false): string {
  const normalized = raw.replace(/\r\n?/g, "\n");
  const controls = multiline ? CONTROLS_KEEPING_BREAKS : CONTROLS_ALL;
  return normalized.replace(controls, "").trim();
}

export function phoneDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function isValidInquiryPhone(raw: string): boolean {
  const cleaned = cleanInquiryText(raw, false);
  if (!cleaned || cleaned.length > INQUIRY_LIMITS.phone) return false;
  const digits = phoneDigits(cleaned);
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidInquiryEmail(raw: string): boolean {
  const cleaned = cleanInquiryText(raw, false);
  if (!cleaned || cleaned.length > INQUIRY_LIMITS.email) return false;
  return INQUIRY_EMAIL_SHAPE.test(cleaned);
}

export interface NormalizedHumanInquiry {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  message: string;
  contactMethod: string;
  problem: string;
  source: string;
  originatingPath: string;
  replyToUsable: boolean;
}

export type HumanInquiryValidationResult =
  | {
      ok: true;
      data: NormalizedHumanInquiry;
    }
  | {
      ok: false;
      status: 400;
      error: string;
      field?: "name" | "phone" | "email" | "contact" | "originatingPath";
      fields?: string[] | Array<{ field: string; max: number }>;
    };

export function validateHumanInquiry(
  rawBody: unknown
): HumanInquiryValidationResult {
  if (typeof rawBody !== "object" || rawBody === null || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      error: "Invalid request body",
    };
  }

  const body = rawBody as Record<string, unknown>;
  const notStrings: InquiryFieldName[] = [];
  const tooLong: InquiryFieldName[] = [];
  const cleaned: Partial<Record<InquiryFieldName, string>> = {};

  for (const field of Object.keys(INQUIRY_LIMITS) as InquiryFieldName[]) {
    const val = body[field];
    if (val === undefined || val === null) continue;
    if (typeof val !== "string") {
      notStrings.push(field);
      continue;
    }
    if (val.length > INQUIRY_LIMITS[field]) {
      tooLong.push(field);
      continue;
    }
    cleaned[field] = cleanInquiryText(val, MULTILINE_INQUIRY_FIELDS.has(field));
  }

  if (notStrings.length > 0) {
    return {
      ok: false,
      status: 400,
      error: "Expected text for these fields.",
      fields: notStrings,
    };
  }

  if (tooLong.length > 0) {
    return {
      ok: false,
      status: 400,
      error: "Some fields are longer than allowed.",
      fields: tooLong.map((f) => ({ field: f, max: INQUIRY_LIMITS[f] })),
    };
  }

  // Reject explicitly provided unsafe originatingPath schemes (javascript:, data:, http:, //)
  const rawOriginatingPath = cleaned.originatingPath ?? "";
  let originatingPath = "";
  if (rawOriginatingPath !== "") {
    if (
      rawOriginatingPath.startsWith("//") ||
      /^[a-z][a-z0-9+.-]*:/i.test(rawOriginatingPath)
    ) {
      return {
        ok: false,
        status: 400,
        field: "originatingPath",
        error: "Invalid originatingPath.",
      };
    }
    originatingPath = sanitizeOriginatingPath(rawOriginatingPath);
  }

  const name =
    cleaned.name ||
    [cleaned.firstName, cleaned.lastName].filter(Boolean).join(" ").trim();
  const phone = cleaned.phone ?? "";
  const email = cleaned.email ?? "";
  const address = cleaned.address ?? "";
  const city = cleaned.city ?? "";
  const message = cleaned.message || cleaned.needs || "";
  const contactMethod = cleaned.contactMethod ?? "";
  const problem = cleaned.problem ?? "";
  const source = cleaned.source || "unknown";

  if (!name) {
    return {
      ok: false,
      status: 400,
      field: "name",
      error: "Missing required fields: name and a phone number or email address.",
    };
  }

  const phoneValid = phone !== "" && isValidInquiryPhone(phone);
  const emailValid = email !== "" && isValidInquiryEmail(email);

  if (email !== "" && !emailValid && !phoneValid) {
    return {
      ok: false,
      status: 400,
      field: "email",
      error: "Please enter a valid email address or phone number.",
    };
  }

  if (phone !== "" && !phoneValid && !emailValid) {
    return {
      ok: false,
      status: 400,
      field: "phone",
      error: "Please enter a valid phone number or email address.",
    };
  }

  if (!phoneValid && !emailValid) {
    return {
      ok: false,
      status: 400,
      field: "contact",
      error: "Missing required fields: name and a phone number or email address.",
    };
  }

  return {
    ok: true,
    data: {
      name,
      phone,
      email,
      address,
      city,
      message,
      contactMethod,
      problem,
      source,
      originatingPath,
      replyToUsable: emailValid,
    },
  };
}

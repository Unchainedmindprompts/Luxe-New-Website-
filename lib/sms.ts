import { BUSINESS } from "./constants";

/**
 * Builds an `sms:` URI with an optional pre-filled starter message so
 * tapping "Text Us" or "Text a Window Photo" opens Messages with an
 * editable prompt instead of a blank compose screen.
 */
export function buildSmsHref(prompt?: string): string {
  const defaultPrompt =
    "Hi Mark — I have a quick question about window treatments (or can text a photo of my window): ";
  const body = prompt ?? defaultPrompt;
  return `sms:${BUSINESS.phoneE164}?body=${encodeURIComponent(body)}`;
}

export function buildCitySmsHref(cityName: string): string {
  return buildSmsHref(
    `Hi Mark — I'm looking at window treatments in ${cityName} and had a quick question: `
  );
}

export function buildProductSmsHref(productName: string): string {
  return buildSmsHref(
    `Hi Mark — I'm looking at ${productName} and wanted a quick ballpark or recommendation: `
  );
}

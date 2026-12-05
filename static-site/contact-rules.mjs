/**
 * The one definition of the contact-field rules. Loaded by the Node server
 * and by the browser (as /contact-rules.mjs), so it imports nothing.
 * Scripts that cannot import it are listed in scripts/contact-rules.test.mjs.
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const EMAIL_MAX_LENGTH = 120;

/** US and Canada: 10 digits, or 11 with the leading 1. */
export const PHONE_MIN_DIGITS = 10;
export const PHONE_MAX_DIGITS = 11;

export function validEmail(value) {
  return EMAIL_PATTERN.test(value) && value.length <= EMAIL_MAX_LENGTH;
}

export function phoneDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

export function validPhone(value) {
  const digits = phoneDigits(value);
  return digits.length >= PHONE_MIN_DIGITS && digits.length <= PHONE_MAX_DIGITS;
}

/** Strip control characters, collapse whitespace, trim, cut to max. */
export function clip(value, max) {
  return String(value || "").replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

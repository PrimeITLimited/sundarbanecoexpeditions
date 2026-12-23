const VALID_NUMBER_RE = /^\+?\d{7,15}$/;

export function normalizePhoneDigits(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[\s()-]/g, "");
}

export function isValidPhoneNumber(value) {
  const normalized = normalizePhoneDigits(value);
  return VALID_NUMBER_RE.test(normalized);
}

/**
 * Returns a safe `tel:` URL only when given a complete, unmasked phone number.
 * Returns `null` for masked development placeholders (e.g. "+880 17** *** ***").
 */
export function buildTelHref(number) {
  if (!isValidPhoneNumber(number)) return null;
  return `tel:${normalizePhoneDigits(number)}`;
}

/**
 * Returns a safe `https://wa.me/...` URL only when given a complete, unmasked
 * WhatsApp number. Returns `null` for masked development placeholders.
 */
export function buildWhatsAppHref(number, text) {
  if (!isValidPhoneNumber(number)) return null;
  const digits = normalizePhoneDigits(number).replace(/^\+/, "");
  const base = `https://wa.me/${digits}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

import { defaultLocale, isSupportedLocale } from "@/lib/i18n/config";
import { MissingTranslationError, UnsupportedLocaleError } from "./errors";

/**
 * Normalizes and validates a locale. Throws UnsupportedLocaleError for unknown
 * locales when `strict` is true; otherwise falls back to `defaultLocale`.
 */
export function resolveLocale(locale, { strict = false } = {}) {
  if (isSupportedLocale(locale)) return locale;
  if (strict) throw new UnsupportedLocaleError(locale);
  return defaultLocale;
}

/**
 * Picks a translation block from `{ translations: { en: ..., bn: ... } }`.
 * Falls back to `defaultLocale` if the requested locale block is absent.
 * Throws MissingTranslationError if neither exists.
 */
export function pickTranslation(record, locale, resource = "record") {
  const translations = record?.translations;
  if (!translations || typeof translations !== "object") {
    throw new MissingTranslationError(resource, record?.id ?? "unknown", locale);
  }

  if (translations[locale]) {
    return translations[locale];
  }

  if (translations[defaultLocale]) {
    return translations[defaultLocale];
  }

  throw new MissingTranslationError(resource, record?.id ?? "unknown", locale);
}

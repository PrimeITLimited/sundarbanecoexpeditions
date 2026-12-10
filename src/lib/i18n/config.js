export const locales = ["en", "bn"];
export const defaultLocale = "bn";

export function isSupportedLocale(locale) {
  return locales.includes(locale);
}

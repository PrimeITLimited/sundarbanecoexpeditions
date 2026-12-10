export const locales = ["en", "bn"];
export const defaultLocale = "en";

export function isSupportedLocale(locale) {
  return locales.includes(locale);
}

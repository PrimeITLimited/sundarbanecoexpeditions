import { loadCollection } from "./client";
import { InvalidDataError } from "./errors";
import { pickTranslation, resolveLocale } from "./localization";

const RESOURCE = "faqs";

/**
 * Returns localized FAQ items for a given group ("home", "contact", "packages", "details").
 * Passing no group returns all canonical FAQ items.
 */
export async function getFAQs(group, locale) {
  const lang = resolveLocale(locale);
  const data = await loadCollection(RESOURCE);
  if (!Array.isArray(data)) {
    throw new InvalidDataError(RESOURCE, "Expected an array of FAQ records");
  }

  const filtered = group
    ? data.filter((item) => Array.isArray(item.groups) && item.groups.includes(group))
    : data;

  return filtered.map((item) => {
    const t = pickTranslation(item, lang, RESOURCE);
    return {
      id: item.id,
      groups: item.groups,
      q: t.q,
      a: t.a,
    };
  });
}

import { loadCollection } from "./client";
import { InvalidDataError } from "./errors";
import { pickTranslation, resolveLocale } from "./localization";

const RESOURCE = "reviews";

export async function getReviews(locale) {
  const lang = resolveLocale(locale);
  const data = await loadCollection(RESOURCE);
  if (!Array.isArray(data)) {
    throw new InvalidDataError(RESOURCE, "Expected an array of review records");
  }

  return data.map((review) => {
    const t = pickTranslation(review, lang, RESOURCE);
    return {
      id: review.id,
      avatar: review.avatar,
      name: t.name,
      meta: t.meta,
      quote: t.quote,
    };
  });
}

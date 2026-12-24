import { loadCollection } from "./client";
import { InvalidDataError } from "./errors";
import { pickTranslation, resolveLocale } from "./localization";

const RESOURCE = "statistics";

export async function getStatistics(locale) {
  const lang = resolveLocale(locale);
  const data = await loadCollection(RESOURCE);
  if (!data?.intro || !data?.journey || !data?.about) {
    throw new InvalidDataError(RESOURCE, "Missing required statistics sections");
  }

  return {
    intro: {
      rating: data.intro.rating,
      tripsPlanned: data.intro.tripsPlanned.map((item) => ({
        id: item.id,
        value: item.value,
        label: pickTranslation(item, lang, RESOURCE).label,
      })),
    },
    journey: {
      stats: data.journey.stats.map((item) => {
        const t = pickTranslation(item, lang, RESOURCE);
        return {
          id: item.id,
          value: item.value,
          label: t.label,
          unit: t.unit,
        };
      }),
      tracking: {
        value: data.journey.tracking.value,
        label: pickTranslation(data.journey.tracking, lang, RESOURCE).label,
      },
    },
    about: {
      items: data.about.items.map((item) => ({
        id: item.id,
        value: item.value,
        ...(item.suffix ? { suffix: item.suffix } : {}),
        ...(item.decimals ? { decimals: item.decimals } : {}),
        label: pickTranslation(item, lang, RESOURCE).label,
      })),
    },
    availability: data.availability,
  };
}

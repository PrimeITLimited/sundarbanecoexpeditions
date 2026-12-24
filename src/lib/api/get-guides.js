import { loadCollection } from "./client";
import { InvalidDataError } from "./errors";
import { pickTranslation, resolveLocale } from "./localization";

const RESOURCE = "guides";

function localizeGuide(guide, locale) {
  const t = pickTranslation(guide, locale, RESOURCE);
  return {
    id: guide.id,
    image: guide.image,
    featuredOnHome: Boolean(guide.featuredOnHome),
    showInTeam: Boolean(guide.showInTeam),
    rating: guide.rating ?? null,
    years: guide.years,
    slotsLeft: guide.slotsLeft ?? null,
    progress: guide.progress ?? null,
    name: t.name,
    role: t.role,
    teamRole: t.teamRole ?? t.role,
    bio: t.bio,
    languages: t.languages,
    imageAlt: t.imageAlt ?? t.name,
  };
}

export async function getGuides(locale) {
  const lang = resolveLocale(locale);
  const data = await loadCollection(RESOURCE);
  if (!Array.isArray(data)) {
    throw new InvalidDataError(RESOURCE, "Expected an array of guide records");
  }
  return data.map((guide) => localizeGuide(guide, lang));
}

export async function getFeaturedGuide(locale) {
  const guides = await getGuides(locale);
  return guides.find((g) => g.featuredOnHome) ?? guides[0] ?? null;
}

export async function getTeamGuides(locale) {
  const guides = await getGuides(locale);
  return guides
    .filter((g) => g.showInTeam)
    .map((g) => ({
      id: g.id,
      image: g.image,
      name: g.name,
      role: g.teamRole,
      bio: g.bio,
      years: g.years,
      languages: g.languages,
      imageAlt: g.imageAlt,
    }));
}

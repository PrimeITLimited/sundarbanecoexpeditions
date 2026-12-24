import { loadCollection } from "./client";
import { DataNotFoundError, InvalidDataError } from "./errors";
import { pickTranslation, resolveLocale } from "./localization";

const RESOURCE = "packages";

async function loadRawPackages() {
  const data = await loadCollection(RESOURCE);
  if (!Array.isArray(data)) {
    throw new InvalidDataError(RESOURCE, "Expected an array of package records");
  }
  return data;
}

function localizePackage(pkg, locale) {
  const t = pickTranslation(pkg, locale, RESOURCE);

  return {
    id: pkg.id,
    slug: pkg.slug ?? pkg.id,
    category: pkg.category,
    homeCategory: pkg.homeCategory ?? pkg.category,
    featured: Boolean(pkg.featured),
    featuredOrder: pkg.featuredOrder ?? null,
    coverImage: pkg.coverImage,
    badge: t.badge ?? null,
    name: t.name,
    short: t.short,
    description: t.description,
    homeDescription: t.homeDescription ?? t.description,
    blurb: t.blurb,
    price: pkg.price,
    discount: typeof pkg.discount === "number" ? pkg.discount : 0,
    rating: pkg.rating,
    days: pkg.days,
    nights: pkg.nights,
    group: pkg.group,
    difficulty: {
      label: t.difficulty.label,
      level: pkg.difficultyLevel,
    },
    highlights: t.highlights,
    match: pkg.match,
    included: t.included,
    excluded: t.excluded,
    itinerary: t.itinerary,
    good: t.good,
    bring: t.bring,
    chart: {
      label: t.chart.label,
      values: pkg.chart.values,
      startMonth: pkg.chart.startMonth,
      tipIndex: pkg.chart.tipIndex,
      tip: t.chart.tip,
    },
    compare: {
      stay: t.compare.stay,
      meals: t.compare.meals,
      guide: pkg.compare.guide,
      permits: pkg.compare.permits,
      transfers: pkg.compare.transfers,
      flights: pkg.compare.flights,
      visa: pkg.compare.visa,
    },
    gallery: pkg.gallery.map((media, idx) => ({
      src: media.src,
      ratio: media.ratio,
      alt: t.galleryMeta[idx]?.alt ?? t.name,
      caption: t.galleryMeta[idx]?.caption ?? "",
    })),
    dayImages: pkg.dayImages,
    faq: t.faq,
    seo: t.seo,
  };
}

export async function getAllPackageIds() {
  const packages = await loadRawPackages();
  return packages.map((pkg) => pkg.id);
}

export async function getPackages(locale) {
  const lang = resolveLocale(locale);
  const packages = await loadRawPackages();
  return packages.map((pkg) => localizePackage(pkg, lang));
}

export async function getFeaturedPackages(locale) {
  const packages = await getPackages(locale);
  return packages
    .filter((pkg) => pkg.featured)
    .sort((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999));
}

/**
 * Finds a single package by ID (or slug). Returns `null` when not found,
 * matching Next.js `notFound()` usage patterns.
 */
export async function getPackageById(id, locale) {
  const lang = resolveLocale(locale);
  const packages = await loadRawPackages();
  const match = packages.find((pkg) => pkg.id === id || pkg.slug === id);
  return match ? localizePackage(match, lang) : null;
}

export const getPackageBySlug = getPackageById;

/**
 * Finds a package by ID and throws DataNotFoundError when missing.
 */
export async function requirePackageById(id, locale) {
  const pkg = await getPackageById(id, locale);
  if (!pkg) throw new DataNotFoundError(RESOURCE, id);
  return pkg;
}

export async function getRelatedPackages(id, locale, limit = 3) {
  const packages = await getPackages(locale);
  const current = packages.find((pkg) => pkg.id === id || pkg.slug === id);
  const others = packages.filter((pkg) => pkg.id !== current?.id && pkg.id !== id);
  if (!current) return others.slice(0, limit);

  return [
    ...others.filter((pkg) => pkg.category === current.category),
    ...others.filter((pkg) => pkg.category !== current.category),
  ].slice(0, limit);
}

// Hero + booking card configuration. Anything translatable lives in
// src/dictionaries/{en,bn}.json under `hero` (matched here by `id`).

export const heroVideo = "/sundarban.mp4";

// One entry per slide, in the same order as `hero.slides` in the dictionaries.
// `image` is optional: when set (e.g. "/hero/slide-1.jpg") it cross-fades over
// the shared background video while that slide is active. `null` = video only.
export const heroSlides = [{ image: null }, { image: null }, { image: null }];

export const heroSlideCount = heroSlides.length;

// Intl locale used for the date field, calendar and digits.
export const heroIntlLocale = { en: "en-GB", bn: "bn-BD" };

// Booking tabs. `href` is where Search sends the visitor (localized at runtime).
export const bookingTabs = [
  { id: "tours", href: "/packages" },
  { id: "hotels", href: "/destinations" },
  { id: "visa", href: "/visa" },
  { id: "experience", href: "/services" },
];

// `tours` is the badge count. The visible name comes from
// `hero.booking.destinations[id]` in the dictionaries.
export const bookingDestinations = [
  { id: "saudi-arabia", tours: 2 },
  { id: "united-states", tours: 1 },
  { id: "arab-emirates", tours: 1 },
  { id: "tokyo-japan", tours: 1 },
  { id: "paris-france", tours: 2 },
  { id: "sundarban", tours: 4 },
  { id: "maldives", tours: 3 },
  { id: "bali-indonesia", tours: 2 },
];

// Names come from `hero.booking.tourTypes[id]`.
export const bookingTourTypes = [
  "adventure",
  "family",
  "cruise",
  "wildlife",
  "honeymoon",
  "cultural",
];

export const customItineraryHref = "/contact";
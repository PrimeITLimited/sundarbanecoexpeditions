# Data Architecture Guide

This document describes the data architecture, localization structure, data-access layer, and backend-agnostic conventions used in this project. Follow these rules whenever adding a new page, section, dictionary entry, or data entity.

---

## 1. Core Separation of Responsibilities

The project strictly separates three concerns:

| Layer | Location | Responsibility |
|---|---|---|
| **Static Translations & Editorial Copy** | `src/dictionaries/en.json`, `src/dictionaries/bn.json` | Navigation labels, button text, form labels/errors, headings, accessibility labels, placeholders, and static editorial copy. |
| **Business Data (Current Provider: JSON Fixtures)** | `public/data/*.json` | Structured domain records (packages, reviews, FAQs, guides, statistics, booking options, site settings). Each record holds shared non-linguistic fields at the top level and localized text inside `translations.{en,bn}`. |
| **Data-Access Layer** | `src/lib/api/*.js` | Server-only retrieval, locale resolution, validation, error handling, and shaping into the exact structures pages and components consume. |

### Rules

1. **Never put business records inside `src/dictionaries/*.json`.** Packages, reviews, FAQs, guides, team members, statistics, contact numbers, emails, office addresses, opening hours, currency settings, and social links belong in `public/data/*.json`.
2. **Never read `public/data/*.json` directly from pages or components.** Always call a function from `@/lib/api`.
3. **Never import `@/lib/api/*` inside Client Components (`"use client"`).** `@/lib/api/client.js` is marked `import "server-only"`. Fetch data in Server Components (pages/layouts) or Route Handlers and pass resolved data down as props.
4. **Never store secrets or private credentials in `public/data/*.json`.** Everything in `public/` is publicly accessible over HTTP.
5. **Never hardcode phone numbers, WhatsApp numbers, emails, addresses, social URLs, or currency symbols in components or dictionaries.** Source them from `getSiteSettings(lang)`.

---

## 2. Data Flow

```text
Server Page / Layout / Route Handler
  ├── getDictionary(lang)        → src/lib/i18n/get-dictionary.js → src/dictionaries/{lang}.json
  └── get<Entity>(...)           → src/lib/api/get-<entity>.js
        ├── resolveLocale() / pickTranslation()  → src/lib/api/localization.js
        ├── Typed errors                         → src/lib/api/errors.js
        └── loadCollection(resource)             → src/lib/api/client.js
              └── (Current) node:fs/promises reading public/data/<resource>.json
              └── (Future)  HTTP fetch / SDK / CMS / DB client
        ↓
  Page composes dictionary labels + domain records
        ↓
  Components receive plain, locale-resolved props
```

---

## 3. Dictionaries (`src/dictionaries/en.json` and `bn.json`)

### Supported Locales

Configured in `src/lib/i18n/config.js`:

- `locales = ["en", "bn"]`
- `defaultLocale = "en"`
- `isSupportedLocale(locale)` validates route `[lang]` params.

`getDictionary(lang)` (`src/lib/i18n/get-dictionary.js`) dynamically imports the matching dictionary JSON file and returns `null` for unsupported locales.

`localizeHref(lang, href)` (`src/lib/i18n/routes.js`) is a **pure, client-safe** helper that prefixes internal paths with `/${lang}` and leaves external URLs, `mailto:`, `tel:`, `//`, and `#` anchors untouched.

### Current Top-Level Keys

Both `en.json` and `bn.json` must share the **exact same keys, nesting, value types, and array lengths**:

```text
navbar         # Menu items, help label, login label/href (logo & phone come from site-settings)
hero           # Award, slides copy, booking card labels, option display names (IDs come from booking-options)
intro          # Static quote, caption, image alt text, rating label, CTA text, stats card title
homeSections   # Home section divider labels
journey        # Heading, pills, image alts, slots template ("{count}"), quote, button
packages       # Home package section headings, filter labels, search placeholders, empty state, labels
reviews        # Section heading and control aria labels
topPackages    # Section heading, tagline, labels, statsLabels (duration/group label + unit)
faq            # Home FAQ heading, slots template, button label
footer         # Heading, bookNow, nav, infoLabels, places.label, followLabel, copyright, legal, backToTop
about          # Static copy for hero, story, stats (title/ticker), values, team (headings/labels), process, cta
contact        # Live-hours labels, hero channelLabels, main steps/promise, form labels/errors/success, location labels, faq heading
packagesPage   # common labels, hero, finder, catalog (labels + category map), story (labels + category map), compare (labels + row defs), promise, faq heading, cta (copy + channelLabels)
details        # breadcrumb, nav, hero, overview, gallery, included, itinerary, bestTime, essentials, booking, related, faq heading
```

### Writing Rules for Dictionaries

- **Keep key parity strict:** Every key added to `en.json` must be added to `bn.json` at the exact same path with the same data type.
- **Organize by page, then by section:** For a new page (e.g. `services`), add a top-level `"services"` key with nested section keys (`"hero"`, `"list"`, `"faq"`, etc.).
- **Use template tokens instead of splitting business values into copy:** E.g., `"Up to {count} guests"`, `"Only {count} seats left this month"`, `"© {year} Sundarbans Travel.co. All rights reserved."`.
- **Keep option IDs out of translation coupling:** For selectable lists (destinations, visa categories, tour types, countries, trip types), keep the canonical IDs in `public/data/*.json` and map display labels by ID in the dictionaries (e.g., `hero.booking.countries["bangladesh"]`).
- **Keep labels separate from values:** Store `"callUs": "Call us"` in dictionaries, and the actual phone number in `public/data/site-settings.json`.
- **Do not duplicate business data in dictionaries** even if a page uses a subset of fields—project or pick the needed fields from the canonical `get*` function.

---

## 4. Business Data Fixtures (`public/data/`)

All business collections live in `public/data/` as standalone JSON files.

### Multilingual Record Pattern

Language-independent values stay at the top level. All user-facing strings live under `translations.en` and `translations.bn`:

```json
{
  "id": "example-id",
  "category": "sundarban",
  "price": 9500,
  "translations": {
    "en": {
      "name": "Example Name",
      "description": "English description"
    },
    "bn": {
      "name": "উদাহরণ নাম",
      "description": "বাংলা বিবরণ"
    }
  }
}
```

Do **not** create separate files like `packages-en.json` and `packages-bn.json`.

### Current Fixture Inventory

| File | Shape | Canonical Contents |
|---|---|---|
| `packages.json` | Array (8) | Single canonical collection for all packages (`classic`, `trail`, `sunrise`, `houseboat`, `photo`, `birds`, `coxs`, `bangkok`). Top-level shared fields: `id`, `slug`, `category`, `homeCategory`, `featured`, `featuredOrder`, `coverImage`, `price`, `discount`, `rating`, `days`, `nights`, `group`, `difficultyLevel`, `match`, `chart` (`values`, `startMonth`, `tipIndex`), `compare` booleans, `gallery` (`src`, `ratio`), `dayImages`. Localized `translations.{en,bn}`: `badge`, `name`, `short`, `description`, `homeDescription`, `blurb`, `difficulty.label`, `highlights`, `included`, `excluded`, `itinerary`, `good`, `bring`, `chart` (`label`, `tip`), `compare` (`stay`, `meals`), `galleryMeta` (`alt`, `caption`), `faq`, `seo` (`title`, `description`). |
| `reviews.json` | Array (8) | `id`, `avatar`, `translations.{en,bn}: { name, meta, quote }`. |
| `faqs.json` | Array (17) | `id`, `groups` (`"home"`, `"contact"`, `"packages"`, `"details"`), `translations.{en,bn}: { q, a }`. Shared FAQs list multiple groups (e.g., `["home", "packages"]`). Distinctly worded FAQs remain separate records. |
| `guides.json` | Array (5) | `id`, `image`, `featuredOnHome`, `showInTeam`, `rating`, `years`, `slotsLeft`, `progress`, `translations.{en,bn}: { name, role, teamRole, bio, languages, imageAlt }`. |
| `statistics.json` | Object | Sections: `intro` (`rating`, `tripsPlanned[]`), `journey` (`stats[]`, `tracking`), `about` (`items[]`), `availability` (`slotsLeft`, `progress`). Localized labels/units sit inside `translations.{en,bn}`. |
| `booking-options.json` | Object | Non-linguistic config and option IDs: `heroVideo`, `heroSlides`, `heroIntlLocale`, `customItineraryHref`, `bookingTabs`, `bookingDestinations`, `bookingTourTypes`, `countries`, `visaCategories`, `activityCategories`, `guestLimits`, `contactTrips`. |
| `site-settings.json` | Object | Single source for `siteName`, `brand`, `currency` (`code`, `symbol`), `contact` (`phone`, `whatsapp`, `email`), `office` (`mapQuery`, `addressLines`), `schedule` (`timeZone`, `open`, `close`, `closedDays`, localized `hours`/`days`), and `social[]`. |

### Single Source of Truth Notes

- **Packages:** All views (Home slider, Home featured section, `/packages` catalog/finder/compare, `/packages/[id]` detail pages, related packages, `generateStaticParams`, `generateMetadata`, JSON-LD) read from `public/data/packages.json` through `src/lib/api/get-packages.js`. When a section needs a projection (such as `homeCategory` / `homeDescription` on Home, or `stats` derived from `days`/`group`), derive it in the page or service—never duplicate package records.
- **Contact Numbers & Placeholders:** Masked placeholders (containing `*`) are stored in `site-settings.json`. `src/lib/contact/links.js` (`isValidPhoneNumber`, `buildTelHref`, `buildWhatsAppHref`) returns `null` for masked/invalid numbers so broken `tel:` or `wa.me` links are not generated. Replacing the masked values in `site-settings.json` with valid unmasked numbers activates all phone and WhatsApp links across the site.
- **Note on `BackToTop`:** If `settings.contact.whatsapp.href` is `null`, `src/components/layout/BackToTop.jsx` falls back to `"https://wa.me/?text=Chat%20on%20WhatsApp"` so the link target remains defined.

---

## 5. Data-Access Layer (`src/lib/api/`)

All services are exported from the barrel file `src/lib/api/index.js`.

### Core Modules

- **`client.js`** (`import "server-only"`): Exports `loadCollection(resource)`. Validates `resource` against safe characters, reads `public/data/<resource>.json` via `node:fs/promises`, parses JSON, and throws typed `DataError` / `InvalidDataError` on missing files, read errors, malformed JSON, or non-object roots. Using `node:fs/promises` avoids HTTP self-fetches during Next.js static generation (`generateStaticParams` / `cacheComponents`).
- **`errors.js`**: Typed errors:
  - `DataError` (base, with `code`: `"MISSING_DATA"`, `"FETCH_ERROR"`, etc.)
  - `DataNotFoundError` (`code: "NOT_FOUND"`)
  - `InvalidDataError` (`code: "INVALID_DATA"`)
  - `UnsupportedLocaleError` (`code: "UNSUPPORTED_LOCALE"`)
  - `MissingTranslationError` (`code: "MISSING_TRANSLATION"`)
- **`localization.js`**:
  - `resolveLocale(locale, { strict = false })` — validates locale or falls back to `defaultLocale` (`"en"`).
  - `pickTranslation(record, locale, resource)` — returns `record.translations[locale]`, falling back to `record.translations[defaultLocale]`, or throwing `MissingTranslationError` if neither exists.

### Service Functions

| Module | Exported Functions | Returns |
|---|---|---|
| `get-packages.js` | `getPackages(locale)` | All 8 canonical packages, localized and flattened (with `difficulty`, `chart`, `compare`, `gallery`, `faq`, `seo`, etc.). |
| | `getAllPackageIds()` | Array of package IDs (used by `generateStaticParams`). |
| | `getFeaturedPackages(locale)` | Filtered (`featured: true`) and sorted by `featuredOrder` from the same canonical collection. |
| | `getPackageById(id, locale)` / `getPackageBySlug(id, locale)` | Localized package matching `id` or `slug`, or `null` if not found. |
| | `requirePackageById(id, locale)` | Same as `getPackageById`, but throws `DataNotFoundError` if missing. |
| | `getRelatedPackages(id, locale, limit = 3)` | Other packages ordered with same-category matches first, sliced to `limit`. |
| `get-reviews.js` | `getReviews(locale)` | Localized review records (`id`, `avatar`, `name`, `meta`, `quote`). |
| `get-faqs.js` | `getFAQs(group, locale)` | Localized FAQ items filtered by `group` (`"home"`, `"contact"`, `"packages"`, `"details"`), or all items if `group` is omitted. |
| `get-guides.js` | `getGuides(locale)` | All localized guide records. |
| | `getFeaturedGuide(locale)` | First guide with `featuredOnHome: true`. |
| | `getTeamGuides(locale)` | Guides with `showInTeam: true`, shaped with `role: teamRole`. |
| `get-statistics.js` | `getStatistics(locale)` | Localized `{ intro, journey, about, availability }` metrics. |
| `get-booking-options.js` | `getBookingOptions()` | Non-linguistic booking config, option IDs, `guestLimits`, and `contactTrips` (also used by `POST /api/contact`). |
| `get-site-settings.js` | `getSiteSettings(locale)` | Localized brand, currency, contact (with computed `href` and `isConfigured` flags), office, schedule, and social links. |
| `get-navbar.js` | `getNavbarData(lang)` | Composes `dictionary.navbar` + `getSiteSettings(lang)` + `localizeHref()` for the server layout. |

### Shared Contact Helpers (`src/lib/contact/links.js`)

Pure, client-safe helpers (safe to import in both server and client modules):

- `normalizePhoneDigits(value)`
- `isValidPhoneNumber(value)` — checks `/^\+?\d{7,15}$/` after stripping spaces, parentheses, and hyphens.
- `buildTelHref(number)` — returns `tel:...` or `null` if invalid/masked.
- `buildWhatsAppHref(number, text?)` — returns `https://wa.me/...` (with optional encoded `text`) or `null` if invalid/masked.

---

## 6. How to Add Data for a New Section or Page

### Case A: Static copy / UI text only (no business entity)

1. Add a new key block in `src/dictionaries/en.json` under the page key (e.g., `services.hero`).
2. Add the exact matching key block in `src/dictionaries/bn.json`.
3. In the Server Component (`src/app/(localized)/[lang]/<route>/page.jsx`):
   ```js
   const dictionary = await getDictionary(lang);
   if (!dictionary?.services) notFound();
   ```
4. Pass `dictionary.services.<section>` as props to the section component.

### Case B: Section or page consuming existing business data

1. Reuse the existing `get*` function(s) from `@/lib/api` in the Server Component—do not create duplicate fixture files or duplicate dictionary arrays.
   ```js
   import { getDictionary } from "@/lib/i18n/get-dictionary";
   import { getPackages, getFAQs, getSiteSettings } from "@/lib/api";

   const [dictionary, packages, faqs, settings] = await Promise.all([
     getDictionary(lang),
     getPackages(lang),
     getFAQs("services", lang),
     getSiteSettings(lang),
   ]);
   ```
2. If you need a new FAQ group (e.g., `"services"`), add `"services"` to the relevant records' `groups` array in `public/data/faqs.json` (or add new FAQ records if wording differs).
3. If you need a subset or derived view of an existing entity (e.g., packages by category), add a focused helper in `src/lib/api/get-<entity>.js` that operates on the canonical collection rather than creating a second JSON file.

### Case C: Brand-new business entity (e.g., `destinations`, `visas`, `services`)

Follow the exact same pattern used for `packages`, `reviews`, and `guides`:

1. **Create the fixture** at `public/data/<entity>.json`:
   - Array of records (or object for singleton config).
   - Shared/non-linguistic fields at the top level (`id`, `slug`, `category`, numeric/boolean values, asset paths).
   - All translatable fields inside `translations: { en: { ... }, bn: { ... } }` with matching keys in both locales.
2. **Create the service** at `src/lib/api/get-<entity>.js`:
   - Read via `loadCollection("<entity>")` from `./client`.
   - Validate root shape and throw `InvalidDataError` if malformed.
   - Normalize locale via `resolveLocale(locale)` from `./localization`.
   - Resolve translations via `pickTranslation(record, lang, "<entity>")`.
   - Return flat, component-ready localized objects.
   - For detail lookup functions (`get<Entity>BySlug(slug, locale)`), return `null` when missing (for `notFound()`), and optionally provide `require<Entity>BySlug()` throwing `DataNotFoundError`.
   - For dynamic routes (`/[slug]`), also export `getAll<Entity>Ids()` for `generateStaticParams()`.
3. **Export from the barrel** in `src/lib/api/index.js`.
4. **Add static UI labels** for the new page/sections under a matching top-level key in both `src/dictionaries/en.json` and `src/dictionaries/bn.json`.
5. **Wire the Server Page** (`src/app/(localized)/[lang]/<route>/page.jsx`):
   - Validate `isSupportedLocale(lang)` and call `notFound()` if invalid.
   - Fetch dictionary and business data in parallel with `Promise.all`.
   - Pass resolved props down to components.
   - Note: `next.config.mjs` enables `cacheComponents: true` and `partialPrefetching: true`. Dynamic detail pages follow the pattern in `src/app/(localized)/[lang]/packages/[id]/page.jsx` (`generateStaticParams`, `"use cache"` inside `generateMetadata`, and `<Suspense>` around the async content component).
6. **Keep server/client boundaries clean:** Never import anything from `src/lib/api/*` into a `"use client"` file. If a client component needs a pure formatter or helper (like `localizeHref` or `buildWhatsAppHref`), put it in `src/lib/i18n/` or `src/lib/contact/`.
7. **For API Route Handlers** (like `src/app/api/contact/route.js`), import from `@/lib/api/*` on the server to reuse canonical option lists/settings instead of duplicating allow-lists.

---

## 7. Replacing Local JSON Fixtures with a Backend Later

The data-access layer is designed so pages, layouts, and components do **not** change when a backend/API/CMS/database is introduced:

1. **Swap `src/lib/api/client.js`** to fetch from the backend base URL (e.g., server-only env var like `API_BASE_URL` or `process.env.NEXT_PUBLIC_API_URL`) instead of reading `public/data/*.json` via `node:fs/promises`.
   - Keep `client.js` marked `import "server-only"`.
   - Map HTTP/network failures to `DataError` (`code: "FETCH_ERROR"`), `404` responses to `DataNotFoundError` (`code: "NOT_FOUND"`), and invalid JSON/payloads to `InvalidDataError` (`code: "INVALID_DATA"`).
   - Configure Next.js caching/revalidation in the provider layer (`cache: "force-cache"`, `next: { revalidate }`, or cache tags) as required by the backend.
2. **Adapt field mapping inside `src/lib/api/get-*.js`** only if the backend response shape differs from the current fixture schema.
   - Preserve the return shapes of `getPackages`, `getPackageById`, `getReviews`, `getFAQs`, `getGuides`, `getStatistics`, `getBookingOptions`, `getSiteSettings`, and `getNavbarData`.
   - Keep translation resolution in `get-*.js` (or forward `?locale=${lang}` to the backend if the backend handles localization).
3. **Remove `public/data/*.json`** only after all `get*` services are verified against the live backend.

---

## 8. Data Integrity Checklist (Before Committing Data Changes)

- Both `src/dictionaries/en.json` and `src/dictionaries/bn.json` parse cleanly and have identical key structures, types, and array lengths.
- No business records (packages, reviews, FAQs, guides, stats, contact info) were added to dictionaries.
- Every record in `public/data/*.json` has matching `translations.en` and `translations.bn` keys.
- In `packages.json`, every record has identical top-level and translation keys, `gallery.length === galleryMeta.length`, and `itinerary.length === days` in both locales.
- All asset paths referenced in fixtures exist under `public/`.
- No `"use client"` file imports from `@/lib/api/*`.
- `npm run build` succeeds cleanly.

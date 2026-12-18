# Sundarban Tour & Travels

## Multilingual routing

The application supports English (`en`) and Bangla (`bn`) routes:

- `/en` and `/bn`
- `/en/about`, `/bn/about`
- `/en/services`, `/bn/services`
- `/en/destinations`, `/bn/destinations`
- `/en/packages`, `/bn/packages`
- `/en/visa`, `/bn/visa`
- `/en/pages`, `/bn/pages`
- `/en/contact`, `/bn/contact`
- `/en/login`, `/bn/login`

The root `/` redirects to `/en`. Unsupported locale values render a not-found response.

## Adding translations

Dictionary files are stored in `src/dictionaries/`:

- `en.json`
- `bn.json`

Locale support is centralized in `src/lib/i18n/config.js`. Server components load dictionaries through `src/lib/i18n/get-dictionary.js`. Keep matching keys in both dictionaries and use the same structure for future sections.

## Adding localized routes

Create route folders under `src/app/[lang]/`. Static routes should validate `lang` with `isSupportedLocale()` and read `await params` in Next.js server components. Dynamic detail routes use `[slug]` below the appropriate locale route.

## Navbar localization

`src/lib/i18n/routes.js` creates the existing `navbarData` shape from the active dictionary. Internal links receive the current locale prefix, while `tel:`, `mailto:`, external, and hash URLs remain unchanged. The localized object is passed by `src/app/[lang]/layout.jsx` to the existing `Navbar` and `MobileDrawer` components. Preserve their JSX, classes, animations, and interactions when updating content.

## SEO

The locale layout provides dynamic language metadata and reciprocal English/Bangla alternate URLs. `src/app/sitemap.js` includes both language versions of each static route. Set `NEXT_PUBLIC_SITE_URL` in production for absolute canonical and sitemap URLs.

## UI preservation

Future translation changes must not alter the existing Navbar markup, CSS classes, animations, dropdown behavior, or mobile drawer behavior.

---

# requirements
1. Glassy(navbar, footer) Sections-Redesign( make small FAQ, Package section animation),
## new addon
2. implement parallax bg, better UI/UX design flow and colors palate change.
## Must Do
3. Repo Setup and Vercel Deploy ( in new vercel ). [Done!]
## New Pages add
4. Package page and details page.

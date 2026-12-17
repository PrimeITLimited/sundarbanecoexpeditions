# Project Development Guidelines

## Architecture overview

This project uses Next.js App Router with JavaScript and a locale-first URL structure. English and Bangla routes are implemented under `src/app/[lang]/`.

The root `src/app/page.jsx` redirects `/` to the default locale, currently `/en`. The root layout preserves the project fonts, global CSS, and HTML/body structure. The locale layout validates the current locale, loads localized Navbar data, and integrates the shared Navbar.

## Source directories

- `src/app/` — App Router layouts, pages, locale routing, and `sitemap.js`.
- `src/app/[lang]/` — Localized page tree for `en` and `bn`.
- `src/components/home/` — Home-specific reusable components.
- `src/components/layout/` — Shared layout components including `Navbar`, `MobileDrawer`, and `BackToTop`.
- `src/dictionaries/` — Centralized English and Bangla JSON dictionaries.
- `src/lib/i18n/` — Locale configuration, server-side dictionary loading, and locale-aware link helpers.
- `src/lib/gsap.js`, `src/lib/motion.js`, `src/lib/ui.js` — Existing animation, motion, and UI utility modules.
- `src/data/` — Reserved for application data. It is currently not used by the Navbar, whose localized data comes from dictionaries.
- `public/` — Static assets such as images and videos.
- `src/app/globals.css` — Global styles and Tailwind/global design configuration.

## Shared components

Reuse components in `src/components/layout/` and `src/components/home/`. Localization is content integration: pass translated values or localized data through existing props without changing component structure or behavior.

The Navbar and MobileDrawer share the same `navbarData` contract. Do not replace or duplicate these components for individual languages.

## UI preservation

- Existing UI designs are finalized unless the user explicitly requests a change.
- Do not redesign or reconstruct existing interfaces.
- Do not modify existing JSX structure or markup for translation work.
- Do not change CSS classes, styling, spacing, responsive behavior, typography, colors, or layout.
- Do not alter GSAP, Framer Motion, dropdown, drawer, or navigation interactions.
- Localization must change content, not visual presentation.
- Preserve existing component props and data contracts when adding localization.
- Existing design documentation must remain untouched.
- Only the Navbar and MobileDrawer are finished UI. Every other section (hero, booking card, promo banners, feature card, package listings, and later sections) is new work and must follow the guidelines below.

## Future UI implementation

Before building or changing any new UI section, read [ui-instructions.md](./ui-instructions.md). It defines the page flow, the reference screenshots to match, responsive behavior, and the project rules for theme tokens (no hardcoded colors), shared motion, reusable components, and content kept out of JSX. Do not guess the design. Follow the screenshots it points to.

## Documentation

- [Multilingual architecture](./i18n.md)
- [Localized routing](./routing.md)
- [UI instructions for new sections](./ui-instructions.md)
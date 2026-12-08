# UI Instructions: GoFly Travel (Navbar, Hero, Packages Intro)

Style-only guide for an AI agent. It defines look, structure, responsiveness and motion. It does NOT define page content/data logic. Follow it exactly when building or extending the UI.

## Read order
1. `01-theme.md`: color tokens, fonts, radius, shadow, z-index (single source of truth)
2. `02-navbar-hero.md`: navbar, mobile drawer, hero slider, booking card
3. `03-packages-section.md`: promo banners, feature card, section heading, floating extras
4. `04-responsive.md`: breakpoints and desktop-vs-mobile rules per component
5. `05-animations.md`: ONE motion language (tokens, `transition-ui`, `lib/motion.js`, per-component behavior)
6. `06-code-structure.md`: DRY rules, data-driven content, folders, reusable components, final checklist, retrofit list for existing `src/`

## Stack (fixed)
- Next.js App Router + Tailwind CSS v4 (mobile-first). `"use client"` only on interactive components. Files may be `.jsx`/`.js` or `.tsx`/`.ts`; match the project.
- GSAP (+ `ScrollTrigger`) for complex motion via `lib/motion.js`; the `transition-ui` class for ALL simple hover/focus transitions.
- Icons: `react-icons` ONLY (no emoji, no inline icon SVG except the hand-drawn ellipse/ring).
- Fonts via `next/font/google`: Poppins, Playfair Display (italic), Anton.

## Global rules
1. **Colors: zero hardcoding.** No hex, `rgb()`, or Tailwind palette names (`white`, `black`, `red-500`...) anywhere (JSX, CSS outside the `@theme`, SVG, GSAP, data). Use tokens from `01-theme.md` (`bg-primary`, `text-ink`, `text-on-dark`, `bg-scrim/30`). Missing color = add a token first. Same for fonts, radii, shadows.
1b. **DRY + data-driven.** No repeated markup/classes/tween code; lists, links, labels, tabs, options, pills, features, slides live in `src/data/*.js` and are mapped. See `06`.
1c. **One motion language.** All timing/easing from motion tokens (feel = navbar dropdown: slow soft fade-in, faster fade-out). Never write `duration-*`, `ease-*`, `delay-*` or raw GSAP numbers in components. See `05`.
2. Mobile-first: write base classes for mobile, add `md:`/`lg:`/`xl:` upwards.
3. Two containers only: `.container-wide` (navbar) and `.container-main` (all content, `max-w-[1300px]`). Both `mx-auto px-4 md:px-6`.
4. Every interactive element: visible `hover:` and `focus-visible:ring-2 ring-primary`, `cursor-pointer`, min touch target 40px.
5. Images: `next/image`, `fill` + `object-cover`, `priority` for hero slide 1, always `alt`.
6. Respect `prefers-reduced-motion`: skip GSAP timelines, show final state.
7. One component per file under `components/` (see structure). No giant files.
8. Text on photos needs the dark overlay from `02`. Never place `text-on-dark` on a bare image.

## Suggested structure
```
data/         navbar booking hero promos features sections (content only)
lib/          gsap.js motion.js ui.js
hooks/        useScrolled useLockScroll ...
components/ui/      Button IconButton Pill Field Tabs Dropdown Accordion Container Reveal Logo
components/layout/  Navbar MobileDrawer BackToTop CursorFollower
components/home/    Hero BookingCard PromoBanner FeatureCard SectionHeading
app/globals.css     tokens + transition-ui + .bg-topo (01-theme.md)
```

## Don'ts
- No random colors/gradients outside tokens. No box-shadows heavier than `shadow-card`.
- No hover that fades differently from the rest of the site (every one uses `transition-ui`).
- No layout shift on scroll (navbar becoming fixed must not move content).
- No animating `width/height/top/left`; animate `transform` and `opacity` only (exception: drawer accordion height).

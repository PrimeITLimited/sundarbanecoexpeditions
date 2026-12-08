# 03 Promo Banners + Feature Card + Section Heading

Directly after the booking card. Wrapper: `container-main py-12 lg:py-16 space-y-6`.

## Promo banners (`PromoBanner`, reusable via props `theme`)
**Data:** `data/promos.js` array; `.map()` into `PromoBanner`. `theme` maps to a token pair (`sky` / `accent`) in one lookup object, not inline conditionals.
Grid: `grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6`. Each banner: `relative overflow-hidden rounded-banner min-h-[240px] lg:h-[294px] p-6 lg:p-8 text-on-dark`.
- **Theme A:** `bg-sky`. **Theme B:** `bg-accent`. Both have a faint concentric wavy line pattern (class `.bg-topo` defined in globals.css from tokens, `opacity-20`, `absolute inset-0`) behind content.
- **Left text column** (`relative z-10 w-[55%]`):
  1. Script eyebrow (`font-script italic text-xl lg:text-2xl`): "Eid Spacial Offer" / "Christmas Offer".
  2. Headline (`font-display text-lime text-4xl lg:text-5xl leading-none`, optional `text-shadow` dark 2px): "Puket Island" / "Egypt Package".
  3. Pill (theme A only): `inline-block bg-lime text-ink font-semibold text-sm px-3 py-0.5 rounded-pill` "04 Days, 03 Nights".
  4. "Total Price" label with dotted decorations: flex row `before:` and `after:` small dots + thin lines (`border-t border-on-dark/70`), `text-sm lg:text-base`.
  5. Price box: `border border-on-dark/80 rounded-lg px-6 py-3 mt-1` with price `font-display text-lime text-4xl lg:text-5xl` ("$299.00"/"$399.00") and below it "Per Person Only" (`text-xs font-medium`). Price box has bracket-corner look: only corners emphasized via 4 small `border-on-dark` corner pseudo-elements (optional).
- **Right image column:** `absolute right-0 bottom-0 w-[55%] h-full`; PNG cut-out of a tilted phone-frame with a landscape slice (island/beach, pyramids) popping out of the phone, soft shadow. Use `next/image` `object-contain object-bottom`. Banner B adds a yellow splash badge (`absolute top-[18%] left-[52%] z-10`, 80px, `bg-highlight` blob, text "04" large + "Days" small, `text-ink font-display`) and a red map-pin (`FaMapMarkerAlt`, `text-danger`, 40px) near the phone top-right.
- **Mobile:** stack banners, keep two-column inner layout (text left 55% / image right) with reduced sizes: headline `text-3xl`, price `text-3xl`, banner `min-h-[220px] p-5`. Hide topographic pattern if cluttered.

## Feature card (`FeatureCard`)
**Data:** items from `data/features.js` (title, description, icon ref, badge token class); heading text and link from the same file.
`relative bg-cream rounded-card p-6 lg:p-10 overflow-hidden`; background: faint topographic contour lines (same `.bg-topo` class, `opacity-30`, `absolute inset-0 pointer-events-none`; no inline `rgb()`).
**Top row:** `flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4`.
- Left heading: `text-2xl md:text-3xl lg:text-[40px] font-semibold text-ink leading-snug`, two lines: "To Go Your Desired Place / Through our **GoFly.**" The word "GoFly." is wrapped in `relative inline-block` with a hand-drawn orange ellipse SVG (`stroke-accent`, `stroke-width 3`, `fill-none`, absolutely centered, slightly larger than the word, `pointer-events-none`). Animated draw (see 05).
- Right link: "View All Package." `text-sm font-semibold text-ink` + `FiArrowUpRight`; `hover:text-primary`. On mobile it sits below heading, left-aligned.
**Feature items:** `mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10`. Each item: `flex gap-4 items-start`:
- Icon badge: `w-[50px] h-[50px] rounded-full grid place-items-center text-ink shrink-0`; bg alternates `bg-accent` / `bg-sky` / `bg-accent`. Icons: `PiCursorClickFill` (One Click Booking), `FaPercent` (Deals & Discounts, `text-on-primary` on `bg-sky`), `GiPodiumWinner`/`FaAward` (Local Guidance).
- Text: title `text-xl lg:text-2xl font-medium text-ink`; desc `mt-2 text-[15px] text-body leading-relaxed max-w-[320px]`.
Content: One Click Booking / Deals & Discounts / Local Guidance.

## Section heading (`SectionHeading`)
**Data:** `title`/`subtitle` come from `data/sections.js` entries.
Centered block, `mt-16 lg:mt-20 text-center max-w-[640px] mx-auto`: H2 `text-3xl lg:text-5xl font-semibold text-ink` ("Popular Travel Packages") + sub `mt-3 text-body text-base` (one-two lines). Props: `title`, `subtitle`. Reuse for every later section.

## Floating extras (global, in layout)
- **CursorFollower:** 20px circle `bg-primary/50`, fixed, follows pointer with lag (GSAP quickTo), `pointer-events-none z-[80]`, scales 1.8 over links/buttons. Hidden on touch (`@media (hover:none)`) and `<lg`.
- **BackToTop:** fixed `bottom-6 right-6 z-[80]` 44px `bg-surface` circle, `shadow-card`, `FaArrowUp` (`text-primary`) inside an SVG progress ring (`stroke-primary`, shows scroll %). Hidden until scrollY>300 (fade/scale via `transition-ui`). Click: smooth scroll to top.

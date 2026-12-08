# 06 Code Structure: DRY + data-driven

## Principles
1. **DRY.** Same markup/classes/logic needed twice -> extract it (component, hook, helper, or data). Three similar blocks is always a bug.
2. **Data-driven UI.** Any list, link set, label group, option set, pill/tab set, feature/promo/slide set, or text likely to change lives in `src/data/*.js` as an exported object/array; components only `.map()` it. No literals for these inside JSX.
3. **Components are dumb.** They receive props/data; they do not own content.
4. **One source of truth** for: colors/timing (`globals.css`), motion helpers (`lib/motion.js`), content (`data/`), shared class strings (`lib/ui.js`).
5. Before writing a component, check `components/ui/` and `lib/` for an existing one. Extend it with a prop instead of cloning it.

## Folders
```
src/
  data/        navbar.js booking.js hero.js promos.js features.js sections.js ...   (content only, no JSX)
  lib/         gsap.js motion.js ui.js (class helpers) utils.js
  hooks/       useScrolled.js useLockScroll.js useDropdown.js useMediaQuery.js
  components/
    ui/        Button, IconButton, Pill, Field, Tabs, Dropdown, Accordion, Container, Reveal   (generic, reusable)
    layout/    Navbar, MobileDrawer, BackToTop, CursorFollower
    home/      Hero, BookingCard, PromoBanner, FeatureCard, SectionHeading   (page sections, built from ui/)
  app/         layout.jsx page.jsx globals.css
```
Page sections compose `ui/` pieces; `ui/` pieces never import from `home/` or `data/`.

## What must be data (examples)
| Thing | File | Shape |
|---|---|---|
| Nav menu, dropdown children, help, login, logo | `data/navbar.js` | `{ logo, menu:[{label,href,children?}], help, login }` (same object feeds desktop nav AND mobile drawer) |
| Booking tabs + fields per tab, select options, helper link | `data/booking.js` | `{ tabs:[{id,label,icon,fields:[{id,icon,label,sub,options?}]}], cta, helper }` |
| Hero slides | `data/hero.js` | `[{image,alt,title,subtitle}]` + `award:{label,stars}` |
| Promo banners | `data/promos.js` | `[{theme,eyebrow,title,pill?,price,unit,image,badge?}]` |
| Feature items | `data/features.js` | `[{title,description,icon,badge}]` (icon = react-icons component reference, badge = token class) |
| Section headings, footer links, social links, pills, filters | `data/*.js` | arrays of `{label,href|value,icon?}` |
Icons are stored in data as component references (`icon: FaPercent`) and rendered `<item.icon />`.

## Shared class helpers (`lib/ui.js`)
Repeated Tailwind strings become named exports, never copy-pasted. Example (replaces the duplicated nav-link class string):
```js
export const cx = (...c) => c.filter(Boolean).join(" ");
export const focusRing = "focus-visible:ring-2 focus-visible:ring-primary";
export const navPill = (active) => cx(
  "flex min-h-8 items-center gap-1 rounded-pill border px-3 text-[15px] font-semibold transition-ui",
  "hover:border-dashed hover:border-on-dark/40 hover:bg-on-dark/10",
  "focus-visible:border-dashed focus-visible:border-on-dark/40 focus-visible:bg-on-dark/10", focusRing,
  active ? "border-dashed border-on-dark/40 bg-on-dark/10" : "border-transparent");
export const circleBtn = cx("grid place-items-center rounded-full border border-on-dark/60 text-on-dark",
  "hover:border-primary hover:text-primary transition-ui", focusRing);
```
Or build `ui/` components (`<IconButton size="sm" />`, `<Pill active />`) that own these classes. Prefer components for anything with markup; helpers for class-only reuse.

## Required reusable pieces (create once, use everywhere)
- `Container` (`variant="main|wide"`), `Button` (variants `primary|ghost|outline`, `as` link/button, optional icon), `IconButton`, `Pill`/`Tab`, `Field` (icon + label + sublabel + popover), `Dropdown` (wraps `openPanel/closePanel`, used by nav dropdowns and booking selects), `Accordion` (drawer), `Reveal` (wraps `reveal()` for scroll-in), `SectionHeading`, `Logo` (used by navbar AND drawer with `tone` prop).
- Navbar desktop menu and mobile drawer both render from `navbarData.menu`; no second hardcoded list. Search button, Login button, phone block each exist once as a component and render in both places with a prop for size/tone.

## Checklist (agent must verify before finishing)
- [ ] No literal arrays/links/labels in JSX that belong in `data/`.
- [ ] No class string or tween block duplicated; grep for repeats.
- [ ] No hardcoded color (grep: `#[0-9a-f]{3,8}`, `rgb(`, `-white`, `-black`, `-red-`, `-gray-`, `-[#`).
- [ ] No `duration-`, `ease-`, `delay-`, `transition-colors|all|transform` in components; only `transition-ui` and `lib/motion.js`.
- [ ] No inline `style={{}}` except dynamic values (progress, dasharray) and `var(--*)` references.
- [ ] Icons only from `react-icons`; all `next/image` have `alt`; interactive elements have focus ring and aria labels.
- [ ] Files small: one component per file, under ~150 lines; split if larger.

## Retrofit: fix these in the existing `src/` first
1. `Navbar.jsx`: the nav-link class string appears twice and circle-button classes 3x -> move to `lib/ui.js` (`navPill`, `circleBtn`) or `ui/` components. Dropdown open/close tween code -> `lib/motion.js` (`openPanel`/`closePanel`) wrapped in a `ui/Dropdown`. Search + menu buttons duplicated for desktop/mobile -> one `IconButton`.
2. `Navbar.jsx` / `MobileDrawer.jsx` / `FeatureCard.jsx` / `BackToTop.jsx`: replace `text-white`, `border-white/*`, `bg-white/10`, `bg-black/30` with `text-on-dark`, `border-on-dark/*`, `bg-on-dark/10`, `bg-scrim/30`; button text `text-white` -> `text-on-primary`; FeatureCard inline `rgb(245 158 11 / ...)` gradient -> `.bg-topo`.
3. Replace every `duration-*`, `transition-colors`, `transition-transform`, `transition-all`, `transition-[...]` with `transition-ui`. Replace hardcoded GSAP numbers (`0.38`, `0.18`, `0.055`, `0.48`, `0.045`, `0.35`, `0.25`, `0.6`, `0.4`) with `getMotion()` values / helpers; drawer stagger 0.045 -> `stagger` token.
4. `FeatureCard.jsx`: move the `features` array (and heading text) to `data/features.js`.
5. `Navbar.jsx` search placeholder, `MobileDrawer.jsx` labels such as "Open menu"/"Close navigation menu" -> `data/navbar.js` (`search`, `aria` keys).
6. Use shared `Logo` in navbar and drawer (both currently render the passport+name block separately).

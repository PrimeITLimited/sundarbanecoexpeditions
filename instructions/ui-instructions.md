# UI Instructions (new UI work)

Navbar and MobileDrawer are finished. Everything else follows the screenshots plus the system below.

## Follow the screenshots
Reference screenshots (desktop and mobile) provided. Look at the screenshot for the section first and match its layout, hierarchy, spacing and mobile behavior. Use judgment for details the screenshots don't show.

Page flow: Navbar (done) → Hero slider (award, script line, stars, big H1, subtitle, dots) → Booking card overlapping the hero edge (pill tabs on top, 3 fields + Search button, "Custom Itinerary" link) → Promo banners (two colored cards, phone-frame image) → Feature card (cream card, ellipse around brand word, 3 icon items) → Section headings and the sections after them. Mobile is the same order in a single column, with layout switching at `lg`.

## Theme tokens (`src/app/globals.css`)
`globals.css` is the source of truth. Read it instead of memorizing values.
- Colors, fonts, radii, shadows and easings are `@theme` tokens, and Tailwind turns them into utilities (`bg-primary`, `text-on-dark`, `bg-scrim/30`, `rounded-card`, `shadow-card`, `font-display`).
- Use tokens only. No hex, `rgb()` or palette names (`white`, `red-500`), including in SVG, inline styles and GSAP (use `var(--color-*)` there).
- If a needed color, radius or shadow has no token, add it to `@theme` and use it.
- Named patterns such as `.bg-topo` and the containers (`.container-main`, `.container-wide`) live in `@layer components`. Add new reusable patterns there.

## Motion tokens (same file)
The feel is the navbar dropdown: a soft fade in that is slower than the fade out, with a small stagger.
- Shared tiers are `--motion-exit`, `--motion-enter`, `--motion-slide`, `--motion-reveal`, `--motion-stagger` and `--motion-distance`, plus the `--ease-smooth-*` curves.
- **Hover, focus and state changes:** use the `transition-ui` class.
- **Open/close, reveals, stagger, sliders, scroll:** use GSAP through `lib/motion.js`, which reads the same CSS variables.
- If a new component needs its own timing, add a token named `--motion-<component>-<what>` to `:root`, as the navbar does, and read it from there. Don't write durations, delays or easings inline.
- Animate `transform` and `opacity`, and keep reduced-motion support.

## Code
- Reuse existing components, `lib/ui.js` and `lib/motion.js` before writing new ones, and extract anything repeated.
- Keep content out of JSX. Translatable text goes in `src/dictionaries/` (`en` and `bn`) and non-text config in `src/data/`. Use the locale-aware link helper.
- Tailwind for style, GSAP for complex motion, `react-icons` for icons, `next/image` with `alt`.
- Keep focus rings, aria labels on icon buttons and 40px touch targets.

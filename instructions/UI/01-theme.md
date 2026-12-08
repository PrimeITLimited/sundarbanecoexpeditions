# 01 Theme Tokens (single source of truth)

All design values live in `src/app/globals.css`. Components use ONLY the utilities below. Nothing else defines color, font, radius, shadow, or timing.

## Colors: STRICT RULE
FORBIDDEN in components, data files, inline styles, SVG attributes, GSAP calls:
- hex (`#fff`), `rgb()/rgba()/hsl()`, Tailwind palette names (`white`, `black`, `red-500`, `yellow-300`, `gray-*`), arbitrary colors (`bg-[#...]`, `text-[rgb(...)]`).
- Needed a color that has no token? Add a token here first, then use it. Opacity variants of tokens are allowed (`bg-on-dark/10`, `border-line/60`).
- Inline styles/SVG/GSAP that need a color use `var(--color-*)` (or `color-mix(in srgb, var(--color-accent) 25%, transparent)`).
- Gradients/patterns go in `globals.css` as named classes built from tokens (e.g. `.bg-topo`), never inline.

```css
@theme {
  /* Brand */
  --color-primary: #1677ff;       /* CTA, active tab, links, dots */
  --color-primary-dark: #0b5ed7;  /* primary hover */
  --color-sky: #5aa4ff;           /* promo banner A, badge */
  --color-accent: #f59e0b;        /* promo banner B, icon badges, ellipse */
  --color-accent-dark: #e08a00;
  --color-lime: #c6f432;          /* promo headline/price/pill */
  --color-highlight: #fde047;     /* "04 Days" splash badge */
  --color-danger: #ef4444;        /* map pin */

  /* Neutrals / surfaces */
  --color-ink: #0b0b0b;           /* headings, dark navbar, text on light */
  --color-body: #4b5563;          /* paragraphs */
  --color-muted: #6b7280;         /* sublabels */
  --color-line: #e5e7eb;          /* borders */
  --color-surface: #ffffff;       /* cards, drawer, page bg */
  --color-cream: #fff1e0;         /* feature card bg */

  /* On-dark / overlays (replace white/black utilities) */
  --color-on-dark: #ffffff;       /* text/icons/borders over photos & dark navbar; also star */
  --color-on-primary: #ffffff;    /* text on primary/sky/accent fills */
  --color-scrim: #000000;         /* backdrops/gradients (use with /opacity) */
  --color-overlay: rgb(0 0 0 / 0.35); /* hero scrim */

  /* Fonts */
  --font-sans: var(--font-poppins), system-ui, sans-serif;
  --font-script: var(--font-playfair), serif;
  --font-display: var(--font-anton), Impact, sans-serif;

  /* Radius */
  --radius-pill: 9999px;  --radius-field: 0.5rem;
  --radius-card: 1.5rem;  --radius-banner: 1rem;

  /* Shadow */
  --shadow-card: 0 10px 40px rgb(0 0 0 / 0.12);
  --shadow-soft: 0 2px 10px rgb(0 0 0 / 0.06);

  /* Easing (CSS twins of GSAP power3.out / power2.in / power3.inOut) */
  --ease-smooth-out: cubic-bezier(0.215, 0.61, 0.355, 1);
  --ease-smooth-in: cubic-bezier(0.55, 0.085, 0.68, 0.53);
  --ease-smooth-in-out: cubic-bezier(0.645, 0.045, 0.355, 1);
}

:root {
  /* Motion tokens: the ONLY timing values in the project (see 05) */
  --motion-exit: 180ms;    /* leaving / closing / un-hover */
  --motion-enter: 380ms;   /* appearing / opening / hover-in (= navbar dropdown) */
  --motion-slide: 480ms;   /* drawers, panels, search bar */
  --motion-reveal: 800ms;  /* scroll reveals, page load */
  --motion-stagger: 55ms;  /* delay between siblings */
  --motion-distance: 8px;  /* default travel for fade-up/down */
}
```

## Global utility (in `@layer components`)
Every hover/focus/state transition in the app uses this single class. Components never write `duration-*`, `ease-*`, `delay-*`, `transition-colors`, `transition-all`, `transition-transform`.
```css
.transition-ui {
  transition-property: color, background-color, border-color, box-shadow, opacity, transform, fill, stroke;
  transition-duration: var(--motion-exit);
  transition-timing-function: var(--ease-smooth-in);
}
.transition-ui:hover, .transition-ui:focus-visible,
.group:hover .transition-ui, .group:focus-within .transition-ui,
.transition-ui[aria-expanded="true"], .transition-ui[data-active="true"] {
  transition-duration: var(--motion-enter);
  transition-timing-function: var(--ease-smooth-out);
}
```
Effect: fades in slowly with a soft ease-out, fades back quickly. Same feel as the navbar dropdown.
Topographic pattern used by promo/feature cards (tokens only, no inline rgb):
```css
.bg-topo {
  background-image:
    radial-gradient(ellipse at 20% 30%, transparent 0 28%, color-mix(in srgb, var(--color-accent) 25%, transparent) 29% 30%, transparent 31%),
    radial-gradient(ellipse at 80% 20%, transparent 0 32%, color-mix(in srgb, var(--color-accent) 18%, transparent) 33% 34%, transparent 35%);
}
```
Reduced motion: existing `prefers-reduced-motion` block in globals.css must stay.

## Utility map
| Need | Class |
|---|---|
| CTA | `bg-primary hover:bg-primary-dark text-on-primary transition-ui` |
| Link | `text-primary hover:underline transition-ui` |
| Dark navbar | `bg-ink text-on-dark` |
| Transparent navbar border | `border-on-dark/20` |
| Ghost hover on dark | `hover:bg-on-dark/10 hover:border-on-dark/40` |
| Backdrop | `bg-scrim/30` |
| Field | `border border-line rounded-field` |
| Card / Feature card | `bg-surface rounded-card shadow-card` / `bg-cream rounded-card` |
| Script / promo text | `font-script italic` / `font-display text-lime` |
| Body / muted | `text-body` / `text-muted` |

## Type scale (Poppins)
| Use | Mobile | Desktop | Weight |
|---|---|---|---|
| Hero H1 | `text-[32px] leading-tight` | `lg:text-[64px]` | 700 |
| Hero sub | `text-sm` | `lg:text-lg` | 500 |
| Script label | `text-base` | `lg:text-3xl` | Playfair italic |
| Section H2 | `text-3xl` | `lg:text-5xl` | 600 |
| Feature title | `text-xl` | `lg:text-2xl` | 500 |
| Nav link | `text-[15px]` | same | 600 |
| Field label / sublabel | `text-sm / text-xs` | same | 500 / 400 |

## Layout
- `.container-main`: `mx-auto w-full max-w-[1300px] px-4 md:px-6`. `.container-wide`: same with `max-w-[1720px]`.
- Section rhythm `py-12 md:py-16 lg:py-20`; grid gap `gap-4 md:gap-6`.
- z-index: content 0, booking card 20, navbar 50, backdrop 60, drawer 70, floating 80.

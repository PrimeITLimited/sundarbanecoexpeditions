# 01 Theme Tokens (single source of truth)

Define once in `globals.css` (Tailwind v4 `@theme`). For Tailwind v3, map the same names in `tailwind.config.ts > theme.extend`. Components must use only these utilities.

```css
@theme {
  /* Colors */
  --color-primary: #1677ff;        /* buttons, active tab, links, dots, nav active text */
  --color-primary-dark: #0b5ed7;   /* hover of primary */
  --color-sky: #5aa4ff;            /* promo banner A bg */
  --color-accent: #f59e0b;         /* orange: banner B, icon badges */
  --color-accent-dark: #e08a00;
  --color-lime: #c6f432;           /* promo headline/price/pill */
  --color-star: #ffffff;           /* award stars */
  --color-cream: #fff1e0;          /* feature card bg */
  --color-ink: #0b0b0b;            /* headings, dark navbar */
  --color-body: #4b5563;           /* paragraph text */
  --color-muted: #6b7280;          /* field sublabels */
  --color-line: #e5e7eb;           /* field/tab borders */
  --color-surface: #ffffff;        /* cards, drawer, page */
  --color-overlay: rgb(0 0 0 / 0.35); /* hero dark scrim */

  /* Fonts (next/font variables) */
  --font-sans: var(--font-poppins), system-ui, sans-serif;   /* all UI text */
  --font-script: var(--font-playfair), serif;                /* italic accents */
  --font-display: var(--font-anton), Impact, sans-serif;     /* promo headlines/prices */

  /* Radius */
  --radius-pill: 9999px;
  --radius-field: 0.5rem;   /* inputs, login btn */
  --radius-card: 1.5rem;    /* booking card, feature card */
  --radius-banner: 1rem;    /* promo banners */

  /* Shadow */
  --shadow-card: 0 10px 40px rgb(0 0 0 / 0.12);
  --shadow-soft: 0 2px 10px rgb(0 0 0 / 0.06);
}
```

## Utility map (use these names)
| Need | Class |
|---|---|
| CTA bg / hover | `bg-primary hover:bg-primary-dark text-white` |
| Link | `text-primary hover:underline` |
| Dark navbar | `bg-ink` |
| Booking/field border | `border border-line rounded-field` |
| Card | `bg-surface rounded-card shadow-card` |
| Feature card | `bg-cream rounded-card` |
| Script text | `font-script italic` |
| Promo headline | `font-display text-lime tracking-tight` |
| Body text | `text-body`; muted `text-muted` |

## Type scale (Poppins)
| Use | Mobile | Desktop | Weight |
|---|---|---|---|
| Hero H1 | `text-[32px] leading-tight` | `lg:text-[64px]` | 700 |
| Hero sub | `text-sm` | `lg:text-lg` | 500, white |
| Script label ("The World Travel Award") | `text-base` | `lg:text-3xl` | Playfair italic 400 |
| Section H2 | `text-3xl` | `lg:text-5xl` | 600, `text-ink` |
| Feature title | `text-xl` | `lg:text-2xl` | 500 |
| Nav link | `text-sm` | `text-[15px]` | 600 |
| Field label / sublabel | `text-sm / text-xs` | same | 500 / 400 |

## Spacing/Layout
- `.container-main`: `mx-auto w-full max-w-[1300px] px-4 md:px-6`
- `.container-wide`: `mx-auto w-full max-w-[1720px] px-4 md:px-6`
- Section vertical rhythm: `py-12 md:py-16 lg:py-20`; grid gap `gap-4 md:gap-6`.
- z-index scale: content 0, booking card 20, navbar 50, drawer backdrop 60, drawer 70, floating (back-to-top/cursor) 80.

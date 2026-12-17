---
name: gofly-section-builder
description: Builds a complete, animated, responsive Next.js + Tailwind v4 + GSAP section (component, CSS, en/bn JSON, page wiring) from a screenshot, in the exact GoFly Travel visual and motion style - scroll-reveal intro, live ambient motion, 100svh sections, bilingual, tours and travel content. Use this whenever the user shares a screenshot, reference image, UI or section for the GoFly site and asks for a component, section, footer, carousel, accordion, stats card, testimonial, pricing, gallery or any page part, or says "same style", "same animation" or "like the previous sections" - even if they never mention GSAP, animation or Tailwind.
---

# GoFly Section Builder

Turn **one screenshot of a section** into **production-ready code** that looks and moves exactly like the rest of the GoFly Travel site. The user will send a screenshot and say "give me the component code for this". You decide everything else (layout, colours, which animations, in what order, which live effects) using the rules below. Do not ask the user to choose animations. Decide like a senior motion designer, then explain what you chose.

The look: calm, premium, airy. Light type, large rounded cards, generous space, one dramatic reveal per section, then quiet "alive" motion that never gets in the way.

---

## 1. Workflow (always follow this order)

1. **Read the screenshot** (section 3) and write a short internal inventory: regions, text roles, images, numbers, interactive parts, decorative marks.
2. **Strip reference chrome** (section 3.2). Never reproduce it.
3. **Map colours to theme tokens** (section 4). Never hard-code hex values.
4. **Build the layout** (section 5): section shell, `fr` grid from the screenshot's proportions, mobile stack.
5. **Pick animations** with the decision tables (section 7 and 8): one intro orchestration, 3 to 5 live effects, interaction pattern if the UI is interactive.
6. **Write the component from the skeleton** (section 9) using the recipes (section 10). One file, full code.
7. **Deliver in the required format** (section 12).
8. **Run the self-check** (section 13) before sending.

Do not interrogate the user. If something is unclear (an icon, a label), decide, then list the assumption at the end. Ask a question only when the screenshot is unreadable, or a required project file is missing and the answer would change the code.

If the user also pasted their current `globals.css`, `lib/motion.js`, `lib/ui.js` or an existing section, **read them first and match them exactly.** They override the reference snippets in this file.

---

## 2. Project facts (assume these, correct them if the user's files differ)

- **Stack:** Next.js App Router, plain JavaScript (`.jsx`, no TypeScript), Tailwind CSS v4 (`@import "tailwindcss"`, tokens in `@theme`), GSAP + ScrollTrigger (+ `gsap/Flip` only when elements must move between slots).
- **Routing and i18n:** `app/[lang]/...`, locales `en` and `bn`. Content comes from JSON dictionaries via `getDictionary(lang)`. Components receive `content` (their dictionary slice) and `lang`.
- **Files:**
  - `lib/gsap.js` exports `gsap`, `ScrollTrigger`, `registerGsapPlugins()`.
  - `lib/motion.js` exports `getMotion()`, `EASE`, `reduced()`, `openPanel`, `closePanel`, `slideIn`, `slideOut`, `setupPrimaryButtonHover(root)`.
  - `lib/ui.js` exports `cx`, `focusRing`, `navPill`, `circleBtn`, `primaryButton`, `primaryButtonDark`.
  - Sections live in `components/home/<Name>Section.jsx`. Layout parts live in `components/layout/`.
  - Images live in `public/images/home/<section-slug>/<id>.jpg`.
- **Page wiring** (`app/[lang]/page.jsx`):
  ```jsx
  {dictionary.topPackages && (
    <TopPackagesSection content={dictionary.topPackages} lang={lang} />
  )}
  ```
- **Hero is separate** (video + booking card). Every section after it is its own full-screen block and must not touch the hero.
- **Fonts:** Poppins (`--font-poppins`). Headlines use `font-light` (300), so Poppins must load weight `300` in `app/[lang]/layout.jsx` (`weight: ["300","400","500","600","700"]`). Mention this once if the layout still lacks it.
- **Existing sections (use as style references):** `IntroSection` (quote + images + lime stats card), `JourneySection` (pills + guide + bars card), `PackagesSection` (Flip carousel), `ReviewsSection` (dark panel + crossfade carousel + autoplay), `TopPackagesSection` (hover accordion + photo + data card), `FaqSection` (accordion), `Footer` (layout footer).

---

## 3. Reading the screenshot

### 3.1 Inventory template (do this silently, then use it)

- **Regions:** how many columns and rows, where the visual weight sits, which parts touch the section edges.
- **Proportions:** measure widths and heights in the screenshot in px. They become `fr` values and `aspect-[w/h]` values.
- **Text roles:** headline, sub-copy, quote, labels, buttons, captions, legal text.
- **Media:** every photo or illustration, its aspect, whether text or a card overlaps it.
- **Numbers:** prices, ratings, percentages, counts, progress. Each becomes a **count-up**.
- **Interactive parts:** arrows, tabs, filters, accordions, hover states, sliders, "1 / 8" counters, search boxes.
- **Decorative marks:** the two overlapping circles, hatched bars, dot grids, tooltips, line charts.
- **Dark or light:** dark panels need their own colour tokens and a different glow.

### 3.2 Always omit reference chrome

These come from the user's image viewer or the template, not the design. **Never** build them:

- the close "X" in the top-left corner
- the "+" and "-" zoom buttons in the bottom-right
- section tags like `// ABOUT US`, `// TESTIMONIAL`, `// OUR PRODUCTS` and index markers like `[ 02 ]`

Keep the two-circle mark when it appears; draw it as SVG (section 10, R7).

### 3.3 Re-theme the content for tours and travel

The screenshots are often wellness or skincare designs. **Keep the layout, replace the subject** with tours and travel (Sundarban river cruises, mangrove treks, wildlife, houseboats, Cox's Bazar, international packages, visa support, local guides, booking). Translate every section's copy to Bangla too.

---

## 4. Colour rules

Use only theme tokens (`bg-primary`, `text-ink`, ...). The `@theme` tokens in this project:

| Token | Value | Use |
|---|---|---|
| `primary` | `#1677ff` | **Default accent** for new sections: active states, sweeps, charts, icon fills, focus rings |
| `primary-dark` | `#0b5ed7` | hover on solid blue |
| `sky` | `#5aa4ff` | gradient start, soft accents |
| `accent` | `#f59e0b` | **stars only** (`fill-accent`) |
| `lime` | `#c6f432` | only when the user asks for lime, or for the first intro section's card |
| `danger` | `#ef4444` | discount badges (`bg-danger/10 text-danger`) |
| `cream` | `#fff1e0` | soft warm background (`bg-cream/50`) |
| `ink` | `#0b0b0b` | main text, dark buttons, dark footers |
| `body` | `#4b5563` | paragraph text |
| `muted` | `#6b7280` | secondary text, small icons |
| `line` | `#e5e7eb` | dividers, image placeholders |
| `surface` | `#ffffff` | backgrounds, white cards |
| `on-dark`, `on-primary` | `#ffffff` | text on dark or blue |
| `scrim` | `#000000` | image gradients (`from-scrim/60`) |
| `forest`, `sage` | `#2a3d33`, `#dfe6c3` | **added for the reviews section** (dark green panel, pale green card). Use only when the user asks for green |

Radii: `rounded-card` (1.5rem) for cards and images, `rounded-banner` (1rem) for buttons, pills and chips, `rounded-pill` for circles, `rounded-lg` for chips. Shadows: `shadow-card`, `shadow-soft`.

**Mapping the reference palette:**

1. The user's instruction beats everything ("use blue", "use green", "use lime").
2. With no instruction: the reference's green or lime accent becomes `primary` blue. Dark green becomes `ink`. Off-white or beige becomes `bg-surface` or `bg-cream/50`.
3. If the user says "green": add `--color-forest` and `--color-sage` to `@theme` (give the two lines to paste) and use them.
4. Never leave a hard-coded colour in the component. If a new token is needed, add it to `@theme` and tell the user.
5. Contrast: text on blue is large or medium weight only. If small text sits on `bg-primary`, mention `bg-primary-dark` as the AA-safe alternative.

---

## 5. Layout rules

### 5.1 Section shell (full screen from `lg`)

Sections are exactly one screen tall on desktop, and the section **never changes the hero**.

```jsx
<section
  ref={rootRef}
  id="slug"
  aria-labelledby="slug-heading"
  className="relative flex min-h-svh items-center overflow-hidden bg-surface py-16 md:py-20 lg:h-svh lg:min-h-[44rem] lg:py-[clamp(1.25rem,4.5svh,3.5rem)]"
>
  <div className="container-wide lg:h-full">
    {/* grid */}
  </div>
</section>
```

Pick one of two height modes:

- **Fixed (`lg:h-svh lg:min-h-[42rem]-[44rem]`)**: when everything is images, cards and short text (intro, journey, packages, top packages). Inner grids use `lg:h-full` and `minmax(0,1fr)` rows so media stretches to fill the screen.
- **Grows with content (`min-h-svh`, no fixed height)**: when text length is variable (FAQ answers, footer). Use `lg:min-h-[calc(100svh-var(--pad)*2)]` on the inner grid.

Never clip content. Below `lg` the section is `min-h-svh` and stacks naturally.

Dark panel variant (reviews): the section is `bg-surface p-3 lg:p-[clamp(0.75rem,2.2svh,1.5rem)]` and an inner `rounded-card bg-forest` panel fills it.

### 5.2 Grid from the screenshot

- Measure each column's width in the screenshot and use those numbers as `fr`: `lg:grid-cols-[400fr_333fr_491fr]`, `lg:grid-cols-[961fr_707fr]`, `lg:grid-cols-[38fr_62fr]`.
- Rows: `lg:grid-rows-[auto_minmax(0,1fr)]` so the lower row stretches. Use `min-h-0` on children that must shrink.
- Gaps: `gap-x-[clamp(2rem,4vw,4.5rem)]`, row gaps in `svh`: `lg:gap-y-[clamp(1.25rem,4svh,3rem)]`.
- Media: `aspect-[w/h]` on mobile, `lg:aspect-auto lg:h-full lg:min-h-0` on desktop so it fills its grid area.
- Container: `container-wide` (max 1720px) for full-bleed designs, `container-main` (1300px) for narrow ones.

### 5.3 Type scale (always `clamp()` with both `vw` and `svh`)

| Role | Classes |
|---|---|
| Section headline | `text-[clamp(2.25rem,min(1rem_+_3.3vw,0.5rem_+_6.5svh),5rem)] font-light` |
| Big quote | `text-[clamp(1.875rem,0.9rem_+_1.9vw,3rem)]` |
| Item title | `text-[clamp(1.5rem,min(0.7rem_+_1.9vw,0.4rem_+_4.2svh),3.25rem)] font-light` |
| Body | `text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)]` |
| Label | `text-[clamp(0.75rem,0.55rem_+_0.3vw,0.9375rem)] font-medium uppercase` |
| Big number | `text-[clamp(2rem,min(0.8rem_+_2.4vw,0.5rem_+_5svh),4rem)] font-light tabular-nums` |

Inside `clamp()` and `min()` arbitrary values, **write `+` with underscores**: `0.9rem_+_1.9vw`.

Headlines: `leading-[1.05] tracking-[-0.035em]`. Bangla: `leading-[1.35]` to `1.5`, no negative tracking (`isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.035em]"`).

### 5.4 Responsive behaviour

- Mobile: single column, DOM order = reading order (headline, media, details, card, controls).
- `md`: two columns where it helps (portrait + card).
- `lg`: the screenshot's real layout.
- Desktop-only effects (pointer, tilt, parallax movement) are restricted to `(hover: hover) and (pointer: fine)`.
- Test mentally at 375, 768, 1024, 1440 and 1920 px wide, and at a short laptop height (1366x680).

---

## 6. Content and data rules

- **No invented real people or reviews on a live site.** Placeholder reviews, names, prices, ratings, hours, addresses, social URLs and chart numbers are allowed only as obvious placeholders. **Always end the reply with the list of placeholders the user must replace.**
- Never claim "thousands of guests", awards or certifications unless the user gave them.
- Customer-facing promises (refunds, rescheduling, visa help) are placeholders too. Say so.
- Phone number from the user's navbar: `+880 1711 533 865`.
- Links: "Book now" and similar go to `/${lang}/contact` unless told otherwise. Internal links must be language-aware. Footer-style links are written in JSON without the language (`/contact`, `#faq`) and localised in code.
- Numbers use `Intl.NumberFormat(locale)` with `locale = lang === "bn" ? "bn-BD" : "en-US"`. Bangla digits come for free.
- Plurals and counts in strings use placeholders: `"Only {count} seats left this month"`, `"{percent}% OFF"`, `"© {year} ..."`. Split or `replace` in code.
- Images: `next/image` with `fill`, `sizes`, `object-cover`. Alt text lives in JSON. Paths: `/images/home/<slug>/<id>.jpg`. Tell the user the file names and recommended pixel sizes.
- JSON key per section: camelCase at the top level (`intro`, `journey`, `packages`, `reviews`, `topPackages`, `faq`, `footer`). Items carry an `id` that doubles as the image file name.

---

## 7. Motion system

### 7.1 Principles

1. **One orchestrated intro per section** that plays **once** when the section scrolls into view. On desktop all blocks run in one master timeline with overlapping offsets. On phones and tablets each block gets its own trigger so nothing animates off-screen.
2. **Initial hidden state is created in `useLayoutEffect`** (never CSS). The server-rendered HTML is the final state, so no-JS and reduced-motion users see a complete page. Use the `useIsoLayoutEffect` guard.
3. **`reduced()` returns immediately**: no tweens, no loops, final state visible. Interaction CSS transitions are covered by the global reduced-motion rule.
4. **Timing comes from tokens**: `const m = getMotion()` then use `m.exit` (0.18), `m.enter` (0.38), `m.slide` (0.48), `m.reveal` (0.8), `m.stagger` (0.055). Multiply them (for example `m.reveal * 1.4`) rather than inventing seconds. Eases: `EASE.out` (`power3.out`), `EASE.in`, `EASE.inOut`, plus `power4.out` for big wipes and `back.out(1.6..2.4)` for pops.
5. **Never tween an element that has its own hover/transform logic.** Animate a wrapper element instead (the Book now button is a `<Link>`; the reveal goes on `<div data-book>`).
6. **`clearProps`** on fade/slide reveals (`"opacity,visibility,transform"`) and on `clipPath` after wipes, so later CSS and pointer effects start clean.
7. **Cleanup is mandatory**: `mm.revert()`, and restore every counter's `textContent` to its server value.
8. **Loops never start before the reveal ends.** Create them with `paused: true` inside the builder, then `tl.add(() => loop.play())` as the timeline's last step.
9. **Live effects are quiet.** Small distances (±5% parallax, ±8 to 10px float, ±8 to 10 degrees tilt), slow durations (3 to 12 s), sine easing.
10. **Hooks via `data-` attributes**, not class names or refs: `data-word`, `data-card`, `data-bar`, `data-count`, `data-parallax`, `data-block`.

### 7.2 Overall intro timeline (desktop master)

```
t=0.00  headline words rise (+ circles draw)
t=0.10  hero/primary image wipes open (zoom 1.4 to 1)
t=0.35  secondary image wipes open (opposite direction)
t=0.55  detail text / buttons rise
t=0.75  data card rises, then numbers count, bars/line draw
t=1.00  small controls, counters, legal text, icons pop
```

Rules for the order: **focal element first, supporting last, controls last.** Offsets overlap; the whole intro lands in about 2.5 s. Alternate wipe directions between neighbouring images (bottom to top, top to bottom, left to right, right to left).

### 7.3 Scheduling skeleton

```js
const scrollTl = (trigger, start) =>
  gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

const mm = gsap.matchMedia();

mm.add("(min-width: 1024px)", () => {
  scrollTl(root, "top 70%")
    .add(title(), 0).add(media(), 0.15).add(details(), 0.55).add(card(), 0.8);
  ambient(true);
});

mm.add("(max-width: 1023.98px)", () => {
  scrollTl(one("[data-title]"), "top 85%").add(title());
  scrollTl(one("[data-media]"), "top 85%").add(media());
  scrollTl(one("[data-details]"), "top 88%").add(details());
  scrollTl(one("[data-card]"), "top 90%").add(card());
  ambient(false);
});

mm.add("(min-width: 1024px) and (hover: hover) and (pointer: fine)", pointerFx);
```

Mobile triggers sit on the **element that enters the viewport**, with `top 85%` to `top 95%`.

---

## 8. Decision tables

### 8.1 Screenshot element to intro animation to live effect

| Element in the screenshot | Intro (plays once) | Live (keeps running) |
|---|---|---|
| Large headline | R1 word rise | L1 dim-to-solid scrub |
| Two overlapping circles | R7 stroke draw | L6 slow drift in and out |
| Portrait or scenery photo | R2 clip wipe + zoom out | L2 scroll parallax, L3 pointer parallax |
| White/colour data card on a photo | R3 card rise | L5 float, L4 tilt |
| Number, price, percent, rating | R6 count-up | none |
| Star + rating | R11 star spin-pop + count | none |
| Progress or segmented bars | R8 bar fill | L8 sheen sweep or L10 stripe drift |
| Line chart | R7 path draw, tooltip pop | none |
| Pills, tags, chips | R5 pop stagger (`back.out`) | hover lift + colour |
| List rows / accordion rows | R4 stagger slide + R9 divider draw + R12 icon spin-pop | hover nudge |
| Buttons | R4 fade up on wrapper | L11 magnet (desktop), text/arrow swap on hover |
| Counter "1 / 8" and arrows | R4 + R5 | number roll on change |
| Caption or label over image | R4 fade up, delayed 0.8 s | none |
| Quote text block | R1 word rise (smaller stagger) | none |
| Social pills, footer links | R5 pop, R4 stagger | text roll on hover, magnet |
| Divider line | R9 scaleX draw | none |
| Dark panel container | R3 rise first | L7 drifting blurred glows |
| Background of the section | none | L7 blobs only on dark or bold panels |

### 8.2 Section type to opening style

| Section type | Opening |
|---|---|
| Image + text + stats ("about", "why us") | headline words, tall image wipes from bottom, second image from top, details rise, card rises and counts |
| Product / package carousel | stage cards rise with stagger from the centre card outward, featured details last. Changes use **Flip** (section 9.3) |
| Testimonials | the dark panel rises first, then headline and arrows, then portrait wipe + card wipe, then quote words. Autoplay + wipe crossfade between slides |
| Accordion list (hover or click) | rows slide up with stagger, dividers draw, number or icon pops, open row's content rises |
| Accordion with media | media stage wipes first, data card rises, rows follow |
| Stats / KPI band | counters and bars take the whole show (R6, R8), cards stagger |
| Pricing / plans | cards rise with `back.out`, price counts up, featured plan floats (L5) |
| Steps / timeline | line draws (R7), nodes pop in order, text fades after each node |
| Gallery / grid | tiles wipe with alternating directions, inner zoom 1.3 to 1, hover zoom on `<Image>` |
| Logo / partner strip | pop in once, then a slow marquee (`gsap.to(track,{xPercent:-50,duration:30,ease:"none",repeat:-1})` with the content duplicated) |
| CTA banner | headline words, button rise, two blurred glows (L7), magnet button |
| Contact / form | fields stagger up, labels fade, button last. Focus rings blue |
| Footer | blocks cascade (headline, info rows, links, pills, divider, legal), L7 glows, magnet pills |

If a new type is not listed, combine the closest rows. Keep the same grammar: **words, wipes, rises, counts, draws, pops**.

### 8.3 Choosing live effects

Per section: **3 to 5 live effects**, always including L1 (if there is a headline) and at least one image or card effect. Never put loops on text blocks. Never run more than one loop on the same element. Desktop-pointer effects only when there is a card or an image to move.

---

## 9. Component skeleton

### 9.1 Base (copy, then fill in)

```jsx
"use client";

import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Words({ text, attr = "data-word" }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          {...{ [attr]: "" }}
          className="inline-block origin-bottom-left will-change-transform"
        >
          {word}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

function countTween(el, locale, duration = 1.2) {
  const decimals = Number(el.dataset.decimals || 0);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const state = { v: 0 };
  el.textContent = prefix + format.format(0) + suffix;
  return gsap.to(state, {
    v: Number(el.dataset.count),
    duration,
    ease: "power2.out",
    onUpdate: () => {
      el.textContent = prefix + format.format(state.v) + suffix;
    },
  });
}

function ArrowIcon({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24"
      className={cx("h-5 w-5 fill-none stroke-current", className)}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Star({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" />
    </svg>
  );
}

export default function ExampleSection({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    registerGsapPlugins();

    const m = getMotion();
    const $ = (selector) => gsap.utils.toArray(selector, root);
    const one = (selector) => root.querySelector(selector);

    const counters = $("[data-count]");
    const finals = counters.map((el) => el.textContent);

    /* ---- intro blocks: each returns a timeline ---- */
    const title = () => { /* R1 */ };
    const media = () => { /* R2 */ };
    const details = () => { /* R4 */ };
    const card = () => { /* R3, R6, R8, loops */ };

    /* ---- live effects ---- */
    const ambient = (desktop) => { /* L1, L2, L7 */ };
    const pointerFx = () => { /* L3, L4, L11. Return a cleanup function */ };

    /* ---- scheduling (section 7.3) ---- */
    // scrollTl, mm.add(...)

    return () => {
      mm.revert();
      counters.forEach((el, i) => { el.textContent = finals[i]; });
    };
  }, [locale]);

  return (
    <section ref={rootRef} id="example" aria-labelledby="example-heading" className="...">
      ...
    </section>
  );
}
```

### 9.2 Accessible split headlines

Always render the real text for screen readers and the split words for sight:

```jsx
<h2 id="example-heading" className={cx("text-[clamp(...)] font-light text-ink",
    isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.035em]")}>
  <span className="sr-only">{content.title}</span>
  <span aria-hidden="true"><Words text={content.title} /></span>
</h2>
```

### 9.3 Interactive patterns (use when the screenshot shows them)

**A. Click accordion (FAQ).** One item open at a time, clicking the open one closes it. Panels animate with the grid-rows trick; opening is slower and softer than closing:

```js
const PANEL_OPEN = "grid-rows-[1fr] opacity-100 [transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out),opacity_var(--motion-enter)_var(--ease-smooth-out)_80ms]";
const PANEL_CLOSED = "grid-rows-[0fr] opacity-0 [transition:grid-template-rows_var(--motion-enter)_var(--ease-smooth-in),opacity_var(--motion-exit)_var(--ease-smooth-in)]";
```
```jsx
<div id={panelId} role="region" aria-labelledby={btnId} inert={!on}
     className={cx("grid", on ? PANEL_OPEN : PANEL_CLOSED)}>
  <div className="min-h-0 overflow-hidden">...</div>
</div>
```
Button: `aria-expanded`, `aria-controls`, Up/Down/Home/End keys move focus. Icon: a circle with two bars; the vertical bar rotates 90 degrees to 0, the circle rotates 180 degrees and fills `bg-primary`. A 2px `bg-primary` line scales in at the top of the open row. On open, split answer words rise (`yPercent 115 to 0`, stagger 0.012, delayed by `m.exit * 0.6`).

**B. Hover accordion (top packages).** Rows share the height with `grid-template-rows` driven by a CSS variable: `style={{"--rows": items.map((_, i) => i === index ? "3.1fr" : "1fr").join(" ")}}` and `lg:[grid-template-rows:var(--rows)] lg:[transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out)]`. Open on `pointerenter` only for `pointerType === "mouse"` after a **70 to 110 ms delay**; also open on click, on focus and on touch tap. Linked media (left photo and data card) changes with the open row.

**C. Hover that resizes the list needs a lock.** Otherwise the content moves under a still pointer and rows chain open:
```js
const HOVER_DELAY = 110, HOVER_LOCK = 520;
// onPointerMove(i): if i is open or pending, return; start a timer;
// when it fires, ignore if Date.now() < lockRef.current; else setOpen(i); lockRef.current = Date.now() + HOVER_LOCK;
// onClick(i): if hover just opened i, keep it open (clear the flag); otherwise toggle.
```

**D. Flip carousel (cards move between slots).**
1. Render **one flat keyed list** of all items, each with `data-card-item` and a `data-slot` (`c`, `l1`, `l2`, `r1`, `r2`, or `park`). Parked cards sit behind the open one (`opacity-0 pointer-events-none`).
2. Slots come from the active index: `slots[id]` map computed with `useMemo`; wrap around with `%`.
3. Before changing state: `Flip.killFlipsOf(cards, true); flipRef.current = Flip.getState(cards, { props: "opacity" })`.
4. In `useIsoLayoutEffect([activeId, category, query])`: `Flip.from(state, { duration: m.reveal*1.1, ease: "power3.inOut", scale: false })`.
5. After Flip, re-run the detail reveals (info items rise, counter number rolls from `yPercent:100`, extras rise, featured image zooms 1.18 to 1).
6. Register: `import { Flip } from "gsap/Flip"; gsap.registerPlugin(Flip)` (once, in an `ensureFlip()` helper).
7. Filters use a sliding blue indicator (an absolutely positioned pill animated with `x` and `width` to the pressed button).

**E. Layered crossfade carousel (testimonials, linked photos).**
- Stack every item's photo as `data-layer={i}`: current `z-20`, previous `z-10`, others `invisible`.
- Navigation = two phases. *Exit:* current text words lift (`yPercent:-115`) and the author fades, then `setIndex`. *Enter* (`useIsoLayoutEffect([index])`): the new layer wipes in from the direction of travel (`inset(0 0 0 100%)` for next, `inset(0 100% 0 0)` for previous) with inner zoom 1.35 to 1, quote words rise, counter rolls, author fades in.
- A `busyRef` ignores clicks during transitions.
- Add keyboard arrows and touch swipe (`pointerType !== "mouse"`, threshold 60px).
- Photo changes in accordions use a vertical wipe (`inset(100% 0 0 0)` for forward, `inset(0 0 100% 0)` for backward).

**F. Autoplay (only if the section shows a counter or arrows and the content is meant to be read).** A thin progress bar (`scaleX 0 to 1`, linear, 7 s) drives the next slide via `onComplete`. It **pauses** on hover, focus-in, when off-screen (IntersectionObserver, threshold 0.4) and when the tab is hidden. Provide a play/pause button; autoplay starts **off** when `reduced()`.

**G. Search and filters** filter in memory (`useMemo`), animate via Flip (D), show an empty state with a "clear filters" button.

---

## 10. Animation recipes (copy-ready)

Intro recipes (R) run inside builder timelines. `tl` is a `gsap.timeline({ defaults: { ease: EASE.out } })`.

**R1 Words rise** (headlines; use `m.stagger * 1.2`, quotes `0.012` to `0.018`)
```js
tl.fromTo($("[data-word]"), { yPercent: 125, rotate: 4 },
  { yPercent: 0, rotate: 0, duration: m.reveal, stagger: m.stagger * 1.2 }, 0);
```

**R2 Image wipe + zoom** (alternate the inset side per image; use `power4.out`)
```js
tl.fromTo(one("[data-portrait]"), { clipPath: "inset(100% 0% 0% 0%)" },
  { clipPath: "inset(0% 0% 0% 0%)", duration: m.reveal * 1.4, ease: "power4.out", clearProps: "clipPath" }, 0)
  .fromTo(one("[data-portrait] img"), { scale: 1.4 },
  { scale: 1, duration: m.reveal * 2.2, ease: "power3.out" }, 0);
```
Rounded frames that wipe from the container use `inset(... round 24px)`. Images sit inside `<div data-parallax className="absolute -inset-[10%]">` when they also get parallax.

**R3 Card rise**
```js
tl.fromTo(cardEl, { autoAlpha: 0, y: 56, scale: 0.94 },
  { autoAlpha: 1, y: 0, scale: 1, duration: m.reveal }, 0);
```
Floating cards over photos rise later (0.55 to 0.85 s) and use `y: 70, scale: 0.95`. A dark panel rises first with `y: 70, scale: 0.965, duration: m.reveal * 1.2, ease: "power4.out"`.

**R4 Fade-up stagger** (text, rows, buttons, links)
```js
tl.fromTo($("[data-item]"), { autoAlpha: 0, y: 28 },
  { autoAlpha: 1, y: 0, duration: m.slide, stagger: 0.08,
    clearProps: "opacity,visibility,transform" }, 0.3);
```

**R5 Pop** (pills, chips, buttons, icons)
```js
tl.fromTo($("[data-pill]"), { autoAlpha: 0, y: 32, scale: 0.9 },
  { autoAlpha: 1, y: 0, scale: 1, duration: m.slide, ease: "back.out(1.6)", stagger: 0.07 });
```

**R6 Count-up** (every number). Markup: `<span data-count={value} data-decimals="1" data-prefix="৳" data-suffix="%">{formatted}</span>`
```js
$("[data-card] [data-count]").forEach((el, i) => tl.add(countTween(el, locale, 1.2), 0.3 + i * 0.1));
```
Rating: `data-decimals="1"`. Server-rendered text is the final value; the tween starts at 0.

**R7 Line and ring draw** (SVG with `pathLength="1" strokeDasharray="1"`)
```js
tl.fromTo($("[data-ring]"), { strokeDashoffset: 1 },
  { strokeDashoffset: 0, duration: 1, ease: "power2.inOut", stagger: 0.2 }, 0.3);
```
Two-circle mark: `<svg viewBox="0 0 48 30"><circle data-ring cx="15" cy="15" r="13.5" .../><circle data-ring cx="33" .../></svg>`, `text-muted`, `strokeWidth="1.5"`. Line charts: build a smooth path from values (Catmull-Rom to cubic Bezier), draw it with the same recipe, then pop the dot (`scale 0 to 1, back.out(3)`) and the tooltip (`y:10, scale:.8` to rest, `back.out(2)`).

**R8 Bar fill** (never `scaleX` on rounded bars; it squashes the corners)
```js
tl.fromTo(bars, { clipPath: "inset(0% 100% 0% 0% round 999px)" },
  { clipPath: "inset(0% 0% 0% 0% round 999px)", duration: m.reveal * 1.2, ease: "power3.inOut", stagger: 0.16 }, 0.55);
```
Vertical meters (bars growing up): `fromTo(barsOn, { scaleY: 0 }, { scaleY: 1, duration: m.slide, stagger: 0.06, transformOrigin: "50% 100%" })`; unfilled ones fade and scale in after them.

**R9 Divider draw**
```js
tl.fromTo($("[data-divider]"), { scaleX: 0 },
  { scaleX: 1, duration: m.reveal * 1.3, ease: "power3.inOut", stagger: 0.1 }, 0.1);
```
Dividers are `absolute inset-x-0 top-0 h-px origin-left bg-line`.

**R10 Progress wipe** (slots bars, 40 percent fill): `clipPath inset(0 100% 0 0 round 999px)` to full, `power3.inOut`, `m.reveal * 1.6`.

**R11 Star pop** `fromTo(star, { scale: 0, rotate: -140 }, { scale: 1, rotate: 0, duration: m.slide * 1.4, ease: "back.out(2)" })` plus the rating count-up at the same time. Stars are `fill-accent`.

**R12 Icon spin-pop** `fromTo(icons, { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: m.slide, ease: "back.out(2.2)", stagger: 0.1, clearProps: "transform" })`.

Live recipes (L):

**L1 Dim-to-solid headline** (scrubbed, on every headline)
```js
gsap.fromTo($("[data-word]"), { opacity: 0.18 }, { opacity: 1, ease: "none", duration: 0.3, stagger: 0.1,
  scrollTrigger: { trigger: one("[data-title]"), start: "top 85%", end: "top 35%", scrub: true } });
```
Footer: `start: "top 95%", end: "top 55%"`.

**L2 Scroll parallax** (inner wrapper, desktop and mobile)
```js
$("[data-parallax]").forEach((el) => gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: "none",
  scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
```

**L3 Pointer parallax** (inside `pointerFx`; depth 12 to 16 px for the lead image, -10 to -16 px for the second, opposite direction creates depth)
```js
const x = gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" });
const y = gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" });
// root pointermove: nx = (clientX-left)/width-0.5; x(nx*depth*2); y(ny*depth*2). pointerleave resets to 0.
```
Inner wrapper inset `-inset-[10%]` leaves headroom so edges never show.

**L4 Card tilt** `gsap.set(card, { transformPerspective: 900 })`, then `quickTo(card, "rotationX"|"rotationY", { duration: 0.6, ease: "power3.out" })` with `(px*8..10)` degrees; reset on `pointerleave`.

**L5 Float**
```js
const float = gsap.to(cardEl, { y: -10, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
tl.add(() => float.play());
```

**L6 Ring drift** left ring `x: +4`, right ring `x: -4`, `2.6s`, `sine.inOut`, yoyo, repeat -1, started after the draw.

**L7 Blob drift** (dark panels, footer, CTA banners; never on plain white sections):
```jsx
<div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
  <div data-blob className="absolute -left-[10%] -top-[30%] h-[70%] w-[45%] rounded-full bg-primary/20 blur-3xl" />
  <div data-blob className="absolute -bottom-[35%] -right-[8%] h-[70%] w-[42%] rounded-full bg-primary/15 blur-3xl" />
</div>
```
```js
$("[data-blob]").forEach((el, i) => gsap.to(el, { x: i ? -50 : 60, y: i ? -36 : 30, scale: 1.15,
  duration: 9 + i * 3, ease: "sine.inOut", yoyo: true, repeat: -1 }));
```
On the green reviews panel use `bg-sage/10` and `bg-sage/[0.07]`.

**L8 Sheen sweep** on filled progress bars: an absolutely positioned `w-1/2 bg-linear-to-r from-transparent via-on-dark/45 to-transparent` moves `xPercent -120 to 320`, `2.2s`, `power1.inOut`, repeat -1, `repeatDelay: 1.4`.

**L9 Slow image drift** (hero-like photos, 9 s): inner element `scale 1 to 1.07`, `sine.inOut`, yoyo, repeat -1.

**L10 Stripe drift** (CSS, for hatched bars): see CSS block `.bg-hatch` and `.bg-hatch-soft`.

**L11 Magnet** (buttons and pills; wrap the link in `<div data-magnet>`, never move the revealed element itself):
```js
x((e.clientX - (r.left + r.width/2)) * 0.28); y((e.clientY - (r.top + r.height/2)) * 0.4); // leave: 0
```

**L12 Roll text on hover** (links, pills, legal): CSS `.footer-roll` (below). Markup: `<Roll>{label}</Roll>` inside an element with class `footer-link`.

---

## 11. Reusable CSS (put in `globals.css`, inside `@layer components`, unless the project already has it)

If the user's `globals.css` already contains these, **do not duplicate them**; reuse their classes. Add only what is missing and say where to paste it.

### 11.1 Tokens (inside `@theme`) when green is requested
```css
--color-forest: #2a3d33;
--color-sage: #dfe6c3;
```

### 11.2 Book now button (ink, sweep, arrow and text slide left to right in sync)
```css
.intro-book-button {
  position: relative; isolation: isolate; overflow: hidden;
  display: inline-flex; align-items: center; gap: 2rem;
  padding: 0.5rem 0.5rem 0.5rem 1.25rem;
  border-radius: var(--radius-banner);
  background: var(--color-ink); color: var(--color-on-dark);
  font-size: 15px; font-weight: 600; line-height: 1.4;
  transition: color var(--motion-exit) var(--ease-smooth-in);
}
.intro-book-button::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: var(--color-lime);
  transform: scaleX(0); transform-origin: right center;
  transition: transform var(--motion-exit) var(--ease-smooth-in);
}
.intro-book-button:is(:hover, :focus-visible) {
  color: var(--color-ink);
  transition: color var(--motion-enter) var(--ease-smooth-out);
}
.intro-book-button:is(:hover, :focus-visible)::before {
  transform: scaleX(1); transform-origin: left center;
  transition: transform var(--motion-slide) var(--ease-smooth-out);
}
.intro-book-button:active { transform: scale(0.98); }

.intro-book-button__label { display: grid; overflow: hidden; }
.intro-book-button__text,
.intro-book-button__arrow {
  grid-area: 1 / 1; will-change: transform;
  transition: transform var(--motion-exit) var(--ease-smooth-in);
}
.intro-book-button__text--in { transform: translateX(-101%); }
.intro-book-button:is(:hover, :focus-visible) .intro-book-button__text--out { transform: translateX(101%); transition: transform var(--motion-slide) var(--ease-smooth-out); }
.intro-book-button:is(:hover, :focus-visible) .intro-book-button__text--in { transform: translateX(0); transition: transform var(--motion-slide) var(--ease-smooth-out); }

.intro-book-button__chip {
  --chip-w: 3.5rem;
  display: grid; place-items: center; overflow: hidden;
  width: var(--chip-w); height: 2.5rem; border-radius: 0.5rem;
  background: var(--color-surface); color: var(--color-ink);
  transition: background-color var(--motion-exit) var(--ease-smooth-in), color var(--motion-exit) var(--ease-smooth-in);
}
.intro-book-button__arrow--in { transform: translateX(calc(var(--chip-w) * -1)); }
.intro-book-button:is(:hover, :focus-visible) .intro-book-button__arrow--out { transform: translateX(var(--chip-w)); transition: transform var(--motion-slide) var(--ease-smooth-out); }
.intro-book-button:is(:hover, :focus-visible) .intro-book-button__arrow--in { transform: translateX(0); transition: transform var(--motion-slide) var(--ease-smooth-out); }
.intro-book-button:is(:hover, :focus-visible) .intro-book-button__chip {
  background: var(--color-ink); color: var(--color-lime);
  transition: background-color var(--motion-enter) var(--ease-smooth-out), color var(--motion-enter) var(--ease-smooth-out);
}

/* Blue sweep (the default for new sections): add class intro-book-button--blue */
.intro-book-button--blue::before { background: var(--color-primary); }
.intro-book-button--blue:is(:hover, :focus-visible) { color: var(--color-on-primary); }
.intro-book-button--blue:is(:hover, :focus-visible) .intro-book-button__chip { background: var(--color-ink); color: var(--color-on-dark); }

/* Light button for dark backgrounds (footer): add intro-book-button--light AFTER --blue in this file */
.intro-book-button--light { background: var(--color-surface); color: var(--color-ink); }
.intro-book-button--light .intro-book-button__chip { background: var(--color-ink); color: var(--color-on-dark); }
.intro-book-button--light:is(:hover, :focus-visible) { color: var(--color-on-primary); }
.intro-book-button--light:is(:hover, :focus-visible) .intro-book-button__chip { background: var(--color-surface); color: var(--color-primary); }
```
Markup (arrow distance equals the chip width; text and arrow have identical timing; the second copy of the text is `aria-hidden`):
```jsx
<Link href={href} className={cx("intro-book-button intro-book-button--blue", focusRing)}>
  <span className="intro-book-button__label">
    <span className="intro-book-button__text intro-book-button__text--out">{content.bookNow}</span>
    <span className="intro-book-button__text intro-book-button__text--in" aria-hidden="true">{content.bookNow}</span>
  </span>
  <span className="intro-book-button__chip" aria-hidden="true">
    <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--out" />
    <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--in" />
  </span>
</Link>
```
When a button sits inside a package card (full-width bar), write a `.package-cta` variant of the same idea (flex, `justify-between`, ink background, blue sweep, chip travelling one chip width).

### 11.3 Hatched stripes (animated)
```css
.bg-hatch {
  --hatch: color-mix(in srgb, var(--color-ink) 45%, transparent);
  background-image: linear-gradient(135deg, var(--hatch) 0 12.5%, transparent 12.5% 50%, var(--hatch) 50% 62.5%, transparent 62.5% 100%);
  background-size: 7px 7px;
  animation: hatch-drift 1.2s linear infinite;
}
@keyframes hatch-drift { to { background-position: 7px 0; } }
```
`.bg-hatch-soft` is the same idea with `--hatch` at 16 percent and a 5 percent ink tint under it, `animation-duration: 2.4s`, for unfilled bars.

### 11.4 Text roll on hover
```css
.footer-roll { display: inline-grid; overflow: hidden; padding-block: 0.12em; margin-block: -0.12em; }
.footer-roll > span { grid-area: 1 / 1; transition: transform var(--motion-enter) var(--ease-smooth-out); }
.footer-roll > span:last-child { transform: translateY(125%); }
.footer-link:is(:hover, :focus-visible) .footer-roll > span:first-child { transform: translateY(-125%); }
.footer-link:is(:hover, :focus-visible) .footer-roll > span:last-child { transform: translateY(0); }
```
```jsx
function Roll({ children }) {
  return (<span className="footer-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>);
}
```

### 11.5 Underline that draws on hover (Tailwind arbitrary classes)
`[background-image:linear-gradient(currentColor,currentColor)] [background-repeat:no-repeat] [background-position:0_100%] [background-size:0%_1px] transition-[background-size,color] duration-500 hover:[background-size:100%_1px] focus-visible:[background-size:100%_1px]`

---

## 12. Required output format (every time)

Reply in this order. Put **all code in the chat body**, never "see attached" or partial snippets. Give **full files**, not patches, whenever you change a component (the user does not want to hand-edit hundreds of lines). Use patches only for tiny edits to a file the user already has, and then say exactly where.

1. One short line stating the key design decisions (height mode, colour mapping, which interaction pattern). No preamble.
2. **CSS** to add (`@theme` tokens or `@layer components` blocks), with the exact place to paste. Say "nothing new" if nothing is needed.
3. **`lib/ui.js` additions**, only if any.
4. **`components/home/<Name>Section.jsx`**, the full component.
5. **`app/[lang]/page.jsx` wiring** (import + the guarded JSX line, with its position relative to the neighbouring sections).
6. **JSON for `en.json` and `bn.json`** under one new top-level key, full and ready to paste.
7. **Images:** file paths, count, recommended pixel size and which part of the image must stay clear (for overlay cards).
8. **What happens on screen:** short bullets: reveal on scroll, interaction, live motion, responsive behaviour.
9. **Placeholders to replace**, and any assumption you made.
10. Optional: one or two lines of notes (React 19 `inert`, GSAP version for Flip, Poppins weight 300).

Layout-level parts (footer, navbar) are wired in `app/[lang]/layout.jsx`, not `page.jsx`. Give the full updated layout file in that case.

When the user asks for a **change**, return the **full updated file** unless the change is a few lines. Keep unrelated behaviour identical.

Keep prose tight and factual. Do not describe the code line by line.

---

## 13. Self-check before sending

Layout and style
- [ ] `lg:h-svh` or `min-h-svh` mode chosen on purpose; content never clips; the hero is untouched
- [ ] No reference chrome (X, +/-, `// LABEL`, `[ 0N ]`)
- [ ] Only theme tokens; blue is the accent unless told otherwise; stars are `fill-accent`
- [ ] Headline uses `clamp` with `vw` and `svh`; Bangla leading is larger; `+` inside arbitrary clamp values uses underscores
- [ ] Mobile order is the reading order; every `aspect-*` has an `lg:aspect-auto` counterpart where media must fill

Motion
- [ ] Initial states are set in `useIsoLayoutEffect`; SSR HTML is the final state
- [ ] `reduced()` returns early; `mm.revert()` and counter restore in cleanup
- [ ] Desktop master timeline overlaps blocks; mobile uses per-block triggers
- [ ] Focal element animates first; neighbouring images wipe from different directions
- [ ] Every number counts up; bars use `clip-path`, not `scaleX`
- [ ] Buttons are animated through a wrapper; hover effects are not tweened by the intro
- [ ] Loops are created paused and started at the end of the intro timeline
- [ ] 3 to 5 live effects, none on text blocks, no two loops on one element
- [ ] Pointer effects only inside the `(hover: hover) and (pointer: fine)` matchMedia; touch uses tap

Quality
- [ ] Headline has an `sr-only` copy; collapsed panels use `inert`; all icon-only buttons have `aria-label`; focus rings visible (`focusRing` or `focus-visible:ring-primary`)
- [ ] Links are language-aware; numbers use `Intl.NumberFormat(locale)`; JSON has en and bn with identical keys
- [ ] `new Date()` is not called during server render (set the year in an effect with a fallback)
- [ ] Placeholders are listed for the user; no invented real reviews, awards or guest counts presented as fact
- [ ] File paths for images match `item.id`

---

## 14. Known pitfalls (learned the hard way)

- Tweening the `<Link>` of a button that also has hover transforms: the hover tween can kill the reveal and leave it invisible. Animate the wrapper.
- `overflow-hidden` word wrappers clip descenders and Bangla matras: always `py-[0.12em] -my-[0.12em]`.
- `scaleX` on pill bars squashes rounded ends: use `clip-path ... round 999px`.
- Arrow slide with a short travel (a percentage of the arrow's own width) leaves half the arrow visible: travel exactly the chip width (`--chip-w`).
- Hover accordions that resize themselves cause chained opens: delay plus lock (section 9.3 C), mouse only.
- Parallax needs headroom: `absolute -inset-[10%]` wrapper, and the intro zoom goes on the inner `<img>`, not the wrapper.
- Flip needs a **flat, keyed list**; do not re-parent cards between slot containers.
- Filters and search should re-flow cards through Flip as well, not just re-render.
- `inert` requires React 19 (Next 15+).
- `gsap/Flip` requires GSAP 3.9 or newer.
- Poppins `font-light` (300) is only real if weight 300 is loaded.
- Never read `Date.now()` or `new Date()` at module or server-render time in this project (cache components).
- Do not use `localStorage` for UI state; use React state.
- If hover opens something, clicking the same thing right after must not close it.
- Do not add a hover-only path for essential information; touch users need tap.

---

## 15. How to respond to the user's usual request

The user will send a screenshot and write something like: *"now this section, same style, give me the component code."*

Your reply is then: decisions line, CSS, component, wiring, JSON (en + bn), images, on-screen behaviour, placeholders. No questions, unless the screenshot cannot be read or a required file is missing and unguessable. Match the quality bar of the existing sections: it should feel like the same designer built it.

# UI Instructions: GoFly Travel (Navbar, Hero, Packages Intro)

Style-only guide for an AI agent. It defines look, structure, responsiveness and motion. It does NOT define page content/data logic. Follow it exactly when building or extending the UI.

## Read order
1. `01-theme.md`: color tokens, fonts, radius, shadow, z-index (single source of truth)
2. `02-navbar-hero.md`: navbar, mobile drawer, hero slider, booking card
3. `03-packages-section.md`: promo banners, feature card, section heading, floating extras
4. `04-responsive.md`: breakpoints and desktop-vs-mobile rules per component
5. `05-animations.md`: Tailwind vs GSAP motion specs

## Stack (fixed)
- Next.js App Router + Tailwind CSS (mobile-first). `"use client"` only on interactive components.
- GSAP (+ `ScrollTrigger`) for complex motion; Tailwind `transition-*` for simple hover/focus.
- Icons: `react-icons` ONLY (no emoji, no inline icon SVG except the hand-drawn ellipse/ring).
- Fonts via `next/font/google`: Poppins, Playfair Display (italic), Anton.

## Global rules
1. NEVER hardcode colors, fonts, radii, shadows. Use tokens/classes from `01-theme.md` (`bg-primary`, `text-ink`, `font-script`, `rounded-card`).
2. Mobile-first: write base classes for mobile, add `md:`/`lg:`/`xl:` upwards.
3. Two containers only: `.container-wide` (navbar) and `.container-main` (all content, `max-w-[1300px]`). Both `mx-auto px-4 md:px-6`.
4. Every interactive element: visible `hover:` and `focus-visible:ring-2 ring-primary`, `cursor-pointer`, min touch target 40px.
5. Images: `next/image`, `fill` + `object-cover`, `priority` for hero slide 1, always `alt`.
6. Respect `prefers-reduced-motion`: skip GSAP timelines, show final state.
7. One component per file under `components/` (see structure). No giant files.
8. Text on photos needs the dark overlay from `02`. Never place white text on a bare image.

## Suggested structure
```
components/layout/{Navbar,MobileDrawer,BackToTop,CursorFollower}.tsx
components/home/{Hero,BookingCard,PromoBanner,FeatureCard,SectionHeading}.tsx
lib/gsap.ts          // registers plugins once
styles/globals.css   // tokens from 01-theme.md
```

## Don'ts
- No random colors/gradients outside tokens. No box-shadows heavier than `shadow-card`.
- No layout shift on scroll (navbar becoming fixed must not move content).
- No animating `width/height/top/left`; animate `transform` and `opacity` only (exception: drawer accordion height).

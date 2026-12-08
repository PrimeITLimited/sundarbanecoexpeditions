# 05 Animations: one motion language

## The canonical feel = navbar desktop dropdown
Open: panel grows (`scaleY .12 -> 1`, `y -4 -> 0`, fade in) with items fading down one by one. Close: faster, fades and collapses. Soft ease-out in, ease-in out, no abrupt changes. EVERYTHING in the site (hover, focus, menus, drawers, reveals, tabs, popovers) must feel like this: same easing family, same tiers, no random delays.

## Rules
1. Timing comes only from the motion tokens in `01-theme.md` (`exit 180ms`, `enter 380ms`, `slide 480ms`, `reveal 800ms`, `stagger 55ms`, `distance 8px`). Never write raw numbers like `duration-200`, `0.3`, `delay-100`, `ease-in-out` in components.
2. Asymmetric: entering is slower (`enter`), leaving is faster (`exit`). Never the reverse.
3. Easing: enter = `power3.out`/`--ease-smooth-out`; exit = `power2.in`/`--ease-smooth-in`; moving panels in both directions = `power3.inOut`/`--ease-smooth-in-out`. No `linear`, no bounce/`back.out` (exception: none).
4. Pick the tool: 
   - **Simple state change** (color, border, bg, shadow, opacity, small translate/rotate on hover/focus/active/expanded) -> Tailwind + the `transition-ui` class. Nothing else.
   - **Show/hide, sequences, stagger, scroll, slider, counters, SVG draw** -> GSAP via `lib/motion.js` helpers.
5. Animate `transform` + `opacity` (`autoAlpha`) only. Panels hidden with `display:none` after exit completes.
6. Every GSAP effect: `useGSAP`, `killTweensOf` before starting (prevents hover flicker), guard repeat-open with a `data-open` flag, honor `prefers-reduced-motion` (set final state, skip tween).
7. Hover-in on a group/parent animates children with the same `stagger`; no custom per-component delays.
8. Touch devices: no hover animations; use tap/focus equivalents.

## `lib/motion.js` (single GSAP source; durations read from CSS tokens so they never drift)
```js
import { gsap } from "@/lib/gsap";

const css = (name, fallback) => {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v.endsWith("ms") ? parseFloat(v) / 1000 : parseFloat(v) || fallback;
};
export const getMotion = () => ({
  exit: css("--motion-exit", 0.18), enter: css("--motion-enter", 0.38),
  slide: css("--motion-slide", 0.48), reveal: css("--motion-reveal", 0.8),
  stagger: css("--motion-stagger", 0.055), distance: css("--motion-distance", 8),
});
export const EASE = { out: "power3.out", in: "power2.in", inOut: "power3.inOut" };
export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Dropdown-style open (canonical). `items` = children to fade down in sequence.
export function openPanel(panel, items = []) {
  const m = getMotion(); gsap.killTweensOf([panel, items]);
  if (reduced()) return gsap.set(panel, { display: "block", autoAlpha: 1, scaleY: 1, y: 0 });
  gsap.set(panel, { display: "block", transformOrigin: "top center", scaleY: 0.12, y: -4, autoAlpha: 0 });
  return gsap.timeline({ defaults: { ease: EASE.out } })
    .to(panel, { scaleY: 1, y: 0, autoAlpha: 1, duration: m.enter })
    .fromTo(items, { y: -m.distance, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: m.enter * 0.63, stagger: m.stagger }, m.enter * 0.3);
}
export function closePanel(panel, items = []) {
  const m = getMotion(); gsap.killTweensOf([panel, items]);
  if (reduced()) return gsap.set(panel, { display: "none", autoAlpha: 0 });
  return gsap.to(panel, { scaleY: 0.12, y: -4, autoAlpha: 0, duration: m.exit, ease: EASE.in,
    onComplete: () => gsap.set(panel, { display: "none" }) });
}
// Fade-up reveal for load/scroll. `trigger` optional ScrollTrigger config.
export function reveal(targets, { trigger, from = {}, delay = 0 } = {}) {
  const m = getMotion(); if (reduced()) return gsap.set(targets, { autoAlpha: 1, y: 0, x: 0 });
  return gsap.fromTo(targets, { y: m.distance * 4, autoAlpha: 0, ...from },
    { y: 0, x: 0, autoAlpha: 1, duration: m.reveal, ease: EASE.out, stagger: m.stagger * 2, delay,
      scrollTrigger: trigger && { start: "top 85%", once: true, ...trigger } });
}
// Slide panel (drawer/search). dir: "left" | "top"
export function slideIn(el, dir = "left") { /* xPercent/yPercent -100 -> 0, duration m.slide, EASE.out */ }
export function slideOut(el, dir = "left") { /* back to -100, duration m.enter, EASE.inOut, then display none */ }
```
Components import these; they never define their own tweens for open/close/reveal. Extend this file when a new pattern appears, do not copy tween code.

## Applying the language (what each part does)
| Part | Behavior |
|---|---|
| Nav links, buttons, icon buttons, field boxes, tabs, cards, footer links | `transition-ui` (slow fade in, quick fade out) + hover style from tokens |
| Nav dropdowns, booking field popovers | `openPanel`/`closePanel` |
| Mobile drawer | `slideIn(drawer,"left")` + backdrop fade (`enter`), items `stagger` after 0.3x `slide`; close = `slideOut` |
| Search bar | `slideIn(bar,"top")`/`slideOut` |
| Accordion (drawer submenu) | height 0->auto with `enter`/`exit`, icon swap `FiPlus`<->`FiMinus` crossfade with `transition-ui` |
| Navbar scroll state | at scrollY>80 swap to `bg-ink` via `transition-ui`; slide-in `slide` once |
| Page load | navbar then booking card then tabs: `reveal()` with staggered delay |
| Hero slider | autoplay 5s (pause on hover). Slide crossfade `reveal`-tier; image scale 1.12->1 over a long ease-out (6s, the one allowed slow tween); text elements `reveal()` stagger in order: award, script, stars, H1 (word split), subtitle, dots. Outgoing text uses `exit` |
| Booking tab switch | fields `reveal()` short (distance 8px, `enter`) |
| Promo banners, feature card, section heading | `reveal()` on scroll; ellipse `strokeDashoffset` draw using `reveal` duration, ease `power2.inOut`; price count-up with `reveal` duration; floating loops (`y:-10`, yoyo, `sine.inOut`) allowed only as ambient decoration, never on interactive elements |
| Feature icon badge | `group-hover:-translate-y-1`, icon `group-hover:rotate-12` with `transition-ui` |
| CursorFollower (desktop, `(hover:hover)`) | `gsap.quickTo` x/y with `enter` duration; scale 1.8 over links |
| BackToTop | show/hide via `transition-ui` (opacity/translate/scale); ring via scroll progress (no tween) |

## Do / Don't
- DO reuse helpers; DO set `data-open`/`aria-expanded` and let `transition-ui` react.
- DON'T mix: a hover must not use GSAP, a menu open must not use CSS keyframes.
- DON'T add `delay-*` for decoration; sequencing is `stagger` only.
- DON'T animate layout props (`width/height/top/left`); only exception is accordion height.
- `will-change: transform` only on actively animating elements. `gsap.matchMedia()` for desktop-only effects. Kill triggers on unmount.

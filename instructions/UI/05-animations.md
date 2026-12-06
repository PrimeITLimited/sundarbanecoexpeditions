# 05 Animations

Rule: **Tailwind for simple state changes, GSAP for sequences/scroll/slider.** Animate `transform` + `opacity` only. Wrap GSAP in `useGSAP`/`gsap.context` inside `useEffect`, return `ctx.revert()`. Register `ScrollTrigger` once in `lib/gsap.ts`. If `matchMedia("(prefers-reduced-motion: reduce)")` matches: no timelines, show final state.

Global ease: `power3.out`. Durations: micro 0.2-0.3s, reveals 0.6-0.9s, hero 1s.

## Tailwind-only (no GSAP)
- Buttons: `transition-colors duration-200`; primary hover darkens; `active:scale-[0.98]`.
- Links/nav: `transition-colors`; underline grow optional (`after:scale-x-0 hover:after:scale-x-100 origin-left`).
- Field boxes: `transition-[border-color,box-shadow]`.
- Dropdown panels: `opacity-0 translate-y-2 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition duration-200`.
- Icon badges/feature items: `group-hover:-translate-y-1 transition-transform`; badge icon `group-hover:rotate-12`.
- Tabs: bg/text color transition 200ms.

## GSAP specs
**1. Navbar scroll state** (ScrollTrigger, `start: "top -80"`): add class state `scrolled`; animate `yPercent: -100 -> 0` (0.4s) while switching bg to `bg-ink` (set class, then `gsap.fromTo(nav,{yPercent:-100},{yPercent:0,duration:.4})`). Scrolling back to top reverts to transparent with no slide.

**2. Hero slider** (autoplay 5s, `gsap.timeline` per slide change):
- Outgoing slide: `opacity 1 -> 0` (0.8s). Incoming: `opacity 0 -> 1` and image `scale 1.12 -> 1` (6s, `power1.out`, Ken Burns).
- Text stagger on each slide (after 0.3s delay), `fromTo` `y:40, autoAlpha:0` -> `y:0, autoAlpha:1`, `stagger:0.12, duration:0.8`: order = award icon (scale 0.6->1, `back.out(1.7)`), script text, stars (each star `scale 0->1`, stagger 0.08), H1 (split into words, `stagger 0.06`), subtitle, dots.
- Outgoing text: `autoAlpha 0, y:-20` (0.3s) before swap.
- Dots: active dot `width/scale` via `scale 1.4` + bg-primary (0.3s). Click dot -> go to slide, reset autoplay timer.

**3. Page load** (once): navbar `y:-30, autoAlpha:0 -> 0/1` (0.6s); booking card `y:60, autoAlpha:0 -> 0/1` (0.9s, delay 0.5); tabs stagger 0.08.

**4. Booking tab switch:** fields container `autoAlpha 0, y:10 -> 1,0` (0.3s), `stagger:0.06`.

**5. Promo banners** (ScrollTrigger `start:"top 85%"`, once): banner `y:50, autoAlpha:0 -> 0/1` (0.8s), stagger 0.2 (A then B). Inner: text children stagger 0.08 `x:-30 -> 0`; phone image `x:60, rotate:4 -> 0,0` (1s). Then looped float on image: `y:-10`, `yoyo:true, repeat:-1, duration:2.5, ease:"sine.inOut"`. Price number: count-up from 0 on enter (`snap`, 1.2s). Banner B badge: `scale 0 -> 1 back.out(2)`, then slow `rotate: 6/-6` yoyo.

**6. Feature card** (ScrollTrigger `start:"top 80%"`): heading lines `y:30 -> 0` stagger 0.12; ellipse SVG path draw via `strokeDasharray = length`, `strokeDashoffset: length -> 0` (1s, `power2.inOut`, delay 0.4); feature items `y:40, autoAlpha:0 -> 0/1`, stagger 0.15; icon badges `scale 0 -> 1 back.out(2)`.

**7. Section heading:** H2 + sub `y:30 -> 0` stagger 0.12 on scroll enter.

**8. Mobile drawer** (timeline, reversible):
- Open: backdrop `autoAlpha 0->1` (0.25s); panel `xPercent -100 -> 0` (0.45s `power3.out`); menu items `x:-20, autoAlpha:0 -> 0/1` stagger 0.05 (start at 0.2s); bottom block fades in last.
- Close: `tl.reverse()` (speed 1.4x).
- Accordion: animate submenu `height: 0 -> auto` (0.3s) and icon swap `FiPlus`<->`FiMinus` with `rotate 90 -> 0`.

**9. CursorFollower** (desktop only): `gsap.quickTo(dot,"x",{duration:0.4,ease:"power3"})` and `"y"`; on hover of `a, button, [data-cursor]` -> `scale 1.8, opacity .6`.

**10. BackToTop:** ring `strokeDashoffset` bound to scroll progress via ScrollTrigger `onUpdate` (`1 - self.progress`); show/hide with `autoAlpha` + `scale 0.8 -> 1` after 300px; click `gsap.to(window,{scrollTo:0,duration:1,ease:"power2.inOut"})` (needs `ScrollToPlugin`) or native smooth scroll.

**11. Search overlay (optional):** full-width bar slides `yPercent -100 -> 0` under navbar (0.35s), input autofocus.

## Perf & safety
- `will-change: transform` only on actively animating elements; remove after.
- `gsap.matchMedia()` to run cursor/hover-heavy effects only at `(min-width:1024px)` and `(hover:hover)`.
- Kill all triggers/timelines on unmount. Never animate on every scroll event manually.

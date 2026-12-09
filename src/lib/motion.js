import { gsap } from "@/lib/gsap";

const css = (name, fallback) => {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value.endsWith("ms")
    ? parseFloat(value) / 1000
    : parseFloat(value) || fallback;
};

export const getMotion = () => ({
  exit: css("--motion-exit", 0.18),
  enter: css("--motion-enter", 0.38),
  slide: css("--motion-slide", 0.48),
  reveal: css("--motion-reveal", 0.8),
  stagger: css("--motion-stagger", 0.055),
  distance: css("--motion-distance", 8),
  navbarLoad: css("--motion-navbar-load", 0.6),
  navbarScroll: css("--motion-navbar-scroll", 0.4),
  searchEnter: css("--motion-search-enter", 0.35),
  searchExit: css("--motion-search-exit", 0.25),
  dropdownItemsEnter: css("--motion-dropdown-items-enter", 0.24),
  drawerBackdropEnter: css("--motion-drawer-backdrop-enter", 0.22),
  drawerBackdropExit: css("--motion-drawer-backdrop-exit", 0.24),
  drawerSlideOffset: css("--motion-drawer-slide-offset", 0.08),
  drawerMenuEnter: css("--motion-drawer-menu-enter", 0.32),
  drawerMenuOffset: css("--motion-drawer-menu-offset", 0.22),
  drawerMenuStagger: css("--motion-drawer-menu-stagger", 0.045),
  drawerBottomEnter: css("--motion-drawer-bottom-enter", 0.28),
  drawerBottomOffset: css("--motion-drawer-bottom-offset", 0.42),
  drawerBackdropExitOffset: css("--motion-drawer-backdrop-exit-offset", 0.08),
  drawerClose: css("--motion-drawer-close", 0.38),
  heroSlide: css("--motion-hero-slide", 6.5),
});

export const EASE = {
  out: "power3.out",
  in: "power2.in",
  inOut: "power3.inOut",
};

export const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function openPanel(panel, items = []) {
  if (!panel) return;
  const m = getMotion();

  gsap.killTweensOf([panel, items]);
  if (panel.dataset.open === "true") return;
  panel.dataset.open = "true";

  if (reduced()) {
    gsap.set(panel, { display: "block", autoAlpha: 1, scaleY: 1, y: 0 });
    return;
  }

  gsap.set(panel, {
    display: "block",
    transformOrigin: "top center",
    scaleY: 0.12,
    y: -4,
    autoAlpha: 0,
  });

  return gsap
    .timeline({ defaults: { ease: EASE.out } })
    .to(panel, { scaleY: 1, y: 0, autoAlpha: 1, duration: m.enter })
    .fromTo(
      items,
      { y: -m.distance, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: m.dropdownItemsEnter,
        stagger: m.stagger,
      },
      m.enter * 0.316,
    );
}

export function closePanel(panel, items = []) {
  if (!panel) return;
  const m = getMotion();

  gsap.killTweensOf([panel, items]);
  panel.dataset.open = "false";

  if (reduced()) {
    gsap.set(panel, { display: "none", autoAlpha: 0, scaleY: 0 });
    return;
  }

  return gsap.to(panel, {
    scaleY: 0.12,
    y: -4,
    autoAlpha: 0,
    duration: m.exit,
    ease: EASE.in,
    onComplete: () => gsap.set(panel, { display: "none" }),
  });
}

export function slideIn(el, dir = "left", duration) {
  if (!el) return;
  const m = getMotion();
  const axis = dir === "top" ? "yPercent" : "xPercent";
  gsap.killTweensOf(el);

  if (reduced()) {
    gsap.set(el, { [axis]: 0, autoAlpha: 1 });
    return;
  }

  gsap.set(el, { [axis]: -100, autoAlpha: 0 });
  return gsap.to(el, {
    [axis]: 0,
    autoAlpha: 1,
    duration: duration ?? m.slide,
    ease: EASE.out,
  });
}

export function slideOut(el, dir = "left", duration) {
  if (!el) return;
  const m = getMotion();
  const axis = dir === "top" ? "yPercent" : "xPercent";
  gsap.killTweensOf(el);

  if (reduced()) {
    gsap.set(el, { [axis]: -100, autoAlpha: 0, display: "none" });
    return;
  }

  return gsap.to(el, {
    [axis]: -100,
    autoAlpha: 0,
    duration: duration ?? m.enter,
    ease: EASE.inOut,
  });
}

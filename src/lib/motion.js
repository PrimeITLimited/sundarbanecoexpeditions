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
  primaryHover: css("--motion-primary-hover", 0.38),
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

export function setupPrimaryButtonHover(root = document) {
  if (typeof window === "undefined") return () => {};
  const m = getMotion();
  const elements = root.matches?.("[data-primary-button]")
    ? [root]
    : root.querySelectorAll("[data-primary-button]");

  const cleanups = [];

  elements.forEach((el) => {
    if (el.dataset.primaryBound === "true") return;
    el.dataset.primaryBound = "true";

    const fill = document.createElement("span");
    fill.className = "primary-button__fill";
    fill.setAttribute("aria-hidden", "true");
    el.prepend(fill);

    const defaultText = getComputedStyle(el)
      .getPropertyValue("--primary-button-text")
      .trim();
    const hoverText = getComputedStyle(el)
      .getPropertyValue("--primary-button-text-hover")
      .trim();

    gsap.set(fill, { yPercent: 101, transformOrigin: "bottom center" });
    gsap.set(el, {
      transformPerspective: 500,
      transformOrigin: "center center",
    });

    const enter = () => {
      gsap.killTweensOf([el, fill]);

      if (reduced()) {
        gsap.set(fill, { yPercent: 0 });
        gsap.set(el, { color: hoverText });
        return;
      }

      gsap
        .timeline({ defaults: { ease: EASE.out } })
        .to(fill, { yPercent: 0, duration: m.primaryHover, ease: "expo.out" })
        .to(
          el,
          { color: hoverText, scale: 1.018, duration: m.primaryHover * 0.72 },
          0.03,
        )
        .to(
          el,
          { scale: 1, duration: m.exit, ease: EASE.out },
          m.primaryHover * 0.72,
        );
    };

    const leave = () => {
      gsap.killTweensOf([el, fill]);

      if (reduced()) {
        gsap.set(fill, { yPercent: 101 });
        gsap.set(el, { color: defaultText, scale: 1 });
        return;
      }

      gsap
        .timeline({ defaults: { ease: EASE.in } })
        .to(fill, { yPercent: 101, duration: m.exit, ease: "power2.in" })
        .to(el, { color: defaultText, scale: 1, duration: m.exit }, 0);
    };

    const focus = () => enter();
    const blur = (event) => {
      if (!el.contains(event.relatedTarget)) leave();
    };

    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    el.addEventListener("focus", focus);
    el.addEventListener("blur", blur);

    cleanups.push(() => {
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
      el.removeEventListener("focus", focus);
      el.removeEventListener("blur", blur);
      gsap.killTweensOf([el, fill]);
      fill.remove();
      delete el.dataset.primaryBound;
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}

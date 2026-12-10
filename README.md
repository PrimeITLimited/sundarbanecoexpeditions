# Sundarban Tour & Travels

## Multilingual routing

The application supports English (`en`) and Bangla (`bn`) routes:

- `/en` and `/bn`
- `/en/about`, `/bn/about`
- `/en/services`, `/bn/services`
- `/en/destinations`, `/bn/destinations`
- `/en/packages`, `/bn/packages`
- `/en/visa`, `/bn/visa`
- `/en/pages`, `/bn/pages`
- `/en/contact`, `/bn/contact`
- `/en/login`, `/bn/login`

The root `/` redirects to `/en`. Unsupported locale values render a not-found response.

## Adding translations

Dictionary files are stored in `src/dictionaries/`:

- `en.json`
- `bn.json`

Locale support is centralized in `src/lib/i18n/config.js`. Server components load dictionaries through `src/lib/i18n/get-dictionary.js`. Keep matching keys in both dictionaries and use the same structure for future sections.

## Adding localized routes

Create route folders under `src/app/[lang]/`. Static routes should validate `lang` with `isSupportedLocale()` and read `await params` in Next.js server components. Dynamic detail routes use `[slug]` below the appropriate locale route.

## Navbar localization

`src/lib/i18n/routes.js` creates the existing `navbarData` shape from the active dictionary. Internal links receive the current locale prefix, while `tel:`, `mailto:`, external, and hash URLs remain unchanged. The localized object is passed by `src/app/[lang]/layout.jsx` to the existing `Navbar` and `MobileDrawer` components. Preserve their JSX, classes, animations, and interactions when updating content.

## SEO

The locale layout provides dynamic language metadata and reciprocal English/Bangla alternate URLs. `src/app/sitemap.js` includes both language versions of each static route. Set `NEXT_PUBLIC_SITE_URL` in production for absolute canonical and sitemap URLs.

## UI preservation

Future translation changes must not alter the existing Navbar markup, CSS classes, animations, dropdown behavior, or mobile drawer behavior.

---

/lib/motion.js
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

lib/gsap.js
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function registerGsapPlugins() {
  if (typeof window === "undefined" || registered) return gsap;

  gsap.registerPlugin(ScrollTrigger);
  registered = true;
  return gsap;
}

export { gsap, ScrollTrigger };

app/[lang]/page.jsx
import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { Suspense } from "react";
import HeroSlider from "@/components/home/HeroSlider";

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "গোফ্লাই হোম" : "GoFly Home",
    description:
      lang === "bn"
        ? "সুন্দরবন ভ্রমণ ও ভ্রমণ প্যাকেজ"
        : "Sundarban tours and travel packages",
  };
}

async function LocaleHomeContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  if (!dictionary) notFound();

  return (
    <main>
      <HeroSlider content={dictionary.hero} lang={lang} />
    </main>
  );
}

export default function LocaleHome({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-ink" aria-label="Loading home page" />
      }
    >
      <LocaleHomeContent params={params} />
    </Suspense>
  );
}

and the en and bn json give me the keys i will put below the hero key in the en and bn json file. 
and hero 82svh on video was on purpose but i want the hero video and the booking card should be only components on the hero and then this section comes. so thats why i said 100vh in first. and for intro animation option A is good go with it. but it should flawless and properly responsive and desktop visual should match the reference screenshot. 
and keep the rating 5 or something for dummy now it will change later. and redirect the user to contact page for now. and for colour use the blue one. its the primary colour of my website. and the image is a ui reference. and about the including
# requirements
1. Glassy(navbar, footer) Sections-Redesign( make small FAQ, Package section animation),
## new addon
2. implement parallax bg, better UI/UX design flow and colors palate change.
## Must Do
3. Repo Setup and Vercel Deploy ( in new vercel ). [Done!]
## New Pages add
4. Package page and details page.


Navbar style and animation update. here i have given you a navbar code. with a mobile drawer too. now i want to put a new modern design idea. it should be transparent in home section cause of hero in home. and in other pages it has bg no prob. btw you should keep a single array that checks if path includes then its transparent. put '/en' and '/bn' by default. so next time i can do it by putting another route there. so about design, i want something rounded glassy like vibe with primary color. it stays full in top and on scroll it shrinks to a modern primary glassy rounded navbar with animation, and in top it gets in full with animation. no need to hide on scroll make it follows this animation using this tailwind color palate. 
@theme {
  --color-bg: #f6f3ea;
  --color-surface: #fffdf8;
  --color-ink: #1c2b23;
  --color-primary: #2c8553;
  --color-accent: #f2a73b;

  --color-on-dark: #fffdf8;
  --color-on-primary: #fffdf8;
  --color-scrim: #000000;

  --font-sans: var(--font-poppins), system-ui, sans-serif;
  --font-script: var(--font-playfair), serif;
  --font-display: var(--font-anton), Impact, sans-serif;

  --radius-pill: 9999px;
  --radius-field: 0.5rem;
  --radius-card: 1.5rem;
  --radius-banner: 1rem;

  --shadow-card: 0 10px 40px rgb(0 0 0 / 0.12);
  --shadow-soft: 0 2px 10px rgb(0 0 0 / 0.06);

  --ease-smooth-out: cubic-bezier(0.215, 0.61, 0.355, 1);
  --ease-smooth-in: cubic-bezier(0.55, 0.085, 0.68, 0.53);
  --ease-smooth-in-out: cubic-bezier(0.645, 0.045, 0.355, 1);
}

you can choose the animation out according to your implementation. and give me the codes in your body. 

here is navbar code, and if you need anything else or any information ask me, dont assume anything. 

/components/layout/Navbar.jsx

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import {
  FaCaretDown,
  FaSearch,
  FaUser,
  FaTimes,
} from "react-icons/fa";
import { FiPhone } from "react-icons/fi";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import {
  EASE,
  closePanel,
  getMotion,
  openPanel,
  reduced,
  setupPrimaryButtonHover,
} from "@/lib/motion";
import { circleBtn, navPill, primaryButton } from "@/lib/ui";
import MobileDrawer from "./MobileDrawer";
import LanguageSwitcher from "./LanguageSwitcher";
import { usePathname } from "next/navigation";

export default function Navbar({ navbarData }) {
  const pathname = usePathname();
  const isHome = /^\/((en)|(bn))\/?$/.test(pathname);
  const navRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const pinnedDropdownRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [pinnedDropdown, setPinnedDropdown] = useState(null);

  const searchSuggestions = navbarData.menu.flatMap((item) =>
    item.children
      ? item.children.map((child) => ({
          label: child.label,
          href: child.href,
          category: item.label,
        }))
      : [{ label: item.label, href: item.href, category: "Explore" }],
  );

  const filteredSearchSuggestions = searchSuggestions.filter((suggestion) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return `${suggestion.label} ${suggestion.category}`
      .toLowerCase()
      .includes(query);
  });

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useGSAP(() => {
    registerGsapPlugins();
    const nav = navRef.current;
    const cleanupPrimaryButtons = setupPrimaryButtonHover(nav);
    const desktopQuery = window.matchMedia("(min-width: 1280px)");
    const reduceMotion = reduced();

    const DURATION = 0.25; // slide speed in seconds
    const REVEAL_ZONE = 90; // px from the top that reveals the navbar
    const SCROLL_STEP = 6; // px of scrolling before it reacts
    const TOP_AREA = 80; // always visible this close to the page top

    let lastScrollY = window.scrollY;
    let hidden = false;

    const slide = (hide) => {
      if (hide === hidden) return;
      hidden = hide;
      if (!hide) gsap.set(nav, { visibility: "visible" });
      gsap.to(nav, {
        yPercent: hide ? -100 : 0,
        duration: DURATION,
        ease: "none",
        overwrite: true,
        onComplete: () => {
          if (hide) gsap.set(nav, { visibility: "hidden" });
        },
      });
    };

    // Don't hide while the user is using the navbar
    const isInUse = () =>
      nav.matches(":hover") ||
      nav.querySelector(":focus-visible") !== null ||
      searchRef.current?.dataset.open === "true";

    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > TOP_AREA);

      if (!desktopQuery.matches || reduceMotion) return;

      if (y <= TOP_AREA) {
        lastScrollY = y;
        slide(false);
        return;
      }

      const delta = y - lastScrollY;
      if (Math.abs(delta) < SCROLL_STEP) return;
      lastScrollY = y;

      if (delta < 0) slide(false);
      else if (!isInUse()) slide(true);
    };

    const handleMouseMove = (event) => {
      if (desktopQuery.matches && event.clientY <= REVEAL_ZONE) slide(false);
    };

    const m = getMotion();
    const q = (selector) => gsap.utils.toArray(selector, nav);
    const one = (selector) => nav.querySelector(selector);
    let introTl;
    let ringSpin;
    let glowPulse;

    const handleViewportChange = () => {
      hidden = false;
      lastScrollY = window.scrollY;
      introTl?.progress(1);
      gsap.killTweensOf(nav);
      gsap.set(nav, { clearProps: "transform,visibility,opacity" });
      gsap.set(q("[data-nav-item], [data-nav-action]"), {
        clearProps: "opacity,visibility,transform",
      });
    };

    // Page load animation (orchestrated navbar + logo intro)
    if (!reduceMotion) {
      const emblem = one("[data-nav-emblem]");
      const ring = one("[data-nav-ring]");
      const glow = one("[data-nav-glow]");
      const title = one("[data-nav-title]");
      const tagline = one("[data-nav-tagline]");
      const navItems = q("[data-nav-item]");
      const navActions = q("[data-nav-action]");

      ringSpin = ring
        ? gsap.to(ring, {
            rotation: "+=360",
            duration: 24,
            ease: "none",
            repeat: -1,
            paused: true,
          })
        : null;

      glowPulse = glow
        ? gsap.to(glow, {
            scale: 1.15,
            duration: 2.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            paused: true,
          })
        : null;

      introTl = gsap.timeline({ defaults: { ease: EASE.out } });

      if (desktopQuery.matches) {
        introTl.fromTo(
          nav,
          { yPercent: -100 },
          { yPercent: 0, duration: m.slide, ease: EASE.out },
          0,
        );
      } else {
        introTl.fromTo(
          nav,
          { y: -30, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: m.navbarLoad,
            ease: EASE.out,
          },
          0,
        );
      }

      if (emblem) {
        introTl.fromTo(
          emblem,
          { autoAlpha: 0, scale: 0.65, rotate: -18 },
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            duration: m.reveal * 0.85,
            ease: "back.out(1.7)",
            clearProps: "opacity,visibility,transform",
          },
          0.08,
        );
      }

      if (ring) {
        introTl.fromTo(
          ring,
          { autoAlpha: 0, scale: 0.72, rotation: -60 },
          {
            autoAlpha: 1,
            scale: 1,
            rotation: 0,
            duration: m.reveal,
            ease: EASE.out,
          },
          0.12,
        );
      }

      if (title) {
        introTl.fromTo(
          title,
          { yPercent: 115, rotate: 3 },
          {
            yPercent: 0,
            rotate: 0,
            duration: m.reveal * 0.8,
            ease: EASE.out,
            clearProps: "transform",
          },
          0.16,
        );
      }

      if (tagline) {
        introTl.fromTo(
          tagline,
          { autoAlpha: 0, y: 8 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.enter,
            ease: EASE.out,
            clearProps: "opacity,visibility,transform",
          },
          0.28,
        );
      }

      if (desktopQuery.matches && navItems.length) {
        introTl.fromTo(
          navItems,
          { autoAlpha: 0, y: -10 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.enter,
            stagger: m.stagger,
            ease: EASE.out,
            clearProps: "opacity,visibility,transform",
          },
          0.18,
        );
      }

      const visibleActions = navActions.filter(
        (el) => el.offsetParent !== null,
      );
      if (visibleActions.length) {
        introTl.fromTo(
          visibleActions,
          { autoAlpha: 0, y: -8, scale: 0.94 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: m.enter,
            stagger: m.stagger,
            ease: EASE.out,
            clearProps: "opacity,visibility,transform",
          },
          0.26,
        );
      }

      introTl.add(() => {
        ringSpin?.play();
        glowPulse?.play();
      });
    }
    setScrolled(window.scrollY > TOP_AREA);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    desktopQuery.addEventListener("change", handleViewportChange);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      desktopQuery.removeEventListener("change", handleViewportChange);
      introTl?.kill();
      ringSpin?.kill();
      glowPulse?.kill();
      gsap.killTweensOf(nav);
      cleanupPrimaryButtons();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      if (searchRef.current) searchRef.current.scrollTop = 0;
      requestAnimationFrame(() =>
        searchInputRef.current?.focus({ preventScroll: true }),
      );
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setSearchOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [searchOpen]);

  useGSAP(() => {
    if (!searchRef.current) return;

    gsap.set(searchRef.current, {
      display: "none",
      clearProps: "transform",
      autoAlpha: 0,
      scaleY: 0.12,
      y: -4,
      transformOrigin: "top center",
    });
    searchRef.current.dataset.open = "false";
  }, []);

  useGSAP(() => {
    if (!searchRef.current) return;
    const panel = searchRef.current;
    const items = panel.querySelectorAll("[data-search-item]");

    gsap.killTweensOf([panel, items]);

    if (searchOpen) {
      const m = getMotion();

      if (reduced()) {
        gsap.set(panel, {
          display: "block",
          clearProps: "transform",
          transformOrigin: "top center",
          scaleY: 1,
          y: 0,
          autoAlpha: 1,
        });
        return;
      }

      gsap.set(panel, {
        display: "block",
        clearProps: "transform",
        transformOrigin: "top center",
        scaleY: 0.12,
        y: -4,
        autoAlpha: 0,
      });

      gsap
        .timeline({ defaults: { ease: EASE.out } })
        .to(panel, {
          scaleY: 1,
          y: 0,
          autoAlpha: 1,
          duration: m.enter,
        })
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
    } else if (panel.dataset.open === "true") {
      const m = getMotion();

      if (reduced()) {
        gsap.set(panel, {
          display: "none",
          autoAlpha: 0,
          scaleY: 0,
          y: 0,
        });
        panel.dataset.open = "false";
        return;
      }

      gsap.to(panel, {
        scaleY: 0.12,
        y: -4,
        autoAlpha: 0,
        duration: m.exit,
        ease: EASE.in,
        onComplete: () => {
          gsap.set(panel, {
            display: "none",
            clearProps: "transform",
            scaleY: 0.12,
            y: -4,
          });
          panel.dataset.open = "false";
        },
      });
    }

    if (searchOpen) panel.dataset.open = "true";
  }, [searchOpen]);

  const openDropdownPanel = useCallback((wrapper) => {
    const panel = wrapper.querySelector("[data-navbar-dropdown]");
    if (panel?.dataset.open === "true") return;
    openPanel(panel, panel?.querySelectorAll("[role='menuitem']"));
  }, []);

  const closeDropdownPanel = useCallback((wrapper) => {
    const panel = wrapper.querySelector("[data-navbar-dropdown]");
    if (panel?.dataset.open !== "true") return;
    closePanel(panel, panel?.querySelectorAll("[role='menuitem']"));
  }, []);

  const closePinnedDropdown = useCallback(() => {
    const wrapper = pinnedDropdownRef.current;
    if (!wrapper) return;

    pinnedDropdownRef.current = null;
    setPinnedDropdown(null);
    closeDropdownPanel(wrapper);
  }, [closeDropdownPanel]);

  useEffect(() => {
    if (!pinnedDropdown) return;

    const handlePointerDown = (event) => {
      if (!pinnedDropdown.contains(event.target)) closePinnedDropdown();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [pinnedDropdown, closePinnedDropdown]);

  useGSAP(() => {
    const panels = document.querySelectorAll("[data-navbar-dropdown]");
    if (!panels.length) return;

    panels.forEach((panel) => {
      panel.dataset.open = "false";
      gsap.set(panel, { display: "none", autoAlpha: 0, scaleY: 0.12, y: -4 });
    });
  }, []);

  const renderLanguageSwitcher = (mobile = false) => {
    return null;
  };

  return (
    <>
      <header
        ref={navRef}
        className={`fixed inset-x-0 top-0 z-50 h-17.5 border-b text-on-dark transition-[background-color,border-color,box-shadow] duration-200 ease-linear lg:h-21.5 ${
          scrolled || !isHome
            ? "border-transparent bg-ink shadow-soft"
            : "border-on-dark/20 bg-transparent"
        }`}
      >
        <div className="container-wide flex h-full items-center justify-between">
          <Link
            href={navbarData.logo.href}
            aria-label={`${navbarData.logo.name} ${navbarData.logo.tagline} home`}
            className="group relative flex min-h-10 items-center gap-2.5 text-on-dark transition-ui focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              data-nav-emblem
              className="relative grid h-10 w-10 shrink-0 place-items-center lg:h-12 lg:w-12"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-full opacity-35 transition-opacity duration-500 group-hover:opacity-100"
              >
                <span
                  data-nav-glow
                  className="block h-full w-full rounded-full bg-primary/35 blur-sm transition-colors duration-500 group-hover:bg-accent/40"
                />
              </span>
              <svg
                data-nav-ring
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] fill-none stroke-accent/85 transition-colors duration-500 group-hover:stroke-accent"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="30.5"
                  strokeWidth="1.35"
                  strokeDasharray="3 5"
                  strokeLinecap="round"
                />
              </svg>
              <Image
                src="/logo.svg"
                alt=""
                width={48}
                height={48}
                unoptimized
                priority
                className="relative h-full w-full rounded-full object-contain shadow-soft transition-transform duration-500 ease-[var(--ease-smooth-out)] group-hover:scale-105"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="-my-[0.08em] overflow-hidden py-[0.08em]">
                <span
                  data-nav-title
                  className="block font-display text-[22px] tracking-wide transition-colors duration-300 group-hover:text-accent lg:text-[26px]"
                >
                  {navbarData.logo.name}
                </span>
              </span>
              <span
                data-nav-tagline
                className="mt-0.5 text-[11px] font-semibold text-on-dark/80 transition-colors duration-300 group-hover:text-on-dark lg:text-[13px]"
              >
                {navbarData.logo.tagline}
              </span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-2 xl:flex 2xl:gap-6"
            aria-label="Primary navigation"
          >
            {navbarData.menu.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname === item.href;
              return (
                <div
                  key={item.label}
                  data-nav-item
                  className="group relative flex min-h-11 items-center"
                  onMouseEnter={(event) => {
                    if (
                      item.children &&
                      (!pinnedDropdownRef.current ||
                        pinnedDropdownRef.current === event.currentTarget)
                    ) {
                      openDropdownPanel(event.currentTarget);
                    }
                  }}
                  onMouseLeave={(event) => {
                    if (
                      item.children &&
                      pinnedDropdownRef.current !== event.currentTarget
                    ) {
                      closeDropdownPanel(event.currentTarget);
                    }
                  }}
                  onFocus={(event) => {
                    if (
                      item.children &&
                      (!pinnedDropdownRef.current ||
                        pinnedDropdownRef.current === event.currentTarget)
                    ) {
                      openDropdownPanel(event.currentTarget);
                    }
                  }}
                  onBlur={(event) => {
                    if (
                      item.children &&
                      pinnedDropdownRef.current !== event.currentTarget &&
                      !event.currentTarget.contains(event.relatedTarget)
                    ) {
                      closeDropdownPanel(event.currentTarget);
                    }
                  }}
                >
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        aria-haspopup="menu"
                        onClick={(event) => {
                          const wrapper = event.currentTarget.parentElement;
                          if (pinnedDropdownRef.current === wrapper) {
                            closePinnedDropdown();
                          } else {
                            if (pinnedDropdownRef.current) {
                              closePinnedDropdown();
                            }
                            pinnedDropdownRef.current = wrapper;
                            setPinnedDropdown(wrapper);
                            openDropdownPanel(wrapper);
                          }
                        }}
                        className={navPill(isActive || item.active)}
                      >
                        {item.label}
                        <FaCaretDown
                          className="ml-0.5 text-[9px]"
                          aria-hidden="true"
                        />
                      </button>
                      <div
                        ref={dropdownRef}
                        role="menu"
                        className={`absolute left-0 top-full z-10 hidden min-w-55 translate-y-2 pt-5 opacity-0`}
                        data-navbar-dropdown
                        data-dropdown-label={item.label}
                      >
                        <div className="rounded-field bg-surface py-2 text-ink shadow-card">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              role="menuitem"
                              onClick={closePinnedDropdown}
                              className="block px-4 py-2 text-sm font-medium text-ink transition-ui hover:bg-primary/5 hover:text-primary focus-visible:bg-primary/5 focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-primary"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className={navPill(isActive || item.active)}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="hidden h-full items-center gap-2 xl:flex 2xl:gap-5">
            <a
              href={navbarData.help.href}
              data-nav-action
              className="group flex min-h-11 items-center gap-3 text-on-dark transition-ui focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-on-dark/60 transition-ui group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
                <FiPhone className="text-lg" aria-hidden="true" />
              </span>
              <span className="hidden flex-col leading-tight 2xl:flex">
                <span className="text-[12px]">{navbarData.help.label}</span>
                <span className="mt-1 text-[18px] font-semibold">
                  {navbarData.help.phone}
                </span>
              </span>
            </a>

            <span className="hidden">{renderLanguageSwitcher(false)}</span>
            <LanguageSwitcher variant="navbar" />

            <button
              type="button"
              data-nav-action
              aria-label="Open search"
              aria-expanded={searchOpen}
              aria-controls="navbar-search-panel"
              onClick={() => {
                setLanguageOpen(false);
                setSearchOpen((value) => !value);
              }}
              className={circleBtn()}
            >
              {searchOpen ? (
                <FaTimes aria-hidden="true" />
              ) : (
                <FaSearch aria-hidden="true" />
              )}
            </button>

            <Link
              href={navbarData.login.href}
              data-nav-action
              className={`${primaryButton} flex h-11 items-center gap-2 rounded-field px-3 2xl:px-5 font-semibold active:scale-[0.98]`}
              data-primary-button
            >
              <FaUser className="text-[14px]" aria-hidden="true" />
              {navbarData.login.label}
            </Link>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            {renderLanguageSwitcher(true)}
            <div className="hidden">{renderLanguageSwitcher(true)}</div>
            <button
              type="button"
              data-nav-action
              aria-label="Open search"
              aria-expanded={searchOpen}
              aria-controls="navbar-search-panel"
              onClick={() => setSearchOpen((value) => !value)}
              className={circleBtn({ border: "border-on-dark/50" })}
            >
              {searchOpen ? (
                <FaTimes aria-hidden="true" />
              ) : (
                <FaSearch aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              data-nav-action
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className={circleBtn({ border: "border-on-dark/50" })}
            >
              <HiOutlineMenuAlt3 className="text-xl" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={searchRef}
          id="navbar-search-panel"
          data-navbar-search
          role="dialog"
          aria-label="Search"
          className="absolute left-0 right-0 top-full max-h-[70vh] overflow-y-auto border-t border-ink/15 bg-surface text-ink shadow-card md:left-auto md:right-6 md:max-h-[min(640px,calc(100vh-7rem))] md:w-155 md:rounded-b-field md:border-x"
          style={{
            display: "none",
            visibility: "hidden",
          }}
        >
          <div className="px-4 py-5 md:px-6 md:py-6">
            <div
              className="mb-4 flex items-center justify-between gap-3"
              data-search-item
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  Discover
                </p>
                <label
                  htmlFor="navbar-search"
                  className="mt-1 block text-lg font-semibold text-ink md:text-xl"
                >
                  Find your perfect trip
                </label>
              </div>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                data-search-item
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-ui hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <FaTimes className="text-sm" aria-hidden="true" />
              </button>
            </div>

            <form
              role="search"
              onSubmit={(event) => event.preventDefault()}
              data-search-item
              className="flex h-12 items-center rounded-field border border-ink/15 bg-surface px-3 transition-ui focus-within:border-primary md:h-14"
            >
              <FaSearch
                className="mr-3 shrink-0 text-ink/65"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="navbar-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search destinations, packages or services"
                className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-sm text-ink outline-none placeholder:text-ink/65 focus:ring-0 md:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  data-search-item
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/65 hover:bg-primary/5 hover:text-primary focus-visible:bg-primary/5 focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <FaTimes className="text-xs" aria-hidden="true" />
                </button>
              )}
            </form>

            <div className="mt-5" data-search-item>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">
                  {searchQuery ? "Matching suggestions" : "Quick suggestions"}
                </p>
                <span className="text-xs text-ink/65">
                  {filteredSearchSuggestions.length} results
                </span>
              </div>

              {filteredSearchSuggestions.length ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {filteredSearchSuggestions.slice(0, 8).map((suggestion) => (
                    <Link
                      key={`${suggestion.label}-${suggestion.href}`}
                      href={suggestion.href}
                      onClick={() => setSearchOpen(false)}
                      data-search-item
                      className="group flex min-h-16 items-center gap-3 rounded-field border border-ink/15 px-3 py-2 text-ink transition-ui hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:border-primary focus-visible:bg-primary/5 focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-ui group-hover:bg-primary group-hover:text-on-primary">
                        <FaSearch className="text-sm" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {suggestion.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink/65">
                          {suggestion.category}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div
                  data-search-item
                  className="rounded-field border border-dashed border-ink/15 px-4 py-6 text-center"
                >
                  <p className="text-sm font-semibold text-ink">
                    No matching places yet
                  </p>
                  <p className="mt-1 text-xs text-ink/65">
                    Try a destination, package, visa or service name.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        navbarData={navbarData}
      />
    </>
  );
}

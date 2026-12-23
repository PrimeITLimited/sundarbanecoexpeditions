// /components/layout/Navbar.jsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { FaCaretDown, FaSearch, FaUser, FaTimes } from "react-icons/fa";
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

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const COMPACT_AT = 60; // scrollY past this -> shrink to pill
const EXPAND_AT = 20; // scrollY below this -> expand to full
const COMPACT_MAX_WIDTH = 1280; // max width of the floating pill (px)
const SHELL_DURATION = 0.7;
const HELP_GAP = 12; // px between phone icon and its text (ml-3)
// When expanding, the menu icon stays until the shell has (almost) settled,
// and only then swaps to the full actions.
const EXPAND_SWAP_DELAY = SHELL_DURATION * 0.42;

// NEW: hide-on-scroll config
const REVEAL_ZONE = 90; // cursor this close to the top (px) reveals the bar
const SCROLL_THRESHOLD = 4; // ignore scroll jitter smaller than this (px)
const HIDE_AFTER_SHRINK = 0.25; // extra beat (s) after the shrink finishes
const HIDE_DURATION = 0.55;
const SHOW_DURATION = 0.6;

// Surface states. Every state shares `border`, only the colour changes,
// so nothing jumps by 1px when the border appears.
const SHELL_STYLES = {
  // Transparent at the top on every page.
  topTransparent:
    "border-transparent bg-transparent",
  // Scrolled state uses the same dark hero color with a subtle glass treatment.
  compact:
    "border-on-dark/20 bg-ink/95 backdrop-blur-md backdrop-saturate-125 shadow-[inset_0_1px_0_rgb(255_253_248/0.16),0_14px_36px_-10px_rgb(28_43_35/0.45),0_4px_14px_rgb(0_0_0/0.15)]",
};

// Geometry that GSAP animates between the two states
function getGeometry(width, compact) {
  const desktop = width >= 1024;
  const gutter = width >= 1280 ? 40 : width >= 640 ? 24 : 16;

  if (!compact) {
    return {
      width,
      marginTop: 0,
      height: desktop ? 92 : 74,
      borderRadius: 0,
      paddingLeft: gutter,
      paddingRight: gutter,
    };
  }

  // Gap between the pill and each screen edge. It grows on big screens.
  const side =
    width >= 1536
      ? width * 0.12
      : width >= 1280
        ? 56
        : width >= 1024
          ? 40
          : width >= 640
            ? 24
            : 12;
  const pad = width >= 640 ? 24 : 16;

  return {
    width: Math.round(Math.min(width - side * 2, COMPACT_MAX_WIDTH)),
    marginTop: width >= 640 ? 16 : 12,
    height: desktop ? 72 : 64,
    borderRadius: 40,
    paddingLeft: pad,
    paddingRight: pad,
  };
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function Navbar({ navbarData }) {
  const pathname = usePathname();

  const navRef = useRef(null); // <header> (fixed wrapper)
  const shellRef = useRef(null); // the animated bar
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const pinnedDropdownRef = useRef(null);
  const compactRef = useRef(false);
  const shellMounted = useRef(false);
  const actionsOutMounted = useRef(false);
  const actionsInMounted = useRef(false);
  const actionsMenuRef = useRef(null);
  const actionsMenuPanelRef = useRef(null);

  // NEW: hide-on-scroll refs
  const peekRef = useRef(null); // little glass handle shown while hidden
  const hiddenRef = useRef(false); // is the navbar currently hidden?
  const lockRef = useRef(false); // true while search / menus / drawer are open
  const hoverRef = useRef(false); // true while the pointer is over the bar

  const [compact, setCompact] = useState(false);
  // Lags behind `compact` so the actions swap can wait for the shell,
  // fade out, swap, then fade in.
  const [actionsCompact, setActionsCompact] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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
  const pathSegments = pathname.split("/").filter(Boolean);
  const compactCurrentLocale = ["en", "bn"].includes(pathSegments[0])
    ? pathSegments[0]
    : "bn";
  const compactSwitchLocale = (locale) => {
    const segments = pathname.split("/").filter(Boolean);
    if (["en", "bn"].includes(segments[0])) segments[0] = locale;
    else segments.unshift(locale);
    return `/${segments.join("/")}`;
  };

  const shellStyle = compact
    ? SHELL_STYLES.compact
    : SHELL_STYLES.topTransparent;

  const onPrimaryBar = false;

  /* ---------------- NEW: keep the "don't hide" lock in sync ---------------- */
  useEffect(() => {
    lockRef.current =
      searchOpen || actionsMenuOpen || drawerOpen || !!pinnedDropdown;
  }, [searchOpen, actionsMenuOpen, drawerOpen, pinnedDropdown]);

  /* ---------------- Scroll -> compact state + intro ---------------- */
  useGSAP(() => {
    registerGsapPlugins();
    const nav = navRef.current;
    const shell = shellRef.current;
    const peek = peekRef.current;
    const cleanupPrimaryButtons = setupPrimaryButtonHover(nav);
    const desktopQuery = window.matchMedia("(min-width: 1280px)");
    const reduceMotion = reduced();

    /* ---- NEW: hide / reveal on scroll ---- */
    let lastY = window.scrollY;
    let pointerY = Infinity; // last known mouse Y (no mouse yet -> far away)
    let shrinkDoneAt = 0; // timestamp when the shrink animation is finished
    let hideTimer = null;

    gsap.set(nav, { transformOrigin: "50% 0%" });

    const showNav = () => {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (!hiddenRef.current) return;
      hiddenRef.current = false;

      gsap.to(nav, {
        yPercent: 0,
        scaleX: 1,
        autoAlpha: 1,
        duration: reduced() ? 0 : SHOW_DURATION,
        ease: "back.out(1.25)",
        overwrite: "auto",
        // clear everything so the glass blur is untouched once visible
        clearProps: "opacity,visibility,transform",
      });

      if (peek) {
        gsap.to(peek, {
          autoAlpha: 0,
          y: -6,
          scaleX: 0.6,
          duration: reduced() ? 0 : 0.2,
          ease: "power2.in",
          overwrite: "auto",
        });
      }
    };

    const hideNav = () => {
      if (hiddenRef.current) return;
      hiddenRef.current = true;

      // The bar lifts away, narrows a touch and fades out
      gsap.to(nav, {
        yPercent: -135,
        scaleX: 0.9,
        autoAlpha: 0,
        duration: reduced() ? 0 : HIDE_DURATION,
        ease: "power3.in",
        overwrite: "auto",
      });

      // A tiny glass handle drops in as a hint that it can be brought back
      if (peek) {
        gsap.fromTo(
          peek,
          { autoAlpha: 0, y: -10, scaleX: 0.6 },
          {
            autoAlpha: 1,
            y: 0,
            scaleX: 1,
            duration: reduced() ? 0 : 0.5,
            delay: reduced() ? 0 : HIDE_DURATION * 0.55,
            ease: "power3.out",
            overwrite: "auto",
          },
        );
      }
    };

    const tryHide = () => {
      if (
        lockRef.current || // search / menus / drawer open
        hoverRef.current || // pointer is on the bar
        pointerY <= REVEAL_ZONE || // cursor is parked in the reveal zone
        !compactRef.current || // still the full bar -> never hide
        window.scrollY <= EXPAND_AT
      ) {
        return;
      }
      hideNav();
    };

    const scheduleHide = () => {
      if (hiddenRef.current || hideTimer || !compactRef.current) return;
      // First time leaving the top: wait until the shrink has finished.
      // After that `wait` is 0 and it hides immediately.
      const wait = Math.max(0, shrinkDoneAt - performance.now());
      if (wait === 0) {
        tryHide();
        return;
      }
      hideTimer = setTimeout(() => {
        hideTimer = null;
        tryHide();
      }, wait);
    };

    const handlePointerMove = (event) => {
      if (event.pointerType === "touch") return;
      pointerY = event.clientY;
      if (hiddenRef.current && pointerY <= REVEAL_ZONE) showNav();
    };

    const handleTabKey = (event) => {
      if (event.key === "Tab" && hiddenRef.current) showNav();
    };

    const handleEnter = () => {
      hoverRef.current = true;
    };
    const handleLeave = () => {
      hoverRef.current = false;
    };

    const handleScroll = () => {
      const y = window.scrollY;
      if (!compactRef.current && y > COMPACT_AT) {
        compactRef.current = true;
        // NEW: remember when the shrink animation will be done
        shrinkDoneAt =
          performance.now() + (SHELL_DURATION + HIDE_AFTER_SHRINK) * 1000;
        setCompact(true);
      } else if (compactRef.current && y < EXPAND_AT) {
        compactRef.current = false;
        setActionsMenuOpen(false);
        setCompact(false);
      }

      // NEW: direction handling
      if (y <= EXPAND_AT) {
        lastY = y;
        showNav(); // back at the top: always visible, exactly as before
        return;
      }

      const dy = y - lastY;
      if (Math.abs(dy) < SCROLL_THRESHOLD) return;
      lastY = y;

      if (dy < 0) showNav(); // scrolling up -> reveal
      else scheduleHide(); // scrolling down -> hide (after the shrink if fresh)
    };

    const handleResize = () => {
      gsap.set(shell, getGeometry(nav.clientWidth, compactRef.current));
    };

    const m = getMotion();
    const q = (selector) => gsap.utils.toArray(selector, nav);
    const one = (selector) => nav.querySelector(selector);
    let introTl;
    let ringSpin;
    let glowPulse;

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

      // The bar drops in (y / opacity only, so it never fights the
      // geometry tween that controls width, margin and radius)
      introTl.fromTo(
        shell,
        { y: -48, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: desktopQuery.matches ? m.slide : m.navbarLoad,
          ease: EASE.out,
        },
        0,
      );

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

    handleScroll(); // page loaded already scrolled

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    // NEW
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("keydown", handleTabKey);
    shell.addEventListener("pointerenter", handleEnter);
    shell.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      // NEW
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("keydown", handleTabKey);
      shell.removeEventListener("pointerenter", handleEnter);
      shell.removeEventListener("pointerleave", handleLeave);
      if (hideTimer) clearTimeout(hideTimer);
      gsap.killTweensOf([nav, peek].filter(Boolean));
      introTl?.kill();
      ringSpin?.kill();
      glowPulse?.kill();
      cleanupPrimaryButtons();
    };
  }, []);

  /* ---------------- Full <-> pill geometry animation ---------------- */
  useGSAP(
    () => {
      const nav = navRef.current;
      const shell = shellRef.current;
      if (!nav || !shell) return;

      const geometry = getGeometry(nav.clientWidth, compact);
      const helpText = nav.querySelector("[data-nav-helptext]");
      const duration = reduced() ? 0 : SHELL_DURATION;

      // first run: snap to the right state with no animation
      if (!shellMounted.current) {
        shellMounted.current = true;
        gsap.set(shell, geometry);
        if (helpText && compact) {
          gsap.set(helpText, { width: 0, marginLeft: 0, autoAlpha: 0 });
        }
        return;
      }

      // bar <-> pill, always symmetric around the screen centre
      gsap.to(shell, {
        ...geometry,
        duration,
        ease: "power3.inOut",
        overwrite: "auto",
      });

      // "Need help" text collapses into an icon-only button on the pill
      if (helpText) {
        if (compact) {
          gsap.to(helpText, {
            width: 0,
            marginLeft: 0,
            autoAlpha: 0,
            duration: duration * 0.8,
            ease: "power3.inOut",
            overwrite: "auto",
          });
        } else {
          gsap.to(helpText, {
            width: "auto",
            marginLeft: HELP_GAP,
            autoAlpha: 1,
            duration: duration * 0.8,
            ease: "power3.inOut",
            overwrite: "auto",
            onComplete: () => gsap.set(helpText, { clearProps: "width" }),
          });
        }
      }
    },
    { dependencies: [compact] },
  );

  /* ---------------- Actions swap: OUT ----------------
     Shrinking: swap right away.
     Expanding: the menu icon stays put until the shell has settled, then
     fades out and the full actions take its place. */
  useGSAP(
    () => {
      const nav = navRef.current;
      if (!nav) return;
      if (!actionsOutMounted.current) {
        actionsOutMounted.current = true;
        return;
      }

      const outgoing = nav.querySelectorAll("[data-swap]");
      gsap.killTweensOf(outgoing);

      // Already showing the right actions (e.g. fast scroll back and forth)
      if (actionsCompact === compact) {
        gsap.set(outgoing, { clearProps: "opacity,visibility,transform" });
        return;
      }

      if (reduced() || !outgoing.length) {
        setActionsCompact(compact);
        return;
      }

      gsap.to(outgoing, {
        autoAlpha: 0,
        y: -6,
        scale: 0.96,
        duration: 0.22,
        delay: compact ? 0 : EXPAND_SWAP_DELAY,
        ease: "power2.in",
        overwrite: "auto",
        onComplete: () => setActionsCompact(compact),
      });
    },
    { dependencies: [compact] },
  );

  /* ---------------- Actions swap: IN ---------------- */
  useGSAP(
    () => {
      const nav = navRef.current;
      if (!nav) return;
      if (!actionsInMounted.current) {
        actionsInMounted.current = true;
        return;
      }

      const incoming = nav.querySelectorAll("[data-swap]");
      if (!incoming.length) return;

      if (reduced()) {
        gsap.set(incoming, { clearProps: "opacity,visibility,transform" });
        return;
      }

      gsap.fromTo(
        incoming,
        { autoAlpha: 0, y: 8, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          delay: 0.04,
          stagger: 0.07,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "opacity,visibility,transform",
        },
      );
    },
    { dependencies: [actionsCompact] },
  );

  /* ---------------- Keyboard / search focus / outside click ---------------- */
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
        setActionsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!actionsMenuOpen) return;

    const handlePointerDown = (event) => {
      if (!actionsMenuRef.current?.contains(event.target)) {
        setActionsMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [actionsMenuOpen]);

  useEffect(() => {
    const panel = actionsMenuPanelRef.current;
    if (!actionsCompact || !panel) return;

    const items = panel.querySelectorAll("[role='menuitem']");
    if (actionsMenuOpen) openPanel(panel, items);
    else if (panel.dataset.open === "true") closePanel(panel, items);
  }, [actionsMenuOpen, actionsCompact]);

  useGSAP(
    () => {
      const panel = actionsMenuPanelRef.current;
      if (!panel) return;
      panel.dataset.open = "false";
      gsap.set(panel, {
        display: "none",
        autoAlpha: 0,
        scaleY: 0.12,
        y: -4,
      });
    },
    { dependencies: [actionsCompact] },
  );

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
      if (!navRef.current?.contains(event.target)) setSearchOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [searchOpen]);

  /* ---------------- Search panel animation ---------------- */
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
    } else if (panel.dataset.open === "true") {
      const m = getMotion();

      if (reduced()) {
        gsap.set(panel, { display: "none", autoAlpha: 0, scaleY: 0, y: 0 });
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

  /* ---------------- Dropdowns ---------------- */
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

  /* ---------------- Render ---------------- */
  return (
    <>
      {/* NEW: tiny glass handle. Only visible while the navbar is hidden,
          a hint that scrolling up or moving the cursor to the top brings
          it back. It never blocks clicks. */}
      <div
        ref={peekRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-1.5 z-50 flex justify-center"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <span className="block h-1.25 w-16 rounded-full border border-on-dark/25 bg-on-dark/55 shadow-[0_2px_10px_rgb(0_0_0/0.35)] backdrop-blur-md" />
      </div>

      {/* Fixed wrapper. `flex justify-center` keeps the shell centred no
          matter what width GSAP animates it to. It never blocks clicks
          around the floating pill. */}
      <header
        ref={navRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center text-on-dark"
      >
        {/* Animated shell: full-width bar <-> floating glass pill.
            Colour/blur/shadow are CSS-transitioned; geometry is GSAP.
            The w / h / px classes are only the pre-hydration fallback. */}
        <div
          ref={shellRef}
          className={`pointer-events-auto relative isolate flex h-[74px] w-full shrink-0 items-center justify-between gap-4 border px-4 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-(--ease-smooth-in-out) will-change-[width,height] sm:px-6 lg:h-[92px] xl:px-8 2xl:gap-8 2xl:px-10 ${shellStyle}`}
        >
          {/* A very subtle highlight adds the glass feel without changing the dark color. */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-linear-to-b from-on-dark/8 via-on-dark/0 to-transparent transition-opacity duration-500 ${
              compact ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Logo */}
          <Link
            href={navbarData.logo.href}
            aria-label={`${navbarData.logo.name} ${navbarData.logo.tagline} home`}
            className="group relative flex min-h-10 shrink-0 items-center gap-2.5 text-on-dark transition-ui focus-visible:ring-2 focus-visible:ring-primary"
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
                className="relative h-full w-full rounded-full object-contain shadow-soft transition-transform duration-500 ease-(--ease-smooth-out) group-hover:scale-105"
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

          {/* Desktop menu */}
          <nav
            className="hidden items-center gap-2 ml-4 xl:flex 2xl:ml-8 2xl:gap-6"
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
                        role="menu"
                        className="absolute left-0 top-full z-10 hidden min-w-55 translate-y-2 pt-5 opacity-0"
                        data-navbar-dropdown
                        data-dropdown-label={item.label}
                      >
                        <div className="rounded-banner bg-surface py-2 text-ink shadow-card">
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

          {/* Desktop actions */}
          <div
            data-desktop-full-actions
            className="hidden h-full items-center gap-2 ml-4 xl:flex 2xl:ml-8 2xl:gap-5"
          >
            {!actionsCompact && (
              <div data-swap className="flex items-center gap-2 2xl:gap-5">
                {/* Need help: the text part collapses on the pill (icon stays) */}
                <a
                  href={navbarData.help.href ?? undefined}
                  aria-disabled={!navbarData.help.href || undefined}
                  data-nav-action
                  className="group flex min-h-11 items-center text-on-dark transition-ui focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-on-dark/60 transition-ui group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
                    <FiPhone className="text-lg" aria-hidden="true" />
                  </span>
                  <span
                    data-nav-helptext
                    className="ml-3 hidden flex-col overflow-hidden whitespace-nowrap leading-tight 2xl:flex"
                  >
                    <span className="text-[12px]">{navbarData.help.label}</span>
                    <span className="mt-1 text-[18px] font-semibold">
                      {navbarData.help.phone}
                    </span>
                  </span>
                </a>

                <LanguageSwitcher variant="navbar" />
              </div>
            )}

            <button
              type="button"
              data-nav-action
              aria-label="Open search"
              aria-expanded={searchOpen}
              aria-controls="navbar-search-panel"
              onClick={() => {
                setActionsMenuOpen(false);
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

            {!actionsCompact ? (
              <Link
                href={navbarData.login.href}
                data-nav-action
                data-swap
                className={`${primaryButton} group/login relative isolate flex h-11 items-center gap-2 overflow-hidden rounded-field px-3 font-semibold transition-[transform,box-shadow] duration-500 ease-(--ease-smooth-out) hover:-translate-y-0.5 hover:bg-primary! hover:shadow-[0_10px_24px_-8px_rgb(255_253_248/0.55)] active:scale-[0.98] 2xl:px-5 ${
                  onPrimaryBar ? "ring-1 ring-on-primary/50" : ""
                }`}
              >
                {/* white swipe */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-[inherit] bg-surface transition-transform duration-500 ease-(--ease-smooth-in-out) group-hover/login:scale-x-100 group-focus-visible/login:scale-x-100"
                />
                {/* soft sheen that runs across on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -translate-x-full -skew-x-12 bg-primary/15 blur-[2px] transition-transform duration-700 ease-(--ease-smooth-in-out) group-hover/login:translate-x-[450%]"
                />
                <FaUser
                  className="relative text-[14px] transition-[transform,color] duration-500 group-hover/login:-rotate-12 group-hover/login:scale-110 group-hover/login:text-primary"
                  aria-hidden="true"
                />
                <span className="relative transition-colors duration-300 group-hover/login:text-primary">
                  {navbarData.login.label}
                </span>
              </Link>
            ) : (
              <div
                ref={actionsMenuRef}
                data-desktop-compact-actions
                data-swap
                className="relative"
              >
                <button
                  type="button"
                  data-nav-action
                  aria-label="Open navigation actions"
                  aria-haspopup="menu"
                  aria-expanded={actionsMenuOpen}
                  onClick={() => {
                    setSearchOpen(false);
                    setActionsMenuOpen((value) => !value);
                  }}
                  className={circleBtn()}
                >
                  <HiOutlineMenuAlt3 className="text-xl" aria-hidden="true" />
                </button>

                  <div
                    ref={actionsMenuPanelRef}
                    role="menu"
                    data-actions-menu
                    className="absolute right-0 top-full mt-6 hidden w-64 origin-top-right rounded-banner border border-ink/10 bg-surface p-2 text-ink shadow-card opacity-0"
                  >
                    <a
                      href={navbarData.help.href ?? undefined}
                      aria-disabled={!navbarData.help.href || undefined}
                      role="menuitem"
                      className="flex items-center gap-3 rounded-field px-3 py-3 text-sm font-semibold transition-ui hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <FiPhone className="text-lg" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-ink/65">
                          {navbarData.help.label}
                        </span>
                        <span className="block truncate">{navbarData.help.phone}</span>
                      </span>
                    </a>

                    <div className="my-2 h-px bg-ink/10" />

                    <div className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-ink/55">
                      Language
                    </div>
                    {[
                      { code: "en", label: "English", flag: "🇬🇧" },
                      { code: "bn", label: "Bangla", flag: "🇧🇩" },
                    ].map((option) => (
                      <Link
                        key={option.code}
                        href={compactSwitchLocale(option.code)}
                        role="menuitem"
                        scroll={false}
                        onClick={() => setActionsMenuOpen(false)}
                        aria-current={
                          compactCurrentLocale === option.code ? "true" : undefined
                        }
                        className="flex min-h-11 items-center gap-3 rounded-field px-3 text-sm font-medium transition-ui hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="text-lg" aria-hidden="true">
                          {option.flag}
                        </span>
                        <span className="flex-1">{option.label}</span>
                        {compactCurrentLocale === option.code && (
                          <span className="text-xs font-bold text-primary">✓</span>
                        )}
                      </Link>
                    ))}

                    <div className="my-2 h-px bg-ink/10" />

                    {/* Same white-swipe hover as the main login button.
                        The panel is already light, so a primary ring shows
                        the white fill on hover. */}
                    <Link
                      href={navbarData.login.href}
                      role="menuitem"
                      onClick={() => setActionsMenuOpen(false)}
                      className={`${primaryButton} group/login2 relative isolate flex h-11 items-center justify-center gap-2 overflow-hidden rounded-field px-3 font-semibold ring-1 ring-transparent transition-[transform,box-shadow] duration-500 ease-(--ease-smooth-out) hover:-translate-y-0.5 hover:bg-primary! hover:ring-primary hover:shadow-[0_10px_24px_-10px_rgb(44_133_83/0.55)] active:scale-[0.98]`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-[inherit] bg-surface transition-transform duration-500 ease-(--ease-smooth-in-out) group-hover/login2:scale-x-100 group-focus-visible/login2:scale-x-100"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -translate-x-full -skew-x-12 bg-primary/15 blur-[2px] transition-transform duration-700 ease-(--ease-smooth-in-out) group-hover/login2:translate-x-[450%]"
                      />
                      <FaUser
                        className="relative text-[14px] transition-[transform,color] duration-500 group-hover/login2:-rotate-12 group-hover/login2:scale-110 group-hover/login2:text-primary"
                        aria-hidden="true"
                      />
                      <span className="relative transition-colors duration-300 group-hover/login2:text-primary">
                        {navbarData.login.label}
                      </span>
                    </Link>
                  </div>
              </div>
            )}
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-2 xl:hidden">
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

          {/* Search panel: floats below the shell. Solid surface on purpose:
              a nested backdrop-blur inside the glass shell doesn't work. */}
          <div
            ref={searchRef}
            id="navbar-search-panel"
            data-navbar-search
            role="dialog"
            aria-label="Search"
            className="absolute left-0 right-0 top-full mt-3 max-h-[70vh] overflow-y-auto rounded-card border border-ink/10 bg-surface text-ink shadow-card md:left-auto md:max-h-[min(640px,calc(100vh-7rem))] md:w-155"
            style={{ display: "none", visibility: "hidden" }}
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

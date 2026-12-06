"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import {
  FaCaretDown,
  FaPassport,
  FaSearch,
  FaUser,
  FaTimes,
} from "react-icons/fa";
import { FiPhone } from "react-icons/fi";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { gsap, registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";
import { navbarData } from "@/data/navbar";
import MobileDrawer from "./MobileDrawer";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const navRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useGSAP(() => {
    registerGsapPlugins();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(navRef.current, { clearProps: "transform,opacity" });
      return;
    }

    gsap.fromTo(
      navRef.current,
      { y: -30, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
    );

    const trigger = ScrollTrigger.create({
      start: "top -80",
      end: 99999,
      onEnter: () => {
        setScrolled(true);
        gsap.fromTo(
          navRef.current,
          { yPercent: -100 },
          { yPercent: 0, duration: 0.4, ease: "power3.out" },
        );
      },
      onLeaveBack: () => setScrolled(false),
    });

    return () => trigger.kill();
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
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [searchOpen]);

  useGSAP(() => {
    if (!searchRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(searchRef.current, {
        autoAlpha: searchOpen ? 1 : 0,
        yPercent: searchOpen ? 0 : -100,
      });
      return;
    }

    if (searchOpen) {
      gsap.fromTo(
        searchRef.current,
        { yPercent: -100, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out" },
      );
    } else {
      gsap.to(searchRef.current, {
        yPercent: -100,
        autoAlpha: 0,
        duration: 0.25,
        ease: "power3.out",
      });
    }
  }, [searchOpen]);

  const openDropdownPanel = useCallback((wrapper) => {
    const panel = wrapper.querySelector("[data-navbar-dropdown]");
    if (!panel) return;

    // FIX: if the panel is already open, do nothing. Without this, the
    // focus event fired by clicking a link re-ran the opening animation,
    // collapsing and hiding the panel mid-click.
    if (panel.dataset.open === "true") return;
    panel.dataset.open = "true";

    gsap.killTweensOf(panel);
    gsap.killTweensOf(panel.querySelectorAll("[role='menuitem']"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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

    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .to(panel, { scaleY: 1, y: 0, autoAlpha: 1, duration: 0.38 })
      .fromTo(
        panel.querySelectorAll("[role='menuitem']"),
        { y: -8, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.24, stagger: 0.055 },
        0.12,
      );
  }, []);

  const closeDropdownPanel = useCallback((wrapper) => {
    const panel = wrapper.querySelector("[data-navbar-dropdown]");
    if (!panel) return;

    // FIX: mark as closed so the next hover/focus can open it again.
    panel.dataset.open = "false";

    gsap.killTweensOf(panel);
    gsap.killTweensOf(panel.querySelectorAll("[role='menuitem']"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(panel, { display: "none", autoAlpha: 0, scaleY: 0 });
      return;
    }

    gsap.to(panel, {
      scaleY: 0.12,
      y: -4,
      autoAlpha: 0,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => gsap.set(panel, { display: "none" }),
    });
  }, []);

  useGSAP(() => {
    const panels = document.querySelectorAll("[data-navbar-dropdown]");
    if (!panels.length) return;

    panels.forEach((panel) => {
      panel.dataset.open = "false";
      gsap.set(panel, { display: "none", autoAlpha: 0, scaleY: 0.12, y: -4 });
    });
  }, []);

  return (
    <>
      <header
        ref={navRef}
        className={`fixed inset-x-0 top-0 z-50 h-17.5 border-b text-white transition-[background-color,border-color,box-shadow] duration-300 lg:h-21.5 ${
          scrolled
            ? "border-transparent bg-ink shadow-soft"
            : "border-white/20 bg-transparent"
        }`}
      >
        <div className="container-wide flex h-full items-center justify-between">
          <Link
            href={navbarData.logo.href}
            aria-label={`${navbarData.logo.name} ${navbarData.logo.tagline} home`}
            className="flex min-h-10 items-center gap-2 text-white focus-visible:ring-2 focus-visible:ring-primary"
          >
            <FaPassport
              className="h-8 w-8 shrink-0 lg:h-10 lg:w-10"
              aria-hidden="true"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[24px] tracking-wide lg:text-[26px]">
                {navbarData.logo.name}
              </span>
              <span className="mt-1 text-[11px] font-semibold lg:text-[14px]">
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
                  className="group relative flex min-h-11 items-center"
                  onMouseEnter={(event) => {
                    if (item.children) openDropdownPanel(event.currentTarget);
                  }}
                  onMouseLeave={(event) => {
                    if (item.children) closeDropdownPanel(event.currentTarget);
                  }}
                  onFocus={(event) => {
                    if (item.children) openDropdownPanel(event.currentTarget);
                  }}
                  onBlur={(event) => {
                    if (
                      item.children &&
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
                        className={`flex min-h-8 items-center gap-1 rounded-pill px-3 text-[15px] font-semibold transition-colors duration-200 hover:border hover:border-dashed hover:border-white/40 hover:bg-white/10 hover:text-white focus-visible:border focus-visible:border-dashed focus-visible:border-white/40 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-primary ${
                          isActive || item.active
                            ? "border border-dashed border-white/40 bg-white/10 text-white"
                            : "border border-transparent"
                        }`}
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
                        className={`absolute left-0 top-full z-10 hidden min-w-55 translate-y-2 pt-4.5 opacity-0`}
                        data-navbar-dropdown
                        data-dropdown-label={item.label}
                      >
                        <div className="rounded-field bg-surface py-2 text-ink shadow-card">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              role="menuitem"
                              className="block px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-cream hover:text-primary focus-visible:bg-cream focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-primary"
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
                      className={`flex min-h-8 items-center rounded-pill px-3 text-[15px] font-semibold transition-colors duration-200 hover:border hover:border-dashed hover:border-white/40 hover:bg-white/10 hover:text-white focus-visible:border focus-visible:border-dashed focus-visible:border-white/40 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive || item.active
                          ? "border border-dashed border-white/40 bg-white/10 text-white"
                          : "border border-transparent"
                      }`}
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
              className="flex min-h-11 items-center gap-3 text-white focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/60">
                <FiPhone className="text-lg" aria-hidden="true" />
              </span>
              <span className="hidden flex-col leading-tight 2xl:flex">
                <span className="text-[12px]">{navbarData.help.label}</span>
                <span className="mt-1 text-[18px] font-semibold">
                  {navbarData.help.phone}
                </span>
              </span>
            </a>

            <button
              type="button"
              aria-label="Open search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/60 text-white transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              {searchOpen ? (
                <FaTimes aria-hidden="true" />
              ) : (
                <FaSearch aria-hidden="true" />
              )}
            </button>

            <Link
              href={navbarData.login.href}
              className="flex h-11 items-center gap-2 rounded-field bg-primary px-3 2xl:px-5 font-semibold text-white transition-colors hover:bg-primary-dark active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary"
            >
              <FaUser className="text-[14px]" aria-hidden="true" />
              {navbarData.login.label}
            </Link>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <button
              type="button"
              aria-label="Open search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/50 text-white transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              {searchOpen ? (
                <FaTimes aria-hidden="true" />
              ) : (
                <FaSearch aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-white/50 text-white transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <HiOutlineMenuAlt3 className="text-xl" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={searchRef}
          className={`absolute inset-x-0 top-full flex h-18 items-center border-t border-line bg-surface shadow-soft ${searchOpen ? "pointer-events-auto visible" : "pointer-events-none invisible"}`}
        >
          <div className="container-wide flex items-center">
            <label htmlFor="navbar-search" className="sr-only">
              Search
            </label>
            <input
              ref={searchInputRef}
              id="navbar-search"
              type="search"
              placeholder="Search destinations, packages or services"
              className="h-12 min-w-0 flex-1 border-0 bg-transparent px-1 text-body outline-none placeholder:text-muted focus:ring-0"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={() => setSearchOpen(false)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <FaTimes aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={closeDrawer} />
    </>
  );
}

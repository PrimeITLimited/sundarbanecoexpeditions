"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { usePathname } from "next/navigation";
import { FiMinus, FiPlus, FiPhone, FiX } from "react-icons/fi";
import { FaUser } from "react-icons/fa";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { getMotion, reduced } from "@/lib/motion";
import { primaryButton } from "@/lib/ui";
import LanguageSwitcher from "./LanguageSwitcher";

export default function MobileDrawer({ open, onClose, navbarData }) {
  const pathname = usePathname();
  const backdropRef = useRef(null);
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasOpenRef = useRef(false);
  const [expanded, setExpanded] = useState(null);

  useGSAP(() => {
    registerGsapPlugins();
    const m = getMotion();
    const reducedMotion = reduced();

    gsap.killTweensOf([backdropRef.current, drawerRef.current]);

    if (open) {
      gsap.set(backdropRef.current, { display: "block", autoAlpha: 0 });
      gsap.set(drawerRef.current, {
        display: "flex",
        autoAlpha: 1,
        visibility: "visible",
        xPercent: reducedMotion ? 0 : -100,
        transformOrigin: "left center",
      });

      document.body.style.overflow = "hidden";

      if (!reducedMotion) {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to(
            backdropRef.current,
            { autoAlpha: 1, duration: m.drawerBackdropEnter },
            0,
          )
          .to(
            drawerRef.current,
            { xPercent: 0, duration: m.slide },
            m.drawerSlideOffset,
          )
          .fromTo(
            ".drawer-menu-item",
            { x: -18, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: m.drawerMenuEnter,
              stagger: m.drawerMenuStagger,
            },
            m.drawerMenuOffset,
          )
          .fromTo(
            ".drawer-bottom",
            { x: -14, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: m.drawerBottomEnter },
            m.drawerBottomOffset,
          );
      }

      requestAnimationFrame(() => closeButtonRef.current?.focus());
    } else if (wasOpenRef.current) {
      document.body.style.overflow = "";

      if (reducedMotion) {
        gsap.set([backdropRef.current, drawerRef.current], {
          display: "none",
          autoAlpha: 0,
          xPercent: -100,
        });
      } else {
        gsap
          .timeline({ defaults: { ease: "power3.inOut" } })
          .to(drawerRef.current, { xPercent: -100, duration: m.drawerClose }, 0)
          .to(
            backdropRef.current,
            { autoAlpha: 0, duration: m.drawerBackdropExit },
            0.08,
          )
          .set([backdropRef.current, drawerRef.current], {
            display: "none",
            autoAlpha: 0,
          });
      }

      requestAnimationFrame(() => {
        document.querySelector('[aria-label="Open menu"]')?.focus();
      });
    } else {
      gsap.set([backdropRef.current, drawerRef.current], {
        display: "none",
        autoAlpha: 0,
        visibility: "hidden",
        xPercent: -100,
      });
    }

    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (open) {
      const handleEscape = (event) => {
        if (event.key === "Escape") onClose();
      };
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [open, onClose]);

  const toggleSection = (label) => {
    setExpanded((current) => (current === label ? null : label));
  };

  return (
    <>
      <button
        ref={backdropRef}
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className="fixed inset-0 z-60 hidden bg-scrim/30"
        tabIndex={open ? 0 : -1}
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="fixed left-0 top-0 z-70 hidden h-dvh w-[68%] max-w-[320px] flex-col bg-surface p-5 pb-[env(safe-area-inset-bottom)] shadow-card"
      >
        <div className="flex items-center justify-between">
          <Link
            href={navbarData.logo.href}
            onClick={onClose}
            aria-label={`${navbarData.logo.name} ${navbarData.logo.tagline} home`}
            className="group relative flex items-center gap-2 text-ink transition-ui focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="relative grid h-10 w-10 shrink-0 place-items-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] animate-spin fill-none stroke-primary/70 [animation-duration:18s] motion-reduce:animate-none"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="30.5"
                  strokeWidth="1.25"
                  strokeDasharray="3 5"
                  strokeLinecap="round"
                />
              </svg>
              <Image
                src="/logo-transparent.svg"
                alt=""
                width={40}
                height={40}
                unoptimized
                className="relative h-full w-full rounded-full object-contain transition-transform duration-500 ease-[var(--ease-smooth-out)] group-hover:scale-105"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[22px] tracking-wide">
                {navbarData.logo.name}
              </span>
              <span className="mt-0.5 text-[11px] font-semibold text-ink/70">
                {navbarData.logo.tagline}
              </span>
            </span>
          </Link>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-lg border border-ink/15 text-ink transition-ui hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            <FiX className="text-xl" aria-hidden="true" />
          </button>
        </div>

        <nav
          className="mt-8 min-h-0 flex-1 overflow-y-auto"
          aria-label="Mobile navigation links"
        >
          {navbarData.menu.map((item) => {
            const isExpanded = expanded === item.label;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <div
                key={item.label}
                className="drawer-menu-item border-b border-ink/10 last:border-b-0"
              >
                {item.children ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleSection(item.label)}
                      className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[15px] font-medium transition-ui ${isActive ? "border border-dashed border-primary/40 bg-primary/10 text-primary" : "border border-transparent text-ink"} hover:border hover:border-dashed hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary`}
                    >
                      {item.label}
                      {isExpanded ? (
                        <FiMinus aria-hidden="true" />
                      ) : (
                        <FiPlus aria-hidden="true" />
                      )}
                    </button>
                    <div
                      className={`grid overflow-hidden transition-[grid-template-rows] ${isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <div className="min-h-0">
                        {item.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            onClick={onClose}
                            className="block border-b border-ink/10 py-2 pl-4 text-sm text-ink/75 last:border-b-0 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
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
                    onClick={onClose}
                    className={`block min-h-10 rounded-lg px-3 py-2.5 text-[15px] font-medium transition-ui ${isActive ? "border border-dashed border-primary/40 bg-primary/10 text-primary" : "border border-transparent text-ink"} hover:border hover:border-dashed hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary`}
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        <div className="drawer-bottom mt-8">
          <div className="mb-5">
            <LanguageSwitcher variant="drawer" onNavigate={onClose} />
          </div>
          <a
            href={navbarData.help.href ?? undefined}
            aria-disabled={!navbarData.help.href || undefined}
            className="flex items-center gap-3 text-ink"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15">
              <FiPhone aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-xs text-ink/75">{navbarData.help.label}</span>
              <span className="mt-1 text-[16px] font-semibold">
                {navbarData.help.phone}
              </span>
            </span>
          </a>

          <a
            href={navbarData.login.href}
            className={`${primaryButton} mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-field font-semibold active:scale-[0.98]`}
          >
            <FaUser className="text-sm" aria-hidden="true" />
            {navbarData.login.label}
          </a>
        </div>
      </aside>
    </>
  );
}

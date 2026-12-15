"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { usePathname } from "next/navigation";
import { FaCaretDown } from "react-icons/fa";
import { gsap } from "@/lib/gsap";
import { closePanel, openPanel } from "@/lib/motion";

const languageOptions = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "bn", label: "Bangla", flag: "🇧🇩" },
];

export default function LanguageSwitcher({ variant = "navbar", onNavigate }) {
  const pathname = usePathname();
  const wrapperRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const drawer = variant === "drawer";

  const pathSegments = pathname.split("/").filter(Boolean);
  const currentLocale = ["en", "bn"].includes(pathSegments[0])
    ? pathSegments[0]
    : "bn";
  const current =
    languageOptions.find((option) => option.code === currentLocale) ??
    languageOptions[1];

  const switchLocale = useCallback(
    (locale) => {
      const segments = pathname.split("/").filter(Boolean);
      if (["en", "bn"].includes(segments[0])) segments[0] = locale;
      else segments.unshift(locale);
      return `/${segments.join("/")}`;
    },
    [pathname],
  );

  useGSAP(() => {
    const panel = wrapperRef.current?.querySelector("[data-language-dropdown]");
    if (!panel) return;
    panel.dataset.open = "false";
    gsap.set(panel, {
      display: "none",
      autoAlpha: 0,
      scaleY: 0.12,
      y: -4,
    });
  }, []);

  const openMenu = useCallback(() => {
    const panel = wrapperRef.current?.querySelector("[data-language-dropdown]");
    setOpen(true);
    if (panel?.dataset.open !== "true") {
      openPanel(panel, wrapperRef.current?.querySelectorAll("[role='menuitem']"));
    }
  }, []);

  const closeMenu = useCallback(() => {
    const panel = wrapperRef.current?.querySelector("[data-language-dropdown]");
    setOpen(false);
    if (panel?.dataset.open === "true") {
      closePanel(panel, wrapperRef.current?.querySelectorAll("[role='menuitem']"));
    }
  }, []);

  useEffect(() => {
    if (!pinned) return;

    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setPinned(false);
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [pinned, closeMenu]);

  return (
    <div
      ref={wrapperRef}
      data-nav-action={!drawer ? "" : undefined}
      className={`relative flex items-center ${drawer ? "w-full" : "min-h-11"}`}
      onMouseEnter={() => {
        if (!drawer && !pinned) openMenu();
      }}
      onMouseLeave={() => {
        if (!drawer && !pinned) closeMenu();
      }}
      onBlur={(event) => {
        if (
          !pinned &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          closeMenu();
        }
      }}
    >
      {drawer ? (
        <button
          type="button"
          aria-label={`Change language, current language ${current.label}`}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            if (pinned) {
              setPinned(false);
              closeMenu();
            } else {
              setPinned(true);
              openMenu();
            }
          }}
          className="flex h-11 w-full items-center justify-between rounded-field border border-ink/15 px-3 text-ink transition-ui hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex items-center gap-2">
            <span
              className="grid h-7 w-7 place-items-center rounded-full bg-bg text-[17px]"
              aria-hidden="true"
            >
              {current.flag}
            </span>
            <span className="text-sm font-semibold">{current.label}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-xs font-bold text-ink/65">
              {current.code.toUpperCase()}
            </span>
            <FaCaretDown className="text-[9px] text-ink/65" aria-hidden="true" />
          </span>
        </button>
      ) : (
        <button
          type="button"
          aria-label={`Change language, current language ${current.label}`}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            if (pinned) {
              setPinned(false);
              closeMenu();
            } else {
              setPinned(true);
              openMenu();
            }
          }}
          className="flex h-11 items-center gap-2 rounded-pill border border-on-dark/40 px-3 text-on-dark transition-ui hover:border-primary hover:bg-primary hover:text-on-primary focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span
            className="grid h-5 w-5 shrink-0 place-items-center overflow-hidden rounded-full bg-surface text-[13px] leading-none"
            aria-hidden="true"
          >
            {current.flag}
          </span>
          <span className="text-[12px] font-semibold uppercase">
            {current.code}
          </span>
          <FaCaretDown className="text-[8px]" aria-hidden="true" />
        </button>
      )}

      <div
        role="menu"
        className={`absolute z-10 hidden min-w-44 pt-5 opacity-0 ${
          drawer
            ? "bottom-full left-0 right-0 mb-2 origin-bottom-center"
            : "right-0 top-full origin-top-center translate-y-2"
        }`}
        data-language-dropdown
      >
        <div className="rounded-field bg-surface py-2 text-ink shadow-card">
          {languageOptions.map((option) => {
            const active = option.code === currentLocale;
            return (
              <Link
                key={option.code}
                href={switchLocale(option.code)}
                scroll={false}
                role="menuitem"
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  setPinned(false);
                  closeMenu();
                  onNavigate?.();
                }}
                className="flex min-h-11 items-center gap-3 px-3 text-sm font-medium text-ink transition-ui hover:bg-primary/5 focus-visible:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-bg text-[17px]"
                  aria-hidden="true"
                >
                  {option.flag}
                </span>
                <span className="flex-1">{option.label}</span>
                <span className="text-xs font-bold text-ink/65">
                  {option.code.toUpperCase()}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

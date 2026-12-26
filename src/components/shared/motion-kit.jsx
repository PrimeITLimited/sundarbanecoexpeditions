"use client";

import { Fragment, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";
import { whenSiteReady } from "@/lib/siteReady";

export const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const ALWAYS = "(min-width: 0px)";
export const DESKTOP = "(min-width: 1024px)";
export const MOBILE = "(max-width: 1023.98px)";
export const POINTER =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

/* ---------------- small components ---------------- */

export function ArrowIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cx("h-5 w-5 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Star({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" />
    </svg>
  );
}

export function Roll({ children }) {
  return (
    <span className="footer-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

export function Rings({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 30"
      className={cx("h-10 w-16 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle
        data-ring
        cx="15"
        cy="15"
        r="13.5"
        pathLength="1"
        strokeDasharray="1"
      />
      <circle
        data-ring
        cx="33"
        cy="15"
        r="13.5"
        pathLength="1"
        strokeDasharray="1"
      />
    </svg>
  );
}

export function Words({ text, attr = "data-word" }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          {...{ [attr]: "" }}
          className="inline-block origin-bottom-left will-change-transform"
        >
          {word}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

/* variant: "blue" (default) | "lime" | "light" (white, for dark backgrounds) */
export function BookButton({ href, children, variant = "blue", className }) {
  return (
    <Link
      href={href}
      className={cx(
        "intro-book-button",
        variant !== "lime" && "intro-book-button--blue",
        variant === "light" &&
          "intro-book-button--light focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
        focusRing,
        className,
      )}
    >
      <span className="intro-book-button__label">
        <span className="intro-book-button__text intro-book-button__text--out">
          {children}
        </span>
        <span
          className="intro-book-button__text intro-book-button__text--in"
          aria-hidden="true"
        >
          {children}
        </span>
      </span>
      <span className="intro-book-button__chip" aria-hidden="true">
        <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--out" />
        <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--in" />
      </span>
    </Link>
  );
}

/* ---------------- intro helpers (add to a timeline) ---------------- */

export function countTween(el, locale, duration = 1.2) {
  const decimals = Number(el.dataset.decimals || 0);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const state = { v: 0 };
  el.textContent = prefix + format.format(0) + suffix;
  return gsap.to(state, {
    v: Number(el.dataset.count),
    duration,
    ease: "power2.out",
    onUpdate: () => {
      el.textContent = prefix + format.format(state.v) + suffix;
    },
  });
}

const INSET = {
  bottom: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  top: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
  left: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
  right: ["inset(0% 0% 0% 100%)", "inset(0% 0% 0% 0%)"],
};

/* Image wipe + inner zoom. `from` = the edge the image grows from. */
export function wipe(tl, frame, img, from, m, at = 0, speed = 1) {
  const [a, b] = INSET[from];
  tl.fromTo(
    frame,
    { clipPath: a },
    {
      clipPath: b,
      duration: m.reveal * 1.4 * speed,
      ease: "power4.out",
      clearProps: "clipPath",
    },
    at,
  );
  if (img) {
    tl.fromTo(
      img,
      { scale: 1.4 },
      { scale: 1, duration: m.reveal * 2.2 * speed, ease: "power3.out" },
      at,
    );
  }
}

export function wordsRise(tl, words, m, at = 0, stagger) {
  tl.fromTo(
    words,
    { yPercent: 125, rotate: 4 },
    {
      yPercent: 0,
      rotate: 0,
      duration: m.reveal,
      ease: EASE.out,
      stagger: stagger ?? m.stagger * 1.2,
    },
    at,
  );
}

export function fadeUp(tl, targets, m, at = 0, { stagger = 0.08, y = 28 } = {}) {
  tl.fromTo(
    targets,
    { autoAlpha: 0, y },
    {
      autoAlpha: 1,
      y: 0,
      duration: m.slide,
      ease: EASE.out,
      stagger,
      clearProps: "opacity,visibility,transform",
    },
    at,
  );
}

export function drawRings(tl, rings, m, at = 0.3) {
  tl.fromTo(
    rings,
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 1, ease: "power2.inOut", stagger: 0.2 },
    at,
  );
  const drift = rings.map((ring, i) =>
    gsap.to(ring, {
      x: i === 0 ? 4 : -4,
      duration: 2.6,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      paused: true,
    }),
  );
  tl.add(() => drift.forEach((d) => d.play()));
}

/* Idle float, started once the timeline reaches its end. */
export function floatLoop(tl, el, y = -10) {
  const loop = gsap.to(el, {
    y,
    duration: 3.4,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    paused: true,
  });
  tl.add(() => loop.play());
}

/* ---------------- live (ambient) helpers ---------------- */

/* Words go from dim to solid as you scroll. */
export function dimFill(
  root,
  trigger,
  { start = "top 85%", end = "top 35%", selector = "[data-word]" } = {},
) {
  if (!root || !trigger || !root.isConnected) return;

  const targets = gsap.utils.toArray(selector, root);
  if (!targets.length) return;

  gsap.delayedCall(0, () => {
    if (!root.isConnected || !trigger.isConnected) return;
    gsap.fromTo(
      targets,
      { opacity: 0.18 },
      {
        opacity: 1,
        ease: "none",
        duration: 0.3,
        stagger: 0.1,
        scrollTrigger: { trigger, start, end, scrub: true },
      },
    );
  });
}

export function driftBlobs(root) {
  gsap.utils.toArray("[data-blob]", root).forEach((el, i) =>
    gsap.to(el, {
      x: i === 0 ? 60 : -50,
      y: i === 0 ? 30 : -36,
      scale: 1.15,
      duration: 9 + i * 3,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    }),
  );
}

/* Images drift inside their frames while the page scrolls. */
export function scrollParallax(root, amount = 5) {
  if (!root?.isConnected) return;

  gsap.utils.toArray("[data-parallax]", root).forEach((el) => {
    const trigger = el.parentElement;
    if (!el.isConnected || !trigger?.isConnected) return;

    gsap.fromTo(
      el,
      { yPercent: -amount },
      {
        yPercent: amount,
        ease: "none",
        scrollTrigger: {
          trigger,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });
}

/* Desktop pointer: layers shift with the mouse, [data-magnet] items lean toward it. */
export function pointerFx(root, layers = [], magnet = true) {
  const cleanups = [];

  const items = layers.map(({ el, depth }) => ({
    depth,
    x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
    y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
  }));

  if (items.length) {
    const move = (e) => {
      const r = root.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      items.forEach((it) => {
        it.x(nx * it.depth * 2);
        it.y(ny * it.depth * 2);
      });
    };
    const leave = () =>
      items.forEach((it) => {
        it.x(0);
        it.y(0);
      });
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    });
  }

  if (magnet) {
    gsap.utils.toArray("[data-magnet]", root).forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.28);
        y((e.clientY - (r.top + r.height / 2)) * 0.4);
      };
      const leave = () => {
        x(0);
        y(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      });
    });
  }

  return () => cleanups.forEach((fn) => fn());
}

/* 3D tilt toward the cursor. Pass elements that are NOT revealed by the intro. */
export function tiltCards(els, max = 7) {
  const cleanups = els.map((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * max);
      rx(-((e.clientY - r.top) / r.height - 0.5) * max);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  });
  return () => cleanups.forEach((fn) => fn());
}

/* ---------------- the hook every section uses ---------------- */

export function useSectionMotion(rootRef, locale, setup) {
  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    let cancelled = false;
    let cleanup = () => {};

    const run = () => {
      if (cancelled) return;
      registerGsapPlugins();

      const m = getMotion();
      const $ = (selector) => gsap.utils.toArray(selector, root);
      const one = (selector) => root.querySelector(selector);

      const counters = $("[data-count]");
      const finals = counters.map((el) => el.textContent);

      const mm = gsap.matchMedia();
      const scrollTl = (trigger, start = "top 80%") =>
        gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

      setup({ root, m, $, one, mm, scrollTl, locale });

      cleanup = () => {
        mm.revert();
        counters.forEach((el, i) => {
          el.textContent = finals[i];
        });
      };
    };

    // During the first-load loader this waits; on later navigations it runs at once.
    const off = whenSiteReady(run);

    return () => {
      cancelled = true;
      off();
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);
}

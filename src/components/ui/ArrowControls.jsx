"use client";

/*
 * Reusable prev / next arrow buttons.
 *
 *   import ArrowButton, { ArrowControls } from "@/components/ui/ArrowButton";
 *
 *   <ArrowControls onPrev={prev} onNext={next} prevLabel="Previous" nextLabel="Next" />
 *   <ArrowButton direction="next" label="Next" onClick={next} />
 *
 * What it does
 *  - Hover: a circle of the primary colour grows out of the exact point where
 *    the cursor entered, and shrinks back towards the point where it left.
 *    (Touch: the fill follows the tap point. Keyboard focus: fills from the centre.)
 *  - Click: the arrow flies out in its own direction and glides back in.
 *  - Only opacity + transforms are animated, so layout and scroll are never touched.
 *  - Respects prefers-reduced-motion (falls back to a plain colour change).
 *
 * Props
 *  direction  "next" | "prev"           (default "next")
 *  label      accessible name           (aria-label)
 *  sizeClass  Tailwind size classes     (default: responsive 3.5rem-ish)
 *  className  extra classes
 *  ...rest    any button prop (data-*, id, onKeyDown, ...)
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const DEFAULT_SIZE =
  "h-[clamp(3.25rem,7.5svh,4.75rem)] w-[clamp(3.5rem,8svh,5rem)]";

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

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export default function ArrowButton({
  direction = "next",
  onClick,
  disabled,
  label,
  className,
  sizeClass = DEFAULT_SIZE,
  ...rest
}) {
  const btnRef = useRef(null);
  const fillRef = useRef(null);
  const arrowRef = useRef(null);
  /* Current circle: centre (cx, cy), full radius R, and the running tween. */
  const circle = useRef({ cx: 0, cy: 0, R: 0, tween: null });

  const isPrev = direction === "prev";
  const dir = isPrev ? -1 : 1;

  useIsoLayoutEffect(() => {
    gsap.set(fillRef.current, { scale: 0 });
    const c = circle.current;
    return () => {
      c.tween?.kill();
    };
  }, []);

  /* Where the pointer is, relative to the button (centre when it is a keyboard event). */
  const pointOf = (e) => {
    const r = btnRef.current.getBoundingClientRect();
    if (!e || typeof e.clientX !== "number" || (e.clientX === 0 && e.clientY === 0)) {
      return { x: r.width / 2, y: r.height / 2, w: r.width, h: r.height };
    }
    return {
      x: clamp(e.clientX - r.left, 0, r.width),
      y: clamp(e.clientY - r.top, 0, r.height),
      w: r.width,
      h: r.height,
    };
  };

  const grow = (e) => {
    if (reduced() || disabled) return;
    const f = fillRef.current;
    const c = circle.current;
    const { x, y, w, h } = pointOf(e);
    const R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    /* Keep whatever is already visible, so re-entering mid-shrink never flashes. */
    const visible = c.R * (Number(gsap.getProperty(f, "scale")) || 0);
    c.tween?.kill();
    Object.assign(c, { cx: x, cy: y, R });
    gsap.set(f, {
      width: R * 2,
      height: R * 2,
      x: x - R,
      y: y - R,
      scale: visible / R,
    });
    c.tween = gsap.to(f, { scale: 1, duration: 0.55, ease: "power3.out" });
  };

  const shrink = (e) => {
    if (reduced()) return;
    const f = fillRef.current;
    const c = circle.current;
    if (!c.R) return;
    const { x: ox, y: oy } = pointOf(e);
    const s0 = Number(gsap.getProperty(f, "scale")) || 0;
    const from = { x: c.cx, y: c.cy };
    const t = { p: 0 };
    c.tween?.kill();
    /* Scale about the exit point: the circle collapses towards where the cursor left. */
    c.tween = gsap.to(t, {
      p: 1,
      duration: 0.42,
      ease: "power3.inOut",
      onUpdate: () => {
        const k = 1 - t.p;
        c.cx = ox + (from.x - ox) * k;
        c.cy = oy + (from.y - oy) * k;
        gsap.set(f, { x: c.cx - c.R, y: c.cy - c.R, scale: s0 * k });
      },
    });
  };

  const nudge = () => {
    const el = arrowRef.current;
    if (!el || reduced()) return;
    gsap.killTweensOf(el);
    gsap
      .timeline()
      .to(el, {
        xPercent: dir * 120,
        autoAlpha: 0,
        duration: 0.14,
        ease: "power2.in",
      })
      .fromTo(
        el,
        { xPercent: -dir * 120, autoAlpha: 0 },
        {
          xPercent: 0,
          autoAlpha: 1,
          duration: 0.32,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
        },
      );
  };

  return (
    <button
      ref={btnRef}
      type="button"
      disabled={disabled}
      aria-label={label}
      onClick={(e) => {
        nudge();
        onClick?.(e);
      }}
      onPointerEnter={grow}
      onPointerLeave={shrink}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) grow(null);
      }}
      onBlur={() => shrink(null)}
      className={cx(
        "group relative isolate grid place-items-center overflow-hidden rounded-banner border border-ink/25 bg-surface text-ink",
        "transition-[transform,border-color] duration-200 hover:border-primary active:scale-95",
        "motion-reduce:hover:bg-primary",
        "disabled:pointer-events-none disabled:opacity-40",
        sizeClass,
        focusRing,
        className,
      )}
      {...rest}
    >
      {/* The colour that grows out of the cursor. Sits behind the arrow. */}
      <span
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full bg-primary will-change-transform"
      />
      <span
        ref={arrowRef}
        className="grid place-items-center transition-colors duration-500 group-hover:text-on-primary group-focus-visible:text-on-primary"
      >
        <ArrowIcon
          className={cx(
            "transition-transform duration-300",
            isPrev
              ? "rotate-180 group-hover:-translate-x-1"
              : "group-hover:translate-x-1",
          )}
        />
      </span>
    </button>
  );
}

/* A ready-made prev + next pair. */
export function ArrowControls({
  onPrev,
  onNext,
  disabled,
  prevLabel = "Previous",
  nextLabel = "Next",
  sizeClass,
  className,
  buttonProps,
}) {
  return (
    <div className={cx("flex gap-3", className)}>
      <ArrowButton
        direction="prev"
        label={prevLabel}
        onClick={onPrev}
        disabled={disabled}
        sizeClass={sizeClass}
        {...buttonProps}
      />
      <ArrowButton
        direction="next"
        label={nextLabel}
        onClick={onNext}
        disabled={disabled}
        sizeClass={sizeClass}
        {...buttonProps}
      />
    </div>
  );
}

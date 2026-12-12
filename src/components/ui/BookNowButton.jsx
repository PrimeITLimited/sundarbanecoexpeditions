"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FiArrowRight } from "react-icons/fi";

gsap.registerPlugin(useGSAP);

// Your theme tokens. The hex values are only used if a token is missing.
const PRIMARY = "var(--color-primary, #1677ff)";
const INK = "var(--color-ink, #0b0b0b)";

// Ink droplets thrown ahead of the main pool: [x, y, radius, delay]
const DROPS = [
  [62, -14, 13, 0],
  [-54, 12, 12, 0.05],
  [96, 16, 10, 0.12],
  [-90, -16, 9, 0.18],
  [34, 28, 11, 0.08],
  [-28, -30, 10, 0.02],
  [138, -8, 8, 0.24],
  [-132, 6, 8, 0.28],
];

// Splits by visible character, so emoji and scripts like Bangla stay intact
const splitText = (text) =>
  Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (part) => part.segment
  );

export default function BookNowButton({
  text = "Book now",
  href,
  className = "",
  duration = 0.8,
  ease = "expo.inOut",
  icon: Icon = FiArrowRight,
  type = "button",
  variant = "default",
  ...props
}) {
  const root = useRef(null);
  const box = useRef(null);
  const label = useRef(null);
  const gooId = `ink-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useGSAP(
    () => {
      const el = root.current;
      const select = gsap.utils.selector(root);
      const [bleed] = select("[data-bleed]");
      const [pool] = select("[data-pool]");
      const drops = select("[data-drop]");

      // Move the box to the inner right edge, including stretched buttons
      const boxX = () => {
        const s = getComputedStyle(el);
        return (
          el.clientWidth -
          box.current.offsetWidth -
          parseFloat(s.paddingLeft) -
          parseFloat(s.paddingRight)
        );
      };

      // Label moves left so its spacing ends up mirrored
      const labelX = () => {
        const s = getComputedStyle(label.current);
        return -(
          box.current.offsetWidth +
          parseFloat(s.paddingLeft) -
          parseFloat(s.paddingRight)
        );
      };

      // ---- Ink drawing -------------------------------------------------
      const ink = { pool: 0, bleed: 0, drops: 0 };
      const origin = { x: 32, y: 32 };
      const clamp = gsap.utils.clamp(0, 1);
      const fling = gsap.parseEase("power3.out");

      const circle = (node, x, y, r) => {
        node.setAttribute("cx", x);
        node.setAttribute("cy", y);
        node.setAttribute("r", Math.max(0, r));
      };

      const draw = () => {
        const { x, y } = origin;
        // Distance to the farthest corner, so the pool covers everything
        const full =
          Math.hypot(
            Math.max(x, el.offsetWidth - x),
            Math.max(y, el.offsetHeight - y)
          ) + 24;

        circle(pool, x, y, ink.pool * full);
        circle(bleed, x, y, ink.bleed * full);

        drops.forEach((node, i) => {
          const [dx, dy, r, delay] = DROPS[i];
          const t = fling(clamp((ink.drops - delay) / (1 - delay)));
          circle(node, x + dx * t, y + dy * t, r * t);
        });
      };

      const setOrigin = (event) => {
        const rect = el.getBoundingClientRect();
        origin.x = event.clientX - rect.left;
        origin.y = event.clientY - rect.top;
      };

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const magnetic = window.matchMedia(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      );
      const magnetX = gsap.quickTo(el, "x", {
        duration: 0.18,
        ease: "power3.out",
      });
      const magnetY = gsap.quickTo(el, "y", {
        duration: 0.18,
        ease: "power3.out",
      });
      const onPointerMove = (event) => {
        if (!magnetic.matches || motion.matches) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2 - gsap.getProperty(el, "x");
        const centerY = rect.top + rect.height / 2 - gsap.getProperty(el, "y");
        magnetX((event.clientX - centerX) * 0.28);
        magnetY((event.clientY - centerY) * 0.4);
      };

      // ---- Timeline ----------------------------------------------------
      const tl = gsap
        .timeline({
          paused: true,
          defaults: { duration, ease },
          onUpdate: draw,
        })
        .to(box.current, { x: boxX, force3D: true }, 0)
        .to(label.current, { x: labelX, force3D: true }, 0);

      // Droplets splash first, a faint bleed follows, then the solid pool
      tl.to(ink, { drops: 1, duration: duration * 0.7, ease: "none" }, 0)
        .to(ink, { bleed: 1, duration: duration * 0.8, ease: "power2.inOut" }, 0)
        .to(
          ink,
          { pool: 1, duration: duration * 0.9, ease: "power2.inOut" },
          duration * 0.1
        )
        // Seals the edges with solid ink once the pool has covered them
        .fromTo(
          select("[data-seal]"),
          { opacity: 0 },
          { opacity: 1, duration: duration * 0.15, ease: "none" },
          duration * 0.85
        );

      // White box stretches mid-flight, then settles
      tl.to(
        box.current,
        {
          keyframes: { scaleX: [1, 1.3, 1], easeEach: "sine.inOut" },
          duration,
          ease: "none",
        },
        0
      );

      // Arrow flies out to the right while a new one arrives from the left
      tl.to(
        select("[data-arrow]"),
        { xPercent: 250, duration: duration * 0.8, ease: "back.inOut(1.6)" },
        duration * 0.15
      );

      // Letters roll over one after another
      tl.to(
        select("[data-letter]"),
        {
          yPercent: -100,
          duration: duration * 0.6,
          ease: "power4.inOut",
          stagger: { amount: duration * 0.35 },
        },
        duration * 0.1
      );

      draw();

      // ---- Events ------------------------------------------------------
      let hover = false;
      let focus = false;

      const update = () => {
        const active = hover || focus;
        if (motion.matches) tl.pause().progress(active ? 1 : 0);
        else if (active) tl.play();
        else tl.reverse();
        draw();
      };

      const listeners = {
        pointerenter: (e) => {
          // Ink starts where the cursor came in
          if (tl.progress() === 0) setOrigin(e);
          hover = true;
          update();
        },
        pointerleave: (e) => {
          // Fully covered, so the drain point can move to the exit unseen
          if (tl.progress() === 1) setOrigin(e);
          hover = false;
          magnetX(0);
          magnetY(0);
          update();
        },
        pointercancel: () => {
          hover = false;
          magnetX(0);
          magnetY(0);
          update();
        },
        focus: () => {
          focus = el.matches(":focus-visible");
          if (focus && tl.progress() === 0) {
            origin.x = origin.y = el.offsetHeight / 2;
          }
          update();
        },
        blur: () => {
          focus = false;
          update();
        },
      };

      el.addEventListener("pointermove", onPointerMove);
      Object.entries(listeners).forEach(([name, fn]) =>
        el.addEventListener(name, fn)
      );

      // Re-measure when the size changes (web fonts, breakpoints, new text)
      const observer = new ResizeObserver(() => {
        const progress = tl.progress();
        tl.progress(0).invalidate().progress(progress);
        draw();
      });
      observer.observe(el);
      observer.observe(label.current);
      observer.observe(box.current);

      return () => {
        observer.disconnect();
        el.removeEventListener("pointermove", onPointerMove);
        Object.entries(listeners).forEach(([name, fn]) =>
          el.removeEventListener(name, fn)
        );
      };
    },
    {
      scope: root,
      dependencies: [duration, ease, text, Boolean(href)],
      revertOnUpdate: true,
    }
  );

  const Component = href ? Link : "button";

  return (
    <Component
      {...props}
      {...(href ? { href } : { type })}
      ref={root}
      data-variant={variant}
      style={{
        backgroundColor: `var(--book-now-background, ${PRIMARY})`,
        ...props.style,
      }}
      className={`book-now-button relative isolate inline-flex cursor-pointer select-none rounded-[18px] p-1.5 text-[var(--book-now-text,var(--color-on-primary,#fff))] outline-none transition-colors duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#1677ff)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 ${className}`}
    >
      {/* Ink layer: above the blue, below the content */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 isolate overflow-hidden rounded-[inherit]"
      >
        <svg className="absolute inset-0 size-full">
          {/* Blur + alpha threshold melts the circles into one liquid shape */}
          <filter
            id={gooId}
            x="-20%"
            y="-50%"
            width="140%"
            height="200%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
          </filter>
          <g opacity="0.4">
            <g
              filter={`url(#${gooId})`}
              style={{ fill: `var(--book-now-ink, ${INK})` }}
            >
              <circle data-bleed r="0" />
            </g>
          </g>
          <g
            filter={`url(#${gooId})`}
            style={{ fill: `var(--book-now-ink, ${INK})` }}
          >
            <circle data-pool r="0" />
            {DROPS.map((_, i) => (
              <circle key={i} data-drop r="0" />
            ))}
          </g>
        </svg>
        <span
          data-seal
          className="absolute inset-0 opacity-0"
          style={{ backgroundColor: `var(--book-now-ink, ${INK})` }}
        />
      </span>

      <span className="flex items-center">
        <span
          ref={box}
          aria-hidden="true"
          className="relative z-10 flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-[var(--book-now-icon-background,#fff)] text-[var(--book-now-icon-color,var(--color-ink,#0b0b0b))] transition-colors duration-200"
        >
          <span data-arrow className="relative block">
            <Icon className="block size-6" />
            {/* Second arrow waits outside the box, on the left */}
            <Icon className="absolute right-[250%] top-0 size-6" />
          </span>
        </span>
        <span
          ref={label}
          className="whitespace-nowrap pl-14 pr-5 text-lg font-semibold"
        >
          <span className="sr-only">{text}</span>
          <span aria-hidden="true" className="flex">
            {splitText(text).map((letter, i) => (
              <span
                key={i}
                className="relative block h-[1.4em] overflow-hidden whitespace-pre leading-[1.4]"
              >
                <span data-letter className="relative block">
                  {letter}
                  <span className="absolute left-0 top-full">{letter}</span>
                </span>
              </span>
            ))}
          </span>
        </span>
      </span>
    </Component>
  );
}

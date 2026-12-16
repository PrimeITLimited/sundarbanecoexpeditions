"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { FaArrowUp } from "react-icons/fa";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const SHOW_AFTER_PX = 240;

export default function BackToTop() {
  const rootRef = useRef(null);
  const btnRef = useRef(null);
  const ringRef = useRef(null);
  const haloRef = useRef(null);
  const orbitRef = useRef(null);
  const fillRef = useRef(null);
  const rippleRef = useRef(null);
  const arrowOutRef = useRef(null);
  const arrowInRef = useRef(null);

  const [visible, setVisible] = useState(false);

  const visibleRef = useRef(false);
  const wasVisibleRef = useRef(false);

  /* ---- Live scroll progress & page-length tracking ---- */
  useEffect(() => {
    registerGsapPlugins();
    const ring = ringRef.current;
    if (!ring) return;

    const m = getMotion();
    const setRing = reduced()
      ? (val) => {
          ring.style.strokeDashoffset = String(val);
        }
      : gsap.quickTo(ring, "strokeDashoffset", {
          duration: m.exit * 1.15,
          ease: EASE.out,
        });

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const scrollRange =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollRange > 0 ? Math.min(1, Math.max(0, scrollTop / scrollRange)) : 0;

      setRing(100 - progress * 100);

      const nextVisible = scrollTop > SHOW_AFTER_PX;
      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible;
        setVisible(nextVisible);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    ro?.observe(document.documentElement);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro?.disconnect();
    };
  }, []);

  /* ---- Initial hidden state + live ambient loops + desktop magnetic lean ---- */
  useGSAP(
    () => {
      const root = rootRef.current;
      const btn = btnRef.current;
      const halo = haloRef.current;
      const orbit = orbitRef.current;
      const fill = fillRef.current;
      const ripple = rippleRef.current;
      const arrowIn = arrowInRef.current;
      if (!root || !btn) return;

      const reduceMotion = reduced();

      gsap.set(root, {
        autoAlpha: visibleRef.current ? 1 : 0,
        y: visibleRef.current ? 0 : 18,
        scale: visibleRef.current ? 1 : 0.84,
      });

      if (fill) gsap.set(fill, { yPercent: 105 });
      if (arrowIn) gsap.set(arrowIn, { yPercent: 160 });
      if (ripple) gsap.set(ripple, { autoAlpha: 0, scale: 0.9 });

      if (reduceMotion) return;

      const haloTween = halo
        ? gsap.to(halo, {
            scale: 1.24,
            opacity: 0.55,
            duration: 2.6,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          })
        : null;

      const orbitTween = orbit
        ? gsap.to(orbit, {
            rotation: "+=360",
            duration: 22,
            ease: "none",
            repeat: -1,
          })
        : null;

      const magnetic = window.matchMedia(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      );
      const magnetX = gsap.quickTo(btn, "x", {
        duration: 0.35,
        ease: EASE.out,
      });
      const magnetY = gsap.quickTo(btn, "y", {
        duration: 0.35,
        ease: EASE.out,
      });

      const onMove = (event) => {
        if (!magnetic.matches) return;
        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2 - gsap.getProperty(btn, "x");
        const cy = r.top + r.height / 2 - gsap.getProperty(btn, "y");
        magnetX((event.clientX - cx) * 0.25);
        magnetY((event.clientY - cy) * 0.25);
      };

      const onLeave = () => {
        magnetX(0);
        magnetY(0);
      };

      btn.addEventListener("pointermove", onMove);
      btn.addEventListener("pointerleave", onLeave);

      return () => {
        haloTween?.kill();
        orbitTween?.kill();
        btn.removeEventListener("pointermove", onMove);
        btn.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: rootRef },
  );

  /* ---- Entrance / exit animation when crossing scroll threshold ---- */
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const m = getMotion();
      gsap.killTweensOf(root);

      if (reduced()) {
        gsap.set(root, {
          autoAlpha: visible ? 1 : 0,
          y: 0,
          scale: 1,
        });
        wasVisibleRef.current = visible;
        return;
      }

      if (visible && !wasVisibleRef.current) {
        gsap.fromTo(
          root,
          { autoAlpha: 0, y: 18, scale: 0.82 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: m.slide,
            ease: "back.out(1.8)",
          },
        );
      } else if (!visible && wasVisibleRef.current) {
        gsap.to(root, {
          autoAlpha: 0,
          y: 14,
          scale: 0.86,
          duration: m.exit,
          ease: EASE.in,
          onComplete: () => {
            if (fillRef.current) gsap.set(fillRef.current, { yPercent: 105 });
            if (arrowOutRef.current) gsap.set(arrowOutRef.current, { yPercent: 0 });
            if (arrowInRef.current) gsap.set(arrowInRef.current, { yPercent: 160 });
            if (btnRef.current) {
              gsap.set(btnRef.current, {
                scale: 1,
                y: 0,
                color: "var(--color-primary)",
              });
            }
          },
        });
      }

      wasVisibleRef.current = visible;
    },
    { dependencies: [visible], scope: rootRef },
  );

  /* ---- Hover & focus animations ---- */
  const animateHoverIn = useCallback(() => {
    const btn = btnRef.current;
    const fill = fillRef.current;
    const arrowOut = arrowOutRef.current;
    const arrowIn = arrowInRef.current;
    if (!btn) return;

    const m = getMotion();
    gsap.killTweensOf([btn, fill, arrowOut, arrowIn]);

    if (reduced()) {
      gsap.set(fill, { yPercent: 0 });
      gsap.set(btn, { color: "var(--color-on-primary)" });
      return;
    }

    gsap
      .timeline({ defaults: { ease: EASE.out } })
      .to(btn, {
        scale: 1.07,
        color: "var(--color-on-primary)",
        duration: m.enter * 0.85,
      })
      .to(fill, { yPercent: 0, duration: m.slide * 0.85, ease: "expo.out" }, 0)
      .to(arrowOut, { yPercent: -160, duration: m.enter * 0.75 }, 0)
      .fromTo(
        arrowIn,
        { yPercent: 160 },
        { yPercent: 0, duration: m.slide * 0.85, ease: "back.out(1.6)" },
        0.04,
      );
  }, []);

  const animateHoverOut = useCallback(() => {
    const btn = btnRef.current;
    const fill = fillRef.current;
    const arrowOut = arrowOutRef.current;
    const arrowIn = arrowInRef.current;
    if (!btn) return;

    const m = getMotion();
    gsap.killTweensOf([btn, fill, arrowOut, arrowIn]);

    if (reduced()) {
      gsap.set(fill, { yPercent: 105 });
      gsap.set(btn, { color: "var(--color-primary)" });
      return;
    }

    gsap
      .timeline({ defaults: { ease: EASE.in } })
      .to(btn, {
        scale: 1,
        color: "var(--color-primary)",
        duration: m.exit * 1.1,
      })
      .to(fill, { yPercent: 105, duration: m.exit * 1.15 }, 0)
      .to(arrowIn, { yPercent: 160, duration: m.exit }, 0)
      .to(arrowOut, { yPercent: 0, duration: m.enter * 0.75, ease: EASE.out }, 0.03);
  }, []);

  /* ---- Click launch + ripple + smooth scroll to top ---- */
  const handleClick = useCallback(() => {
    const btn = btnRef.current;
    const ripple = rippleRef.current;
    const arrowOut = arrowOutRef.current;
    const arrowIn = arrowInRef.current;

    if (!reduced() && btn) {
      const m = getMotion();
      gsap.killTweensOf([ripple]);

      gsap
        .timeline()
        .to(btn, { scale: 0.9, duration: 0.1, ease: "power2.in" })
        .to(btn, {
          y: -5,
          scale: 1.08,
          duration: 0.24,
          ease: "back.out(2.2)",
        })
        .to(btn, { y: 0, scale: 1, duration: m.enter, ease: EASE.out });

      if (ripple) {
        gsap.fromTo(
          ripple,
          { autoAlpha: 0.65, scale: 0.95 },
          {
            autoAlpha: 0,
            scale: 1.85,
            duration: m.reveal * 0.75,
            ease: "power2.out",
          },
        );
      }

      const activeArrow =
        arrowIn && gsap.getProperty(arrowIn, "yPercent") === 0
          ? arrowIn
          : arrowOut;
      if (activeArrow) {
        gsap
          .timeline()
          .to(activeArrow, { yPercent: -170, duration: 0.2, ease: "power2.in" })
          .fromTo(
            activeArrow,
            { yPercent: 170 },
            { yPercent: 0, duration: 0.36, ease: "back.out(1.8)" },
          );
      }
    }

    window.scrollTo({
      top: 0,
      behavior: reduced() ? "auto" : "smooth",
    });
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden={!visible}
      className={cx(
        "fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))_+_5.75rem)] right-4 z-[55] opacity-0 md:bottom-[122px] md:right-6",
        visible ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      {/* Ambient pulsing glow */}
      <span
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-full bg-primary/20 opacity-25 blur-md"
      />

      {/* Click shockwave ripple */}
      <span
        ref={rippleRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary opacity-0"
      />

      <button
        ref={btnRef}
        type="button"
        tabIndex={visible ? 0 : -1}
        aria-label="Back to top"
        onClick={handleClick}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") animateHoverIn();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") animateHoverOut();
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) animateHoverIn();
        }}
        onBlur={animateHoverOut}
        className={cx(
          "relative grid h-11 w-11 place-items-center rounded-full bg-surface text-primary shadow-card sm:h-12 sm:w-12 lg:h-13 lg:w-13",
          focusRing,
          "focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        )}
      >
        {/* Clipped rising green fill on hover/focus */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] overflow-hidden rounded-full"
        >
          <span
            ref={fillRef}
            className="block h-full w-full rounded-full bg-primary"
          />
        </span>

        {/* Rotating subtle outer accent orbit */}
        <svg
          ref={orbitRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] fill-none stroke-accent/45"
          viewBox="0 0 56 56"
        >
          <circle
            cx="28"
            cy="28"
            r="26.5"
            strokeWidth="1"
            strokeDasharray="2.5 5.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Scroll-progress circular border */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 52 52"
        >
          <circle
            cx="26"
            cy="26"
            r="23.5"
            fill="none"
            stroke="color-mix(in srgb, var(--color-ink) 14%, transparent)"
            strokeWidth="2.25"
          />
          <circle
            ref={ringRef}
            cx="26"
            cy="26"
            r="23.5"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset="100"
          />
        </svg>

        {/* Arrow pair for vertical launch swap */}
        <span
          aria-hidden="true"
          className="relative z-10 grid h-5 w-5 place-items-center overflow-hidden"
        >
          <span ref={arrowOutRef} className="col-start-1 row-start-1 block">
            <FaArrowUp className="text-sm sm:text-base" />
          </span>
          <span ref={arrowInRef} className="col-start-1 row-start-1 block">
            <FaArrowUp className="text-sm sm:text-base" />
          </span>
        </span>
      </button>
    </div>
  );
}

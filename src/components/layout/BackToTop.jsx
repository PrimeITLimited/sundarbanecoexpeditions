"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { FaArrowUp, FaWhatsapp } from "react-icons/fa";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const SHOW_AFTER_PX = 240;

export default function BackToTop({ whatsapp }) {
  const stackRef = useRef(null);

  // Back to Top refs
  const topWrapRef = useRef(null);
  const btnRef = useRef(null);
  const ringRef = useRef(null);
  const haloRef = useRef(null);
  const orbitRef = useRef(null);
  const fillRef = useRef(null);
  const rippleOneRef = useRef(null);
  const rippleTwoRef = useRef(null);
  const arrowOutRef = useRef(null);
  const arrowInRef = useRef(null);

  // WhatsApp refs
  const waBtnRef = useRef(null);
  const waIconRef = useRef(null);
  const waPulseRef = useRef(null);
  const waRippleRef = useRef(null);

  const [visible, setVisible] = useState(false);

  const visibleRef = useRef(false);
  const wasVisibleRef = useRef(false);
  const isHoveredRef = useRef(false);
  const orbitTweenRef = useRef(null);

  const waHref = whatsapp?.href || null;
  const waAriaLabel =
    whatsapp?.value && whatsapp?.label
      ? `${whatsapp.label}: ${whatsapp.value}`
      : whatsapp?.label || whatsapp?.value || "Chat on WhatsApp";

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

  /* ---- Initial states + ambient loops + desktop magnetic lean ---- */
  useGSAP(
    () => {
      const topWrap = topWrapRef.current;
      const btn = btnRef.current;
      const halo = haloRef.current;
      const orbit = orbitRef.current;
      const fill = fillRef.current;
      const r1 = rippleOneRef.current;
      const r2 = rippleTwoRef.current;
      const arrowOut = arrowOutRef.current;
      const arrowIn = arrowInRef.current;

      const waBtn = waBtnRef.current;
      const waPulse = waPulseRef.current;
      const waRipple = waRippleRef.current;

      if (topWrap) {
        gsap.set(topWrap, {
          autoAlpha: visibleRef.current ? 1 : 0,
          y: visibleRef.current ? 0 : 16,
          scale: visibleRef.current ? 1 : 0.82,
        });
      }

      if (fill) gsap.set(fill, { yPercent: 105 });
      if (arrowOut) gsap.set(arrowOut, { yPercent: 0 });
      if (arrowIn) gsap.set(arrowIn, { yPercent: 160 });
      if (r1) gsap.set(r1, { autoAlpha: 0, scale: 0.92 });
      if (r2) gsap.set(r2, { autoAlpha: 0, scale: 0.92 });
      if (waRipple) gsap.set(waRipple, { autoAlpha: 0, scale: 0.92 });

      if (reduced()) return;

      const cleanups = [];

      // Back to Top ambient glow + orbit
      const haloTween = halo
        ? gsap.to(halo, {
            scale: 1.24,
            opacity: 0.5,
            duration: 2.6,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          })
        : null;

      const orbitTween = orbit
        ? gsap.to(orbit, {
            rotation: "+=360",
            duration: 20,
            ease: "none",
            repeat: -1,
          })
        : null;

      orbitTweenRef.current = orbitTween;

      // WhatsApp subtle sonar ring pulse
      const waPulseTween = waPulse
        ? gsap.fromTo(
            waPulse,
            { scale: 1, autoAlpha: 0.45 },
            {
              scale: 1.72,
              autoAlpha: 0,
              duration: 2.4,
              ease: "power2.out",
              repeat: -1,
              repeatDelay: 0.9,
            },
          )
        : null;

      // Shared desktop magnetic helper
      const magnetic = window.matchMedia(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      );

      const attachMagnet = (el, strength = 0.28) => {
        if (!el) return;
        const magnetX = gsap.quickTo(el, "x", {
          duration: 0.35,
          ease: EASE.out,
        });
        const magnetY = gsap.quickTo(el, "y", {
          duration: 0.35,
          ease: EASE.out,
        });
        const onMove = (event) => {
          if (!magnetic.matches) return;
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2 - gsap.getProperty(el, "x");
          const cy = r.top + r.height / 2 - gsap.getProperty(el, "y");
          magnetX((event.clientX - cx) * strength);
          magnetY((event.clientY - cy) * strength);
        };
        const onLeave = () => {
          magnetX(0);
          magnetY(0);
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        });
      };

      attachMagnet(btn, 0.28);
      attachMagnet(waBtn, 0.26);

      return () => {
        haloTween?.kill();
        orbitTween?.kill();
        waPulseTween?.kill();
        orbitTweenRef.current = null;
        cleanups.forEach((fn) => fn());
      };
    },
    { scope: stackRef, dependencies: [waHref] },
  );

  /* ---- Back to Top entrance / exit on scroll threshold ---- */
  useGSAP(
    () => {
      const topWrap = topWrapRef.current;
      if (!topWrap) return;

      const m = getMotion();
      gsap.killTweensOf(topWrap);

      if (reduced()) {
        gsap.set(topWrap, { autoAlpha: visible ? 1 : 0, y: 0, scale: 1 });
        wasVisibleRef.current = visible;
        return;
      }

      if (visible && !wasVisibleRef.current) {
        gsap.fromTo(
          topWrap,
          { autoAlpha: 0, y: 18, scale: 0.78 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: m.slide,
            ease: "back.out(1.9)",
          },
        );
      } else if (!visible && wasVisibleRef.current) {
        isHoveredRef.current = false;
        gsap.to(topWrap, {
          autoAlpha: 0,
          y: 14,
          scale: 0.84,
          duration: m.exit,
          ease: EASE.in,
          onComplete: () => {
            if (fillRef.current) gsap.set(fillRef.current, { yPercent: 105 });
            if (arrowOutRef.current) {
              gsap.set(arrowOutRef.current, { yPercent: 0 });
            }
            if (arrowInRef.current) {
              gsap.set(arrowInRef.current, { yPercent: 160 });
            }
            if (orbitTweenRef.current) {
              gsap.set(orbitTweenRef.current, { timeScale: 1 });
            }
            if (btnRef.current) {
              gsap.set(btnRef.current, {
                scale: 1,
                x: 0,
                y: 0,
                color: "var(--color-primary)",
              });
            }
          },
        });
      }

      wasVisibleRef.current = visible;
    },
    { dependencies: [visible], scope: stackRef },
  );

  /* ---- Back to Top: Desktop hover / focus ---- */
  const animateHoverIn = useCallback(() => {
    const btn = btnRef.current;
    const fill = fillRef.current;
    const arrowOut = arrowOutRef.current;
    const arrowIn = arrowInRef.current;
    if (!btn) return;

    isHoveredRef.current = true;
    const m = getMotion();
    gsap.killTweensOf([btn, fill, arrowOut, arrowIn]);

    if (reduced()) {
      gsap.set(fill, { yPercent: 0 });
      gsap.set(btn, { color: "var(--color-on-primary)" });
      return;
    }

    if (orbitTweenRef.current) {
      gsap.to(orbitTweenRef.current, {
        timeScale: 4,
        duration: 0.45,
        ease: "power2.out",
      });
    }

    gsap
      .timeline({ defaults: { ease: EASE.out } })
      .to(btn, {
        scale: 1.08,
        color: "var(--color-on-primary)",
        duration: m.enter * 0.85,
      })
      .to(fill, { yPercent: 0, duration: m.slide * 0.85, ease: "expo.out" }, 0)
      .to(arrowOut, { yPercent: -160, duration: m.enter * 0.72 }, 0)
      .fromTo(
        arrowIn,
        { yPercent: 160 },
        { yPercent: 0, duration: m.slide * 0.85, ease: "back.out(1.7)" },
        0.04,
      );
  }, []);

  const animateHoverOut = useCallback(() => {
    const btn = btnRef.current;
    const fill = fillRef.current;
    const arrowOut = arrowOutRef.current;
    const arrowIn = arrowInRef.current;
    if (!btn) return;

    isHoveredRef.current = false;
    const m = getMotion();
    gsap.killTweensOf([btn, fill, arrowOut, arrowIn]);

    if (reduced()) {
      gsap.set(fill, { yPercent: 105 });
      gsap.set(btn, { color: "var(--color-primary)" });
      return;
    }

    if (orbitTweenRef.current) {
      gsap.to(orbitTweenRef.current, {
        timeScale: 1,
        duration: 0.6,
        ease: "power2.out",
      });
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
      .to(
        arrowOut,
        { yPercent: 0, duration: m.enter * 0.75, ease: EASE.out },
        0.03,
      );
  }, []);

  /* ---- Back to Top: mobile press-down + click launch ---- */
  const handleTopPointerDown = useCallback((e) => {
    if (reduced() || !btnRef.current) return;
    if (e.pointerType !== "mouse") {
      gsap.to(btnRef.current, {
        scale: 0.86,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  }, []);

  const handleTopClick = useCallback((e) => {
    const btn = btnRef.current;
    const fill = fillRef.current;
    const r1 = rippleOneRef.current;
    const r2 = rippleTwoRef.current;
    const arrowOut = arrowOutRef.current;
    const arrowIn = arrowInRef.current;
    const isTouch = e.nativeEvent?.pointerType !== "mouse";

    if (!reduced() && btn) {
      const m = getMotion();
      gsap.killTweensOf([r1, r2]);

      gsap
        .timeline()
        .to(btn, { scale: 0.86, duration: 0.08, ease: "power2.in" })
        .to(btn, {
          y: -6,
          scale: isHoveredRef.current ? 1.1 : 1.06,
          duration: 0.24,
          ease: "back.out(2.6)",
        })
        .to(btn, {
          y: 0,
          scale: isHoveredRef.current ? 1.08 : 1,
          duration: m.enter,
          ease: EASE.out,
        });

      if (r1) {
        gsap.fromTo(
          r1,
          { autoAlpha: 0.7, scale: 0.94 },
          {
            autoAlpha: 0,
            scale: 1.9,
            duration: m.reveal * 0.7,
            ease: "power2.out",
          },
        );
      }
      if (r2) {
        gsap.fromTo(
          r2,
          { autoAlpha: 0.45, scale: 0.94 },
          {
            autoAlpha: 0,
            scale: 2.35,
            duration: m.reveal * 0.95,
            delay: 0.08,
            ease: "power2.out",
          },
        );
      }

      if (isTouch && !isHoveredRef.current && fill) {
        gsap.killTweensOf(fill);
        gsap
          .timeline()
          .to(fill, { yPercent: 0, duration: 0.18, ease: "expo.out" })
          .to(btn, { color: "var(--color-on-primary)", duration: 0.14 }, 0)
          .to(fill, { yPercent: 105, duration: 0.38, ease: "power2.in" }, 0.32)
          .to(btn, { color: "var(--color-primary)", duration: 0.28 }, 0.34);
      }

      if (orbitTweenRef.current) {
        gsap
          .timeline()
          .to(orbitTweenRef.current, {
            timeScale: 6,
            duration: 0.15,
            ease: "power2.out",
          })
          .to(orbitTweenRef.current, {
            timeScale: isHoveredRef.current ? 4 : 1,
            duration: 0.7,
            ease: "power2.out",
          });
      }

      const activeArrow = isHoveredRef.current ? arrowIn : arrowOut;
      if (activeArrow) {
        gsap.killTweensOf(activeArrow);
        gsap
          .timeline()
          .to(activeArrow, { yPercent: -175, duration: 0.18, ease: "power2.in" })
          .fromTo(
            activeArrow,
            { yPercent: 175 },
            { yPercent: 0, duration: 0.36, ease: "back.out(1.9)" },
          );
      }
    }

    window.scrollTo({
      top: 0,
      behavior: reduced() ? "auto" : "smooth",
    });
  }, []);

  /* ---- WhatsApp: desktop hover / mobile tap ---- */
  const handleWaHoverIn = useCallback(() => {
    const btn = waBtnRef.current;
    const icon = waIconRef.current;
    if (!btn || reduced()) return;

    gsap.to(btn, {
      scale: 1.09,
      duration: 0.26,
      ease: "back.out(2.4)",
      overwrite: "auto",
    });

    if (icon) {
      gsap
        .timeline()
        .to(icon, { rotation: -12, scale: 1.12, duration: 0.14, ease: "power2.out" })
        .to(icon, { rotation: 8, duration: 0.14, ease: "power2.inOut" })
        .to(icon, { rotation: 0, scale: 1.08, duration: 0.2, ease: "back.out(2.2)" });
    }
  }, []);

  const handleWaHoverOut = useCallback(() => {
    const btn = waBtnRef.current;
    const icon = waIconRef.current;
    if (!btn || reduced()) return;

    gsap.to(btn, {
      scale: 1,
      duration: 0.28,
      ease: EASE.out,
      overwrite: "auto",
    });
    if (icon) {
      gsap.to(icon, {
        rotation: 0,
        scale: 1,
        duration: 0.22,
        ease: EASE.out,
        overwrite: "auto",
      });
    }
  }, []);

  const handleWaPointerDown = useCallback((e) => {
    if (reduced() || !waBtnRef.current) return;
    if (e.pointerType !== "mouse") {
      gsap.to(waBtnRef.current, {
        scale: 0.86,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  }, []);

  const handleWaClick = useCallback(() => {
    const btn = waBtnRef.current;
    const ripple = waRippleRef.current;
    if (reduced() || !btn) return;

    gsap
      .timeline()
      .to(btn, { scale: 0.86, duration: 0.08, ease: "power2.in" })
      .to(btn, { scale: 1.1, duration: 0.24, ease: "back.out(2.6)" })
      .to(btn, { scale: 1, duration: 0.2, ease: EASE.out });

    if (ripple) {
      gsap.killTweensOf(ripple);
      gsap.fromTo(
        ripple,
        { autoAlpha: 0.75, scale: 0.94 },
        { autoAlpha: 0, scale: 2.05, duration: 0.65, ease: "power2.out" },
      );
    }
  }, []);

  return (
    <div
      ref={stackRef}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[55] flex flex-col items-center gap-3 md:bottom-6 md:right-6"
    >
      {/* Back to Top button (fades in on scroll) */}
      <div
        ref={topWrapRef}
        aria-hidden={!visible}
        className={cx(
          "relative opacity-0",
          visible ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <span
          ref={haloRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-primary/22 opacity-25 blur-md"
        />
        <span
          ref={rippleOneRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary opacity-0"
        />
        <span
          ref={rippleTwoRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-primary/60 opacity-0"
        />

        <button
          ref={btnRef}
          type="button"
          tabIndex={visible ? 0 : -1}
          aria-label="Back to top"
          onPointerDown={handleTopPointerDown}
          onClick={handleTopClick}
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
            "relative grid h-12 w-12 touch-manipulation select-none place-items-center rounded-full bg-surface text-primary shadow-card will-change-transform lg:h-[52px] lg:w-[52px]",
            focusRing,
            "focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          )}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] overflow-hidden rounded-full"
          >
            <span
              ref={fillRef}
              className="block h-full w-full rounded-full bg-primary will-change-transform"
            />
          </span>

          <svg
            ref={orbitRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] fill-none stroke-primary/35"
            viewBox="0 0 56 56"
          >
            <circle
              cx="28"
              cy="28"
              r="26.5"
              strokeWidth="1"
              strokeDasharray="3 5.5"
              strokeLinecap="round"
            />
          </svg>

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

          <span
            aria-hidden="true"
            className="relative z-10 grid h-5 w-5 place-items-center overflow-hidden"
          >
            <span
              ref={arrowOutRef}
              className="col-start-1 row-start-1 block will-change-transform"
            >
              <FaArrowUp className="text-sm sm:text-base" />
            </span>
            <span
              ref={arrowInRef}
              className="col-start-1 row-start-1 block will-change-transform"
            >
              <FaArrowUp className="text-sm sm:text-base" />
            </span>
          </span>
        </button>
      </div>

      {/* WhatsApp button (always visible when whatsapp.href is provided) */}
      {waHref && (
        <div className="relative">
          <span
            ref={waPulseRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary/60 will-change-transform"
          />
          <span
            ref={waRippleRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary opacity-0 will-change-transform"
          />

          <a
            ref={waBtnRef}
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={waAriaLabel}
            onPointerDown={handleWaPointerDown}
            onClick={handleWaClick}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") handleWaHoverIn();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") handleWaHoverOut();
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) handleWaHoverIn();
            }}
            onBlur={handleWaHoverOut}
            className={cx(
              "relative grid h-12 w-12 touch-manipulation select-none place-items-center rounded-full bg-primary text-on-primary shadow-[0_12px_28px_-6px_color-mix(in_srgb,var(--color-primary)_60%,transparent)] will-change-transform lg:h-[52px] lg:w-[52px]",
              focusRing,
              "focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
            )}
          >
            <span
              ref={waIconRef}
              aria-hidden="true"
              className="inline-flex will-change-transform"
            >
              <FaWhatsapp className="text-[22px] lg:text-2xl" />
            </span>
          </a>
        </div>
      )}
    </div>
  );
}

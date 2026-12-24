"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { createOnceScrollTimeline, gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import BookNowButton from "@/components/ui/BookNowButton";
import { cx } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const FALLBACK_YEAR = 2026;
const YEAR_CHECK_INTERVAL = 24 * 60 * 60 * 1000;

function subscribeToYear(onYearChange) {
  let timeoutId;
  let currentYear = getCurrentYear();

  const scheduleNextYear = () => {
    const now = new Date();
    const nextYear = new Date(now.getFullYear() + 1, 0, 1);
    timeoutId = setTimeout(() => {
      const year = getCurrentYear();
      if (year !== currentYear) {
        currentYear = year;
        onYearChange();
      }
      scheduleNextYear();
    }, Math.min(nextYear.getTime() - now.getTime(), YEAR_CHECK_INTERVAL));
  };

  scheduleNextYear();
  return () => clearTimeout(timeoutId);
}

const getCurrentYear = () => new Date().getFullYear();
const getFallbackYear = () => FALLBACK_YEAR;

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const UNDERLINE =
  "[background-image:linear-gradient(currentColor,currentColor)] [background-repeat:no-repeat] [background-position:0_100%] [background-size:0%_1px] transition-[background-size,color] duration-500 hover:[background-size:100%_1px] hover:text-on-dark focus-visible:[background-size:100%_1px]";

/* "/about" -> "/en/about", "#faq" -> "/en#faq", "https://..." stays as is */
const localize = (lang, href) => {
  if (!href || href === "/") return `/${lang}`;
  if (/^(https?:|mailto:|tel:)/.test(href)) return href;
  return `/${lang}${href}`;
};

function ArrowIcon({ className }) {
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

function Roll({ children }) {
  return (
    <span className="footer-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

function FooterLink({ href, lang, className, children }) {
  const cls = cx("footer-link", FOCUS, className);
  if (!href) {
    return (
      <span aria-disabled="true" className={cls}>
        {children}
      </span>
    );
  }
  if (/^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  if (/^(mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={localize(lang, href)} className={cls}>
      {children}
    </Link>
  );
}

function Words({ text }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          data-word
          className="inline-block origin-bottom-left will-change-transform"
        >
          {word}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

export default function Footer({ content, lang }) {
  const rootRef = useRef(null);
  const shellRef = useRef(null);
  const topBtnRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  const year = useSyncExternalStore(
    subscribeToYear,
    getCurrentYear,
    getFallbackYear,
  );
  const yearText = new Intl.NumberFormat(locale, { useGrouping: false }).format(
    year,
  );

  const label =
    "text-[clamp(0.75rem,0.55rem_+_0.3vw,0.9375rem)] font-medium uppercase leading-snug tracking-[0.06em] text-on-dark";
  const value = cx(
    "text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] text-on-dark/65",
    isBn ? "leading-[1.7]" : "leading-snug",
  );

  const backToTop = () => {
    const btn = topBtnRef.current;
    if (btn && !reduced()) {
      gsap
        .timeline()
        .to(btn, { scale: 0.84, duration: 0.12, ease: "power2.in" })
        .to(btn, { scale: 1.08, duration: 0.22, ease: "back.out(3)" })
        .to(btn, { scale: 1, duration: 0.18, ease: "power2.out" });
    }
    window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
  };

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const shell = shellRef.current;
    if (!root || !shell || reduced()) return;

    registerGsapPlugins();

    const m = getMotion();
    const $ = (selector) => gsap.utils.toArray(selector, root);
    const one = (selector) => root.querySelector(selector);

    /* ---------- reveal blocks (play once) ---------- */

    const top = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-word]"),
        { yPercent: 125, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: m.reveal,
          stagger: m.stagger * 1.2,
        },
        0,
      ).fromTo(
        one("[data-book]"),
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          clearProps: "opacity,visibility,transform",
        },
        0.4,
      );
      return tl;
    };

    const rows = (block) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $(`[data-block="${block}"] [data-info-row]`),
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          stagger: 0.09,
          clearProps: "opacity,visibility,transform",
        },
      );
      return tl;
    };

    const links = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-nav-link]"),
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          stagger: 0.06,
          clearProps: "opacity,visibility,transform",
        },
        0,
      )
        .fromTo(
          one("[data-follow-label]"),
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            clearProps: "opacity,visibility,transform",
          },
          0.1,
        )
        .fromTo(
          $("[data-pill]"),
          { autoAlpha: 0, y: 34, scale: 0.85 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: m.slide * 1.1,
            ease: "back.out(1.8)",
            stagger: 0.08,
            clearProps: "opacity,visibility,transform",
          },
          0.2,
        );
      return tl;
    };

    const bottom = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-divider]"),
        { scaleX: 0 },
        { scaleX: 1, duration: m.reveal * 1.6, ease: "power3.inOut" },
        0,
      )
        .fromTo(
          $("[data-bottom-item]"),
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            stagger: 0.07,
            clearProps: "opacity,visibility,transform",
          },
          0.3,
        )
        .fromTo(
          one("[data-top-btn]"),
          { scale: 0 },
          {
            scale: 1,
            duration: m.slide,
            ease: "back.out(2.4)",
            clearProps: "transform",
          },
          0.5,
        );
      return tl;
    };

    /* ---------- animated border + background + button ambient ---------- */

    const ambientCtx = gsap.context(() => {
      // Smooth word opacity scrub
      gsap.fromTo(
        $("[data-word]"),
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: "none",
          duration: 0.3,
          stagger: 0.1,
          scrollTrigger: {
            trigger: one("[data-title]"),
            start: "top 95%",
            end: "top 55%",
            scrub: true,
          },
        },
      );

      // Visible fast-gliding conic border beams (emerald + crisp white)
      gsap.to(one("[data-border-spin]"), {
        rotation: 360,
        duration: 6.5,
        ease: "none",
        repeat: -1,
      });

      gsap.to(one("[data-border-counter]"), {
        rotation: -360,
        duration: 10,
        ease: "none",
        repeat: -1,
      });

      // Soft pulsing emerald rim glow
      gsap.to(one("[data-border-glow]"), {
        opacity: 0.85,
        duration: 2.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      // Drifting emerald aurora blobs (no gold in bg gradients)
      const blobMotions = [
        { x: 110, y: 60, scale: 1.28, opacity: 1, duration: 8 },
        { x: -95, y: -65, scale: 1.22, opacity: 0.9, duration: 10.5 },
        { x: 75, y: -70, scale: 1.32, opacity: 0.75, duration: 13 },
      ];

      $("[data-blob]").forEach((el, i) => {
        const cfg = blobMotions[i % blobMotions.length];
        gsap.to(el, {
          x: cfg.x,
          y: cfg.y,
          scale: cfg.scale,
          opacity: cfg.opacity,
          duration: cfg.duration,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      // Sweeping diagonal light sheen across background
      gsap.fromTo(
        one("[data-sheen]"),
        { xPercent: -140 },
        {
          xPercent: 260,
          duration: 7.5,
          repeat: -1,
          repeatDelay: 2.5,
          ease: "power2.inOut",
        },
      );

      // Gentle continuous drift on the dot grid + scroll parallax
      gsap.to(one("[data-grid]"), {
        backgroundPosition: "28px 28px",
        duration: 14,
        ease: "none",
        repeat: -1,
      });

      gsap.to(one("[data-grid]"), {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: shell,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Soft pulsing halo behind Book Now button
      const bookGlow = one("[data-book-glow]");
      if (bookGlow) {
        gsap.to(bookGlow, {
          scale: 1.18,
          opacity: 0.85,
          duration: 2.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      }
    }, root);

    /* ---------- pointer gold cursor cloud + animated buttons ---------- */

    const pointerFx = () => {
      const cleanups = [];

      // Magnetic lean on Book Now, social pills, and back-to-top button
      $("[data-magnet]").forEach((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });
        const move = (e) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.28);
          y((e.clientY - (r.top + r.height / 2)) * 0.36);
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

      // Social pill button shimmer sweep + spring pop on hover
      $("[data-pill-btn]").forEach((btn) => {
        const sheen = btn.querySelector("[data-pill-sheen]");
        const enter = () => {
          gsap.to(btn, {
            scale: 1.05,
            duration: 0.28,
            ease: "back.out(2.4)",
            overwrite: "auto",
          });
          if (sheen) {
            gsap.fromTo(
              sheen,
              { xPercent: -120, opacity: 0.9 },
              {
                xPercent: 180,
                opacity: 0,
                duration: 0.65,
                ease: "power2.out",
                overwrite: "auto",
              },
            );
          }
        };
        const leave = () => {
          gsap.to(btn, {
            scale: 1,
            duration: 0.32,
            ease: "power3.out",
            overwrite: "auto",
          });
        };
        btn.addEventListener("pointerenter", enter);
        btn.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          btn.removeEventListener("pointerenter", enter);
          btn.removeEventListener("pointerleave", leave);
        });
      });

      // Book Now hover lift
      const bookWrap = one("[data-book-btn]");
      if (bookWrap) {
        const enter = () =>
          gsap.to(bookWrap, {
            scale: 1.04,
            duration: 0.3,
            ease: "back.out(2.2)",
            overwrite: "auto",
          });
        const leave = () =>
          gsap.to(bookWrap, {
            scale: 1,
            duration: 0.32,
            ease: "power3.out",
            overwrite: "auto",
          });
        bookWrap.addEventListener("pointerenter", enter);
        bookWrap.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          bookWrap.removeEventListener("pointerenter", enter);
          bookWrap.removeEventListener("pointerleave", leave);
        });
      }

      // Back-to-top arrow gentle bounce on hover
      const topBtn = topBtnRef.current;
      const topIcon = topBtn?.querySelector("[data-top-icon]");
      if (topBtn && topIcon) {
        const enter = () => {
          gsap.to(topBtn, {
            scale: 1.08,
            duration: 0.25,
            ease: "back.out(2.4)",
            overwrite: "auto",
          });
          gsap.fromTo(
            topIcon,
            { y: 0 },
            {
              y: -3,
              duration: 0.4,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              overwrite: "auto",
            },
          );
        };
        const leave = () => {
          gsap.to(topBtn, {
            scale: 1,
            duration: 0.28,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(topIcon, {
            y: 0,
            duration: 0.2,
            ease: "power2.out",
            overwrite: "auto",
          });
        };
        topBtn.addEventListener("pointerenter", enter);
        topBtn.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          topBtn.removeEventListener("pointerenter", enter);
          topBtn.removeEventListener("pointerleave", leave);
        });
      }

      // Gold cursor cloud spotlight inside footer
      const spotlight = one("[data-spotlight]");
      if (spotlight) {
        const sx = gsap.quickTo(spotlight, "x", {
          duration: 0.75,
          ease: "power3.out",
        });
        const sy = gsap.quickTo(spotlight, "y", {
          duration: 0.75,
          ease: "power3.out",
        });
        const show = () =>
          gsap.to(spotlight, { opacity: 1, duration: 0.35, ease: "power2.out" });
        const hide = () =>
          gsap.to(spotlight, { opacity: 0, duration: 0.55, ease: "power2.out" });
        const onMove = (e) => {
          const r = shell.getBoundingClientRect();
          sx(e.clientX - r.left);
          sy(e.clientY - r.top);
        };

        shell.addEventListener("pointerenter", show);
        shell.addEventListener("pointerleave", hide);
        shell.addEventListener("pointermove", onMove);
        cleanups.push(() => {
          shell.removeEventListener("pointerenter", show);
          shell.removeEventListener("pointerleave", hide);
          shell.removeEventListener("pointermove", onMove);
        });
      }

      return () => cleanups.forEach((c) => c());
    };

    /* ---------- scheduling ---------- */

    const scrollTl = (trigger, start) => createOnceScrollTimeline(trigger, start);

    const mm = gsap.matchMedia(root);

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 80%")
        .add(top(), 0)
        .add(rows("info"), 0.25)
        .add(rows("places"), 0.45)
        .add(links(), 0.7)
        .add(bottom(), 1.0);
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one('[data-block="top"]'), "top 88%").add(top());
      scrollTl(one('[data-block="info"]'), "top 90%").add(rows("info"));
      scrollTl(one('[data-block="places"]'), "top 92%").add(rows("places"));
      scrollTl(one('[data-block="links"]'), "top 92%").add(links());
      scrollTl(one('[data-block="bottom"]'), "top 96%").add(bottom());
    });

    mm.add(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      pointerFx,
    );

    return () => {
      mm.revert();
      ambientCtx.revert();
    };
  }, [locale]);

  return (
    <footer
      ref={rootRef}
      id="site-footer"
      className="relative bg-bg px-2 pb-2 pt-4 text-on-dark sm:px-3 sm:pb-3 md:pt-5 lg:px-3 lg:pb-3 lg:pt-6"
    >
      {/* Thick rounded animated border frame */}
      <div className="relative mx-auto w-full rounded-[24px] p-[2px] shadow-[0_24px_70px_-20px_color-mix(in_srgb,var(--color-ink)_48%,transparent)] md:rounded-[32px] md:p-[3px] lg:rounded-[40px] lg:p-[5px]">
        {/* Outer soft emerald border glow */}
        <div
          data-border-glow
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[2px] rounded-[26px] opacity-40 blur-lg [background:linear-gradient(135deg,color-mix(in_srgb,var(--color-primary)_55%,transparent),transparent_42%,color-mix(in_srgb,var(--color-primary)_45%,transparent))] md:rounded-[34px] lg:rounded-[42px]"
        />

        {/* High-contrast spinning conic border layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-primary/25"
        >
          {/* Main bright emerald + cream-white beam */}
          <div
            data-border-spin
            className="aspect-square min-h-[140%] min-w-[140%] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform [background:conic-gradient(from_0deg,var(--color-ink)_0deg,var(--color-primary)_40deg,var(--color-on-dark)_72deg,var(--color-primary)_105deg,var(--color-ink)_150deg,var(--color-ink)_180deg,var(--color-primary)_220deg,var(--color-on-dark)_252deg,var(--color-primary)_285deg,var(--color-ink)_330deg,var(--color-ink)_360deg)]"
          />
          {/* Secondary counter-rotating glow arc */}
          <div
            data-border-counter
            className="aspect-square min-h-[140%] min-w-[140%] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-55 mix-blend-screen will-change-transform [background:conic-gradient(from_90deg,transparent_0deg,var(--color-primary)_35deg,color-mix(in_srgb,var(--color-on-dark)_80%,transparent)_55deg,transparent_95deg,transparent_210deg,var(--color-primary)_245deg,transparent_285deg)]"
          />
        </div>

        {/* Inner rounded footer surface */}
        <div
          ref={shellRef}
          className="relative isolate overflow-hidden rounded-[22px] bg-ink md:rounded-[29px] lg:rounded-[35px]"
        >
          {/* Animated background stack (emerald + ink, gold reserved for cursor cloud) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            {/* Base deep emerald radial vignette */}
            <div className="absolute inset-0 [background:radial-gradient(110%_85%_at_12%_0%,color-mix(in_srgb,var(--color-primary)_24%,transparent),transparent_58%),radial-gradient(95%_80%_at_92%_100%,color-mix(in_srgb,var(--color-primary)_18%,transparent),transparent_60%)]" />

            {/* Drifting subtle dot matrix */}
            <div
              data-grid
              className="absolute -inset-y-14 inset-x-0 opacity-60 will-change-transform [background-image:radial-gradient(color-mix(in_srgb,var(--color-on-dark)_12%,transparent)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_82%_76%_at_50%_50%,var(--color-scrim)_38%,transparent_100%)]"
            />

            {/* Aurora blobs */}
            <div
              data-blob
              className="absolute -left-[14%] -top-[28%] h-[74%] w-[52%] rounded-full bg-primary/32 blur-3xl will-change-transform"
            />
            <div
              data-blob
              className="absolute -bottom-[32%] -right-[10%] h-[72%] w-[48%] rounded-full bg-primary/26 blur-3xl will-change-transform"
            />
            <div
              data-blob
              className="absolute left-[36%] top-[24%] h-[52%] w-[38%] rounded-full bg-primary/16 blur-3xl will-change-transform"
            />

            {/* Sweeping diagonal light sheen */}
            <div
              data-sheen
              className="absolute -inset-y-1/2 left-0 w-[30%] -skew-x-12 will-change-transform [background:linear-gradient(90deg,transparent,color-mix(in_srgb,var(--color-on-dark)_6%,transparent)_46%,color-mix(in_srgb,var(--color-primary)_14%,transparent)_58%,transparent)]"
            />

            {/* Gold cursor cloud (desktop fine pointer) */}
            <div
              data-spotlight
              className="absolute left-0 top-0 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl will-change-transform [background:radial-gradient(circle,color-mix(in_srgb,var(--color-accent)_34%,transparent)_0%,color-mix(in_srgb,var(--color-accent)_16%,transparent)_36%,color-mix(in_srgb,var(--color-accent)_5%,transparent)_62%,transparent_76%)]"
            />

            {/* Crisp inner top hairline highlight */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-on-dark/25 to-transparent" />
          </div>

          {/* Content with balanced responsive spacing */}
          <div className="mx-auto flex w-full max-w-[1560px] flex-col justify-between gap-[clamp(3rem,8svh,6.5rem)] px-[clamp(1.5rem,4.5vw,4.5rem)] pb-[clamp(1.5rem,3.5svh,2.5rem)] pt-[clamp(3rem,8svh,6.5rem)] lg:min-h-[clamp(36rem,78svh,56rem)]">
            {/* Top: headline + info + office */}
            <div className="grid gap-x-[clamp(2rem,4vw,5rem)] gap-y-12 lg:grid-cols-[40fr_30fr_30fr]">
              <div data-block="top">
                <h2
                  data-title
                  className={cx(
                    "max-w-[15ch] text-[clamp(2rem,min(0.8rem_+_2.1vw,0.5rem_+_5svh),3.75rem)] font-light text-on-dark",
                    isBn
                      ? "leading-[1.35]"
                      : "leading-[1.05] tracking-[-0.035em]",
                  )}
                >
                  <span className="sr-only">{content.title}</span>
                  <span aria-hidden="true">
                    <Words text={content.title} />
                  </span>
                </h2>

                <div data-book className="mt-[clamp(1.75rem,5svh,3rem)]">
                  <div data-magnet className="relative inline-block">
                    {/* Pulsing emerald halo behind Book Now button */}
                    <span
                      data-book-glow
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 -z-10 rounded-full bg-primary/35 opacity-45 blur-xl will-change-transform"
                    />
                    <div data-book-btn className="inline-block will-change-transform">
                      <BookNowButton
                        text={content.bookNow}
                        href={href}
                        variant="footer"
                        className="focus-visible:ring-offset-ink"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <dl
                data-block="info"
                className="grid content-start gap-y-[clamp(1.5rem,3.5svh,2.25rem)]"
              >
                {content.info.map((row) => (
                  <div
                    key={row.label}
                    data-info-row
                    className="grid grid-cols-[minmax(5.5rem,0.8fr)_minmax(0,1.2fr)] gap-x-6"
                  >
                    <dt className={label}>{row.label}</dt>
                    <dd className={cx("space-y-1.5", value)}>
                      {row.lines.map((line) =>
                        line.href !== undefined ? (
                          <p key={line.text}>
                            <FooterLink
                              href={line.href}
                              lang={lang}
                              className={cx("break-words", UNDERLINE)}
                            >
                              {line.text}
                            </FooterLink>
                          </p>
                        ) : (
                          <p key={line.text}>{line.text}</p>
                        ),
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <dl data-block="places" className="content-start">
                <div
                  data-info-row
                  className="grid grid-cols-[minmax(5.5rem,0.8fr)_minmax(0,1.2fr)] gap-x-6"
                >
                  <dt className={label}>{content.places.label}</dt>
                  <dd className="space-y-6">
                    {content.places.items.map((lines) => (
                      <address
                        key={lines.join("|")}
                        className={cx("not-italic", value)}
                      >
                        {lines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </address>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Middle: links + social */}
            <div
              data-block="links"
              className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between"
            >
              <nav aria-label={content.navLabel}>
                <ul className="flex flex-wrap gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-3">
                  {content.nav.map((item) => (
                    <li key={item.label} data-nav-link>
                      <FooterLink
                        href={item.href}
                        lang={lang}
                        className="inline-block text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] text-on-dark/65 transition-colors duration-300 hover:text-on-dark focus-visible:text-on-dark"
                      >
                        <Roll>{item.label}</Roll>
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <div>
                <p data-follow-label className={cx(label, "mb-4")}>
                  {content.followLabel}
                </p>
                <ul className="flex flex-wrap gap-3">
                  {content.social.map((item) => (
                    <li key={item.label} data-pill>
                      <div data-magnet>
                        <FooterLink
                          href={item.href}
                          lang={lang}
                          className="relative inline-flex items-center overflow-hidden rounded-full border border-on-dark/18 bg-on-dark/10 px-[clamp(1.15rem,1.6vw,1.65rem)] py-3 text-[clamp(0.875rem,0.55rem_+_0.45vw,1.125rem)] font-medium text-on-dark backdrop-blur-sm transition-[background-color,border-color,color,box-shadow] duration-300 hover:border-primary hover:bg-primary hover:text-on-primary hover:shadow-[0_10px_28px_-8px_color-mix(in_srgb,var(--color-primary)_65%,transparent)] focus-visible:border-primary focus-visible:bg-primary focus-visible:text-on-primary active:scale-95"
                        >
                          <span
                            data-pill-btn
                            className="inline-flex items-center will-change-transform"
                          >
                            {/* Sliding shimmer sheen */}
                            <span
                              data-pill-sheen
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-on-dark/35 to-transparent opacity-0 will-change-transform"
                            />
                            <Roll>{item.label}</Roll>
                          </span>
                        </FooterLink>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom bar */}
            <div data-block="bottom">
              <span
                data-divider
                aria-hidden="true"
                className="block h-px origin-left bg-gradient-to-r from-on-dark/20 via-primary/60 to-on-dark/15"
              />
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[clamp(0.6875rem,0.55rem_+_0.25vw,0.875rem)] uppercase tracking-[0.04em] text-on-dark/55">
                <p data-bottom-item>
                  {content.copyright.replace("{year}", yearText)}
                </p>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-8">
                  {content.legal.map((item) => (
                    <span key={item.label} data-bottom-item>
                      <FooterLink
                        href={item.href}
                        lang={lang}
                        className="inline-block transition-colors duration-300 hover:text-on-dark focus-visible:text-on-dark"
                      >
                        <Roll>{item.label}</Roll>
                      </FooterLink>
                    </span>
                  ))}

                  <div data-magnet>
                    <button
                      ref={topBtnRef}
                      type="button"
                      data-top-btn
                      onClick={backToTop}
                      aria-label={content.backToTop}
                      className={cx(
                        "group grid h-11 w-11 place-items-center rounded-full border border-on-dark/25 bg-on-dark/8 text-on-dark backdrop-blur-sm transition-[background-color,border-color,color,box-shadow] duration-300 hover:border-primary hover:bg-primary hover:text-on-primary hover:shadow-[0_10px_24px_-6px_color-mix(in_srgb,var(--color-primary)_65%,transparent)]",
                        FOCUS,
                      )}
                    >
                      <span
                        data-top-icon
                        className="inline-flex will-change-transform"
                      >
                        <ArrowIcon className="-rotate-90" />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

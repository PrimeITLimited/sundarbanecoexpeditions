"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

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
    "text-[clamp(0.75rem,0.55rem_+_0.3vw,0.9375rem)] font-medium uppercase leading-snug text-on-dark";
  const value = cx(
    "text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] text-on-dark/60",
    isBn ? "leading-[1.7]" : "leading-snug",
  );

  const backToTop = () =>
    window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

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

    /* ---------- live motion ---------- */

    const ambient = () => {
      gsap.fromTo(
        $("[data-word]"),
        { opacity: 0.18 },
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

      $("[data-blob]").forEach((el, i) =>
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
    };

    /* The book button and social pills lean toward the cursor. */
    const pointerFx = () => {
      const cleanups = $("[data-magnet]").map((el) => {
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
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
      return () => cleanups.forEach((c) => c());
    };

    /* ---------- scheduling ---------- */

    const scrollTl = (trigger, start) =>
      gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 80%")
        .add(top(), 0)
        .add(rows("info"), 0.25)
        .add(rows("places"), 0.45)
        .add(links(), 0.7)
        .add(bottom(), 1.0);
      ambient();
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one('[data-block="top"]'), "top 88%").add(top());
      scrollTl(one('[data-block="info"]'), "top 90%").add(rows("info"));
      scrollTl(one('[data-block="places"]'), "top 92%").add(rows("places"));
      scrollTl(one('[data-block="links"]'), "top 92%").add(links());
      scrollTl(one('[data-block="bottom"]'), "top 96%").add(bottom());
      ambient();
    });

    mm.add(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      pointerFx,
    );

    return () => mm.revert();
  }, [locale]);

  return (
    <footer
      ref={rootRef}
      id="site-footer"
      className="relative isolate overflow-hidden bg-ink text-on-dark"
    >
      {/* drifting light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          data-blob
          className="absolute -left-[10%] -top-[30%] h-[70%] w-[45%] rounded-full bg-primary/20 blur-3xl"
        />
        <div
          data-blob
          className="absolute -bottom-[35%] -right-[8%] h-[70%] w-[42%] rounded-full bg-primary/15 blur-3xl"
        />
      </div>

      <div className="container-wide flex flex-col justify-between gap-[clamp(3rem,9svh,7rem)] pb-[clamp(1.25rem,3svh,2rem)] pt-[clamp(3.5rem,10svh,7rem)] lg:min-h-[clamp(36rem,80svh,58rem)]">
        {/* Top: headline + info + office */}
        <div className="grid gap-x-[clamp(2rem,4vw,5rem)] gap-y-12 lg:grid-cols-[40fr_30fr_30fr]">
          <div data-block="top">
            <h2
              data-title
              className={cx(
                "max-w-[15ch] text-[clamp(2rem,min(0.8rem_+_2.1vw,0.5rem_+_5svh),3.75rem)] font-light text-on-dark",
                isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.035em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} />
              </span>
            </h2>

            <div data-book className="mt-[clamp(1.5rem,5svh,3rem)]">
              <div data-magnet className="inline-block">
                <Link
                  href={href}
                  className={cx(
                    "intro-book-button intro-book-button--blue intro-book-button--light",
                    focusRing,
                    "focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
                  )}
                >
                  <span className="intro-book-button__label">
                    <span className="intro-book-button__text intro-book-button__text--out">
                      {content.bookNow}
                    </span>
                    <span
                      className="intro-book-button__text intro-book-button__text--in"
                      aria-hidden="true"
                    >
                      {content.bookNow}
                    </span>
                  </span>
                  <span className="intro-book-button__chip" aria-hidden="true">
                    <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--out" />
                    <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--in" />
                  </span>
                </Link>
              </div>
            </div>
          </div>

          <dl
            data-block="info"
            className="grid content-start gap-y-[clamp(1.25rem,3.4svh,2.25rem)]"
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
                    line.href ? (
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
                    className="inline-block text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] text-on-dark/60 transition-colors duration-300 hover:text-on-dark focus-visible:text-on-dark"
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
                      className="inline-block rounded-banner bg-on-dark/10 px-[clamp(1rem,1.4vw,1.5rem)] py-3 text-[clamp(0.875rem,0.55rem_+_0.45vw,1.125rem)] font-medium text-on-dark transition-[background-color,color] duration-300 hover:bg-primary focus-visible:bg-primary"
                    >
                      <Roll>{item.label}</Roll>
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
            className="block h-px origin-left bg-on-dark/15"
          />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[clamp(0.6875rem,0.55rem_+_0.25vw,0.875rem)] uppercase text-on-dark/50">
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

              <button
                type="button"
                data-top-btn
                onClick={backToTop}
                aria-label={content.backToTop}
                className={cx(
                  "group grid h-10 w-10 place-items-center rounded-full border border-on-dark/20 text-on-dark transition-[background-color,border-color,transform] duration-300 hover:border-primary hover:bg-primary active:scale-95",
                  FOCUS,
                )}
              >
                <ArrowIcon className="-rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

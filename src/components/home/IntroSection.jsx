"use client";

import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, secondaryButton, secondaryButtonChip } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const SWATCH = ["bg-ink", "bg-ink/55", "bg-hatch"];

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

function QuoteWords({ text }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          data-word
          className="inline-block origin-bottom-left will-change-transform"
        >
          {i === 0 && "“"}
          {word}
          {i === words.length - 1 && "”"}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

export default function IntroSection({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  const nf = new Intl.NumberFormat(locale);
  const ratingText = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(content.rating.value);
  const total = content.stats.items.reduce((sum, it) => sum + it.value, 0);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    registerGsapPlugins();

    const m = getMotion();
    const $ = (selector) => gsap.utils.toArray(selector, root);
    const one = (selector) => root.querySelector(selector);

    const counters = $("[data-count]");
    const finals = counters.map((el) => el.textContent);

    const count = (tl, el, at, duration) => {
      if (!el) return;
      const decimals = Number(el.dataset.decimals || 0);
      const format = new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      const state = { v: 0 };
      el.textContent = format.format(0);
      tl.to(
        state,
        {
          v: Number(el.dataset.count),
          duration,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = format.format(state.v);
          },
        },
        at,
      );
    };

    /* ---------- reveal blocks (play once) ---------- */

    const title = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-word]"),
        { yPercent: 125, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: m.reveal,
          stagger: m.stagger * 0.8,
        },
      );
      return tl;
    };

    const portrait = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-portrait]"),
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: m.reveal * 1.4,
          ease: "power4.out",
          clearProps: "clipPath",
        },
        0,
      )
        .fromTo(
          one("[data-portrait] img"),
          { scale: 1.4 },
          { scale: 1, duration: m.reveal * 2.2, ease: "power3.out" },
          0,
        )
        .fromTo(
          one("[data-caption]"),
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: m.slide },
          0.8,
        )
        .fromTo(
          one("[data-star]"),
          { scale: 0, rotate: -140 },
          { scale: 1, rotate: 0, duration: m.slide * 1.4, ease: "back.out(2)" },
          0.9,
        );
      count(tl, one("[data-rating] [data-count]"), 0.9, 1.2);
      tl.fromTo(
        one("[data-rating-label]"),
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: m.enter },
        1.1,
      );
      return tl;
    };

    const scenery = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-scenery]"),
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: m.reveal * 1.4,
          ease: "power4.out",
          clearProps: "clipPath",
        },
        0,
      ).fromTo(
        one("[data-scenery] img"),
        { scale: 1.4 },
        { scale: 1, duration: m.reveal * 2.2, ease: "power3.out" },
        0,
      );
      return tl;
    };

    const side = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-side-text]"),
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: m.slide },
        0,
      ).fromTo(
        one("[data-side-button]"),
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: m.slide },
        0.15,
      );
      return tl;
    };

    const card = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const cardEl = one("[data-card]");
      const rings = $("[data-ring]");
      const bars = $("[data-bar]");
      const labels = $("[data-bar-label]");
      const barStep = 0.16;

      tl.fromTo(
        cardEl,
        { autoAlpha: 0, y: 56, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: m.reveal },
        0,
      )
        .fromTo(
          $("[data-card-fade]"),
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: m.enter, stagger: 0.06 },
          0.3,
        )
        .fromTo(
          $("[data-dot]"),
          { scale: 0 },
          { scale: 1, duration: m.enter, ease: "back.out(2.4)", stagger: 0.08 },
          0.45,
        )
        .fromTo(
          rings,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 1,
            ease: "power2.inOut",
            stagger: 0.2,
          },
          0.5,
        );

      count(tl, one("[data-total]"), 0.4, 1.4);

      tl.fromTo(
        bars,
        { clipPath: "inset(0% 100% 0% 0% round 999px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 999px)",
          duration: m.reveal * 1.2,
          ease: "power3.inOut",
          stagger: barStep,
        },
        0.55,
      ).fromTo(
        labels,
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: m.enter, stagger: barStep },
        0.55,
      );

      labels.forEach((label, i) =>
        count(tl, label.querySelector("[data-count]"), 0.55 + i * barStep, 1),
      );

      // Idle loops: created paused, started once the reveal has finished.
      const float = gsap.to(cardEl, {
        y: -10,
        duration: 3.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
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
      tl.add(() => {
        float.play();
        drift.forEach((d) => d.play());
      });

      return tl;
    };

    /* ---------- ambient scroll effects ---------- */

    const ambient = () => {
      // Headline fills from dim to solid as you scroll.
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
            start: "top 85%",
            end: "top 35%",
            scrub: true,
          },
        },
      );

      // Images drift inside their frames.
      $("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    };

    /* ---------- desktop pointer effects ---------- */

    const pointerFx = () => {
      const layers = $("[data-parallax]").map((el, i) => ({
        x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
        depth: i === 0 ? 14 : -10,
      }));

      const onMove = (e) => {
        const r = root.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach((l) => {
          l.x(nx * l.depth * 2);
          l.y(ny * l.depth * 2);
        });
      };
      const onLeave = () =>
        layers.forEach((l) => {
          l.x(0);
          l.y(0);
        });

      const cardEl = one("[data-card]");
      gsap.set(cardEl, { transformPerspective: 900 });
      const rx = gsap.quickTo(cardEl, "rotationX", {
        duration: 0.6,
        ease: "power3.out",
      });
      const ry = gsap.quickTo(cardEl, "rotationY", {
        duration: 0.6,
        ease: "power3.out",
      });
      const onTilt = (e) => {
        const r = cardEl.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
      };
      const onTiltLeave = () => {
        rx(0);
        ry(0);
      };

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      cardEl.addEventListener("pointermove", onTilt);
      cardEl.addEventListener("pointerleave", onTiltLeave);

      return () => {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
        cardEl.removeEventListener("pointermove", onTilt);
        cardEl.removeEventListener("pointerleave", onTiltLeave);
      };
    };

    /* ---------- scheduling ---------- */

    const scrollTl = (trigger, start) =>
      gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 70%")
        .add(title(), 0)
        .add(portrait(), 0.15)
        .add(scenery(), 0.35)
        .add(side(), 0.65)
        .add(card(), 0.85);
      ambient();
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one("[data-title]"), "top 85%").add(title());
      scrollTl(one("[data-portrait-block]"), "top 85%").add(portrait());
      scrollTl(one("[data-scenery]"), "top 85%").add(scenery());
      scrollTl(one("[data-side]"), "top 88%").add(side());
      scrollTl(one("[data-card-row]"), "top 90%").add(card());
      ambient();
    });

    mm.add(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      pointerFx,
    );

    return () => {
      mm.revert();
      counters.forEach((el, i) => {
        el.textContent = finals[i];
      });
    };
  }, [locale]);

  const { stats } = content;

  return (
    <section
      ref={rootRef}
      id="intro"
      aria-labelledby="intro-heading"
      className="relative flex min-h-svh items-center overflow-hidden bg-surface py-16 md:py-20 lg:h-svh lg:min-h-[42rem] lg:py-[clamp(1.5rem,6svh,4.5rem)]"
    >
      <div className="container-wide lg:h-full">
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:h-full lg:grid-cols-[400fr_333fr_491fr] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-y-0">
          {/* Headline */}
          <div
            data-title
            className="md:col-span-2 lg:col-span-2 lg:col-start-2 lg:row-start-1 lg:pb-[clamp(1.5rem,6svh,4rem)]"
          >
            <h2
              id="intro-heading"
              className={cx(
                "text-[clamp(1.875rem,min(0.9rem_+_1.9vw,0.5rem_+_5.2svh),3.5rem)] font-light text-ink",
                isBn ? "leading-[1.4]" : "leading-[1.12] tracking-[-0.03em]",
              )}
            >
              <span className="sr-only">{content.quote}</span>
              <span aria-hidden="true">
                <QuoteWords text={content.quote} />
              </span>
            </h2>
          </div>

          {/* Portrait + rating */}
          <div
            data-portrait-block
            className="flex flex-col gap-5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:min-h-0"
          >
            <div
              data-portrait
              className="relative isolate aspect-[4/5] overflow-hidden rounded-card bg-line lg:aspect-auto lg:min-h-0 lg:flex-1"
            >
              <div data-parallax className="absolute -inset-[10%]">
                <Image
                  src="/images/home/intro-portrait.png"
                  alt={content.images.portrait.alt}
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-scrim/60 via-transparent to-transparent"
              />
              <p
                data-caption
                className="absolute inset-x-0 bottom-0 px-6 pb-8 text-center text-lg leading-snug text-on-dark sm:text-xl"
              >
                {content.photoCaption}
              </p>
            </div>

            <div data-rating>
              <p className="flex items-center gap-3 text-ink">
                <svg
                  data-star
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-7 w-7 fill-accent"
                >
                  <path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" />
                </svg>
                <span
                  data-count={content.rating.value}
                  data-decimals="1"
                  className="text-3xl tabular-nums"
                >
                  {ratingText}
                </span>
              </p>
              <p data-rating-label className="mt-1 text-sm text-muted">
                {content.rating.label}
              </p>
            </div>
          </div>

          {/* Scenery image */}
          <div
            data-scenery
            className="relative isolate aspect-[333/403] overflow-hidden rounded-card bg-line lg:col-start-2 lg:row-start-2 lg:aspect-auto lg:min-h-0"
          >
            <div data-parallax className="absolute -inset-[10%]">
              <Image
                src="/images/home/intro-scenery.png"
                alt={content.images.scenery.alt}
                fill
                sizes="(min-width: 1024px) 28vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Text, button, stats */}
          <div
            data-side
            className="flex flex-col justify-between gap-12 md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-2 lg:min-h-0"
          >
            <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
              <p
                data-side-text
                className="max-w-[18rem] text-[clamp(1.125rem,0.7rem_+_0.9vw,1.75rem)] font-light leading-snug text-body"
              >
                {content.cta.text}
              </p>
              <div data-side-button>
                <Link href={href} className={secondaryButton}>
                  <span className="secondary-button__label">
                    <span className="secondary-button__text secondary-button__text--out">
                      {content.cta.button}
                    </span>
                    <span
                      className="secondary-button__text secondary-button__text--in"
                      aria-hidden="true"
                    >
                      {content.cta.button}
                    </span>
                  </span>
                  <span className={secondaryButtonChip} aria-hidden="true">
                    <ArrowIcon className="secondary-button__arrow secondary-button__arrow--out" />
                    <ArrowIcon className="secondary-button__arrow secondary-button__arrow--in" />
                  </span>
                </Link>
              </div>
            </div>

            <div data-card-row className="flex items-end gap-6">
              <svg
                aria-hidden="true"
                viewBox="0 0 48 30"
                className="mb-1 h-8 w-12 shrink-0 text-muted"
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

              <div
                data-card
                className="ml-auto w-full max-w-[24rem] rounded-card bg-primary p-5 text-on-primary sm:p-6 lg:max-w-[clamp(22rem,26vw,30rem)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <p
                    data-card-fade
                    className="max-w-[8rem] text-[13px] font-medium leading-snug"
                  >
                    {stats.title}
                  </p>
                  <ul className="flex flex-wrap justify-end gap-x-3 gap-y-2">
                    {stats.items.map((item, i) => (
                      <li
                        key={item.label}
                        data-card-fade
                        className="flex flex-col items-center gap-1.5 text-[12px] font-medium"
                      >
                        <span
                          data-dot
                          className={cx("h-2.5 w-2.5 rounded-full", SWATCH[i])}
                        />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>

                <p
                  data-total
                  data-count={total}
                  className="mt-3 text-[clamp(2.75rem,5.5svh,4.5rem)] font-light leading-none tracking-tight tabular-nums"
                >
                  {nf.format(total)}
                </p>

                <div className="mt-6 flex gap-1.5">
                  {stats.items.map((item, i) => (
                    <div
                      key={item.label}
                      className="min-w-0"
                      style={{ flex: `${item.value} 1 0%` }}
                    >
                      <p
                        data-bar-label
                        className="mb-2 text-[13px] font-medium tabular-nums"
                      >
                        <span data-count={item.value}>
                          {nf.format(item.value)}
                        </span>
                      </p>
                      <div
                        data-bar
                        className={cx("h-6 rounded-full", SWATCH[i])}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

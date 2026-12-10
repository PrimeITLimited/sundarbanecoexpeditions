"use client";

import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const TOTAL_BARS = 14;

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

export default function JourneySection({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  const nf = new Intl.NumberFormat(locale);
  const ratingText = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(content.guide.rating);

  const [slotsPre, slotsPost] = content.guide.slots.split("{count}");
  const { card } = content;
  const filledBars = Math.round((TOTAL_BARS * card.tracking.value) / 100);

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
      const suffix = el.dataset.suffix || "";
      const format = new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      const state = { v: 0 };
      el.textContent = format.format(0) + suffix;
      tl.to(
        state,
        {
          v: Number(el.dataset.count),
          duration,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = format.format(state.v) + suffix;
          },
        },
        at,
      );
    };

    /* ---------- reveal blocks (play once) ---------- */

    const title = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const rings = $("[data-ring]");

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
        rings,
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1,
          ease: "power2.inOut",
          stagger: 0.2,
        },
        0.3,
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
      return tl;
    };

    const pills = () => {
      const tl = gsap.timeline();
      tl.fromTo(
        $("[data-pill]"),
        { autoAlpha: 0, y: 32, scale: 0.9 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.slide,
          ease: "back.out(1.6)",
          stagger: 0.07,
        },
      );
      return tl;
    };

    const portrait = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-portrait]"),
        { clipPath: "inset(0% 100% 0% 0%)" },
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
          one("[data-slots]"),
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: m.slide },
          0.7,
        )
        .fromTo(
          one("[data-progress]"),
          { scaleX: 0 },
          { scaleX: 1, duration: m.reveal * 1.6, ease: "power3.inOut" },
          0.9,
        );
      count(tl, one("[data-slots] [data-count]"), 0.8, 1.2);
      return tl;
    };

    const info = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-name]"),
        { yPercent: 115 },
        { yPercent: 0, duration: m.reveal },
        0,
      )
        .fromTo(
          one("[data-role]"),
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: m.slide },
          0.2,
        )
        .fromTo(
          one("[data-star]"),
          { scale: 0, rotate: -140 },
          { scale: 1, rotate: 0, duration: m.slide * 1.4, ease: "back.out(2)" },
          0.35,
        );
      count(tl, one("[data-rating] [data-count]"), 0.35, 1.2);
      tl.fromTo(
        one("[data-quote]"),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: m.slide },
        0.5,
      ).fromTo(
        one("[data-book]"),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: m.slide },
        0.65,
      );
      return tl;
    };

    const stats = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const cardEl = one("[data-card]");
      const barsOn = $("[data-bar-on]");
      const barsOff = $("[data-bar-off]");

      tl.fromTo(
        cardEl,
        { autoAlpha: 0, y: 70, scale: 0.96 },
        { autoAlpha: 1, y: 0, scale: 1, duration: m.reveal },
        0,
      )
        .fromTo(
          $("[data-stat-fade]"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: m.enter, stagger: 0.05 },
          0.3,
        )
        .fromTo(
          barsOn,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: m.slide,
            ease: "power3.out",
            stagger: 0.06,
            transformOrigin: "50% 100%",
          },
          0.55,
        )
        .fromTo(
          barsOff,
          { autoAlpha: 0, scaleY: 0.4 },
          {
            autoAlpha: 1,
            scaleY: 1,
            duration: m.slide,
            stagger: 0.04,
            transformOrigin: "50% 100%",
          },
          0.55 + barsOn.length * 0.06,
        );

      $("[data-stat] [data-count]").forEach((el, i) =>
        count(tl, el, 0.4 + i * 0.12, 1.4),
      );
      count(
        tl,
        one("[data-tracking] [data-count]"),
        0.55,
        barsOn.length * 0.06 + 0.6,
      );

      // Idle loops, started once the card has finished revealing.
      const float = gsap.to(cardEl, {
        y: -10,
        duration: 3.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      const wave = gsap.to(barsOn, {
        scaleY: 0.86,
        duration: 1.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: 0.1,
        transformOrigin: "50% 100%",
        paused: true,
      });
      tl.add(() => {
        float.play();
        wave.play();
      });

      return tl;
    };

    const showcase = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const drift = gsap.to(one("[data-drift]"), {
        scale: 1.07,
        duration: 9,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });

      tl.fromTo(
        one("[data-showcase]"),
        { clipPath: "inset(0% 0% 0% 100%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: m.reveal * 1.5,
          ease: "power4.out",
          clearProps: "clipPath",
        },
        0,
      )
        .fromTo(
          one("[data-showcase] img"),
          { scale: 1.4 },
          { scale: 1, duration: m.reveal * 2.4, ease: "power3.out" },
          0,
        )
        .add(stats(), 0.55)
        .add(() => drift.play());

      return tl;
    };

    /* ---------- ambient scroll effects ---------- */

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
            start: "top 85%",
            end: "top 35%",
            scrub: true,
          },
        },
      );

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
        depth: i === 0 ? 12 : -16,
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
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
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
        .add(showcase(), 0.1)
        .add(pills(), 0.35)
        .add(portrait(), 0.55)
        .add(info(), 0.75);
      ambient();
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one("[data-title]"), "top 85%").add(title());
      scrollTl(one("[data-pills]"), "top 88%").add(pills());
      scrollTl(one("[data-portrait-block]"), "top 85%").add(portrait());
      scrollTl(one("[data-info]"), "top 88%").add(info());
      scrollTl(one("[data-showcase]"), "top 85%").add(showcase());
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

  return (
    <section
      ref={rootRef}
      id="journey"
      aria-labelledby="journey-heading"
      className="relative flex min-h-svh items-center overflow-hidden bg-cream/50 py-16 md:py-20 lg:h-svh lg:min-h-[42rem] lg:py-[clamp(1.5rem,6svh,4.5rem)]"
    >
      <div className="container-wide lg:h-full">
        <div className="grid gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-12 lg:h-full lg:grid-cols-[961fr_707fr]">
          {/* ---------- Left column ---------- */}
          <div className="flex min-h-0 flex-col lg:h-full">
            <div data-title className="flex items-start justify-between gap-6">
              <h2
                id="journey-heading"
                className={cx(
                  "max-w-[16ch] text-[clamp(2.25rem,min(1rem_+_3.3vw,0.5rem_+_7svh),5rem)] font-light text-ink",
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

              <svg
                aria-hidden="true"
                viewBox="0 0 48 30"
                className="mt-[0.6em] hidden h-10 w-16 shrink-0 text-muted sm:block"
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
            </div>

            <ul
              data-pills
              className="mt-8 flex flex-wrap gap-3 lg:max-w-[88%] lg:mt-[clamp(1.25rem,4svh,2.5rem)]"
            >
              {content.pills.map((pill) => (
                <li key={pill} data-pill>
                  <span className="block rounded-banner bg-surface px-5 py-3.5 text-[clamp(0.875rem,0.55rem_+_0.55vw,1.125rem)] text-ink shadow-soft transition-ui hover:-translate-y-0.5 hover:bg-primary">
                    {pill}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-12 grid gap-8 md:grid-cols-[411fr_480fr] md:gap-x-[clamp(2rem,4vw,4.5rem)] lg:mt-[clamp(1.5rem,10svh,7rem)] lg:min-h-0 lg:flex-1 lg:grid-rows-[minmax(0,1fr)]">
              {/* Guide portrait */}
              <div
                data-portrait-block
                data-portrait
                className="relative isolate aspect-[411/512] overflow-hidden rounded-card bg-line md:aspect-auto md:h-full md:min-h-[24rem] lg:min-h-0"
              >
                <div data-parallax className="absolute -inset-[10%]">
                  <Image
                    src="/images/home/journey-guide.jpg"
                    alt={content.images.guide.alt}
                    fill
                    sizes="(min-width: 1024px) 24vw, (min-width: 768px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-scrim/55 via-transparent to-transparent"
                />
                <div
                  data-slots
                  className="absolute inset-x-0 bottom-0 p-[clamp(1.25rem,2vw,2rem)]"
                >
                  <p className="text-[clamp(0.75rem,0.5rem_+_0.4vw,1rem)] font-medium uppercase leading-tight text-on-dark">
                    {slotsPre}
                    <span data-count={content.guide.slotsLeft}>
                      {nf.format(content.guide.slotsLeft)}
                    </span>
                    {slotsPost}
                  </p>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-on-dark/30">
                    <div
                      data-progress
                      className="h-full origin-left rounded-full bg-primary"
                      style={{ width: `${content.guide.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Guide details */}
              <div
                data-info
                className="flex min-h-0 flex-col justify-between gap-10"
              >
                <div>
                  <p className="overflow-hidden pb-[0.1em]">
                    <span
                      data-name
                      className={cx(
                        "block text-[clamp(1.875rem,min(0.8rem_+_2.4vw,0.5rem_+_4.6svh),3.5rem)] font-light text-ink",
                        isBn
                          ? "leading-[1.35]"
                          : "leading-[1.05] tracking-[-0.03em]",
                      )}
                    >
                      {content.guide.name}
                    </span>
                  </p>
                  <p
                    data-role
                    className="mt-3 text-[clamp(1.0625rem,0.6rem_+_0.9vw,1.625rem)] font-light text-muted"
                  >
                    {content.guide.role}
                  </p>
                  <p
                    data-rating
                    className="mt-5 flex items-center gap-3 text-ink"
                  >
                    <svg
                      data-star
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-7 w-7 fill-accent"
                    >
                      <path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" />
                    </svg>
                    <span
                      data-count={content.guide.rating}
                      data-decimals="1"
                      className="text-2xl tabular-nums"
                    >
                      {ratingText}
                    </span>
                  </p>
                </div>

                <div>
                  <p
                    data-quote
                    className="max-w-[26ch] text-[clamp(1.0625rem,0.6rem_+_0.9vw,1.75rem)] font-light leading-snug text-body"
                  >
                    “{content.quote}”
                  </p>
                  <div data-book className="mt-6">
                    <Link
                      href={href}
                      className={cx("intro-book-button", focusRing)}
                    >
                      <span className="intro-book-button__label">
                        <span className="intro-book-button__text intro-book-button__text--out">
                          {content.button}
                        </span>
                        <span
                          className="intro-book-button__text intro-book-button__text--in"
                          aria-hidden="true"
                        >
                          {content.button}
                        </span>
                      </span>
                      <span
                        className="intro-book-button__chip"
                        aria-hidden="true"
                      >
                        <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--out" />
                        <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--in" />
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ---------- Right column: scenery + stats card ---------- */}
          <div
            data-showcase
            className="relative isolate aspect-[4/5] overflow-hidden rounded-card bg-line md:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-0"
          >
            <div data-parallax className="absolute -inset-[10%]">
              <div data-drift className="absolute inset-0">
                <Image
                  src="/images/home/journey-scenery.jpg"
                  alt={content.images.scenery.alt}
                  fill
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div
              data-card
              className="absolute inset-x-4 top-4 rounded-card bg-surface p-5 text-ink shadow-card sm:inset-x-[8%] sm:top-[6%] sm:p-6 lg:inset-x-[10%] lg:top-[7.5%] lg:p-[clamp(1.25rem,2.2vw,2.25rem)]"
            >
              <div className="grid grid-cols-2 gap-4">
                {card.stats.map((stat) => (
                  <div key={stat.label} data-stat>
                    <p
                      data-stat-fade
                      className="text-[11px] font-medium uppercase leading-tight tracking-tight sm:text-xs"
                    >
                      {stat.label}
                    </p>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span
                        data-count={stat.value}
                        className="text-[clamp(2rem,min(0.8rem_+_2.4vw,0.5rem_+_5svh),4rem)] font-light leading-none tracking-tight tabular-nums"
                      >
                        {nf.format(stat.value)}
                      </span>
                      <span
                        data-stat-fade
                        className="text-xs uppercase text-muted"
                      >
                        {stat.unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              <div
                data-tracking
                className="mt-[clamp(1rem,3svh,2rem)] flex items-baseline justify-between"
              >
                <p
                  data-stat-fade
                  className="text-[clamp(0.875rem,0.5rem_+_0.5vw,1.125rem)] font-light text-muted"
                >
                  {card.tracking.label}
                </p>
                <p className="text-sm font-medium tabular-nums">
                  <span data-count={card.tracking.value} data-suffix="%">
                    {nf.format(card.tracking.value)}%
                  </span>
                </p>
              </div>

              <div aria-hidden="true" className="mt-3 flex gap-1.5 sm:gap-2">
                {Array.from({ length: TOTAL_BARS }, (_, i) =>
                  i < filledBars ? (
                    <span
                      key={i}
                      data-bar-on
                      className="h-[clamp(2rem,5svh,3.5rem)] flex-1 rounded-full bg-ink"
                    />
                  ) : (
                    <span
                      key={i}
                      data-bar-off
                      className="bg-hatch-soft h-[clamp(2rem,5svh,3.5rem)] flex-1 rounded-full"
                    />
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

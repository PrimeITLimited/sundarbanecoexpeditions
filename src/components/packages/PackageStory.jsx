"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiMessageCircle, FiX } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Star,
  Words,
  countTween,
  dimFill,
  fadeUp,
  pointerFx,
  useIsoLayoutEffect,
  useSectionMotion,
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";
import { Cta, TONES, imageFor } from "@/components/packages/shared";
import { buildWhatsAppHref } from "@/lib/contact/links";

const H3 =
  "text-[clamp(1.375rem,0.9rem_+_0.9vw,2rem)] font-light tracking-[-0.02em]";

export default function PackageStory({
  item,
  index,
  total,
  labels,
  common,
  tone = "light",
  flip = false,
  lang,
}) {
  const rootRef = useRef(null);
  const prevDay = useRef(0);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const T = TONES[tone];
  const lh = isBn ? "leading-[1.5]" : "leading-snug";

  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const pad = useMemo(
    () => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
    [locale],
  );
  const ratingFmt = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const [day, setDay] = useState(0);
  const days = item.itinerary;
  const n = days.length;
  const current = days[Math.min(day, n - 1)];
  const pct = n > 1 ? (day / (n - 1)) * 100 : 100;

  const months = useMemo(() => {
    const f = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
    return item.chart.values.map((_, i) =>
      f.format(new Date(Date.UTC(2026, (item.chart.startMonth - 1 + i) % 12, 1))),
    );
  }, [locale, item.chart]);
  const best = item.chart.tipIndex;

  const waHref = buildWhatsAppHref(
    common.whatsapp,
    common.whatsappText.replace("{name}", item.name),
  );

  const tabId = (i) => `pkg-${item.id}-tab-${i}`;
  const onTabKey = (e) => {
    let next = day;
    if (e.key === "ArrowRight") next = (day + 1) % n;
    else if (e.key === "ArrowLeft") next = (day - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    setDay(next);
    document.getElementById(tabId(next))?.focus();
  };

  /* A new day slides its content in from the direction you are travelling. */
  useIsoLayoutEffect(() => {
    const from = prevDay.current;
    prevDay.current = day;
    if (from === day || reduced()) return;
    const root = rootRef.current;
    if (!root) return;
    const m = getMotion();
    const dir = day > from ? 1 : -1;
    const tween = gsap.fromTo(
      gsap.utils.toArray("[data-day-item]", root),
      { autoAlpha: 0, x: 28 * dir },
      {
        autoAlpha: 1,
        x: 0,
        duration: m.slide,
        ease: EASE.out,
        stagger: 0.07,
        clearProps: "opacity,visibility,transform",
      },
    );
    return () => tween.kill();
  }, [day]);

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const blk = (name) => one(`[data-block="${name}"]`);
    const inBlk = (name, sel) => gsap.utils.toArray(sel, blk(name));

    const mediaIn = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const tag = one("[data-tag]");
      wipe(
        tl,
        one("[data-media]"),
        one("[data-zoom]"),
        index % 2 === 0 ? "bottom" : "top",
        m,
        0,
      );
      fadeUp(tl, $("[data-media-info]"), m, 0.6, { stagger: 0.08, y: 18 });
      tl.fromTo(
        tag,
        { y: -110, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: m.slide * 1.8, ease: "bounce.out" },
        0.5,
      ).add(countTween(one("[data-tag] [data-count]"), locale, 1.4), 0.55);

      const idle = gsap.fromTo(
        tag,
        { rotation: -4 },
        {
          rotation: 4,
          duration: 2.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        },
      );
      tl.add(() => idle.play());
      return tl;
    };

    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, inBlk("head", "[data-kick]"), m, 0, { stagger: 0.08, y: 16 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, inBlk("head", "[data-head-item]"), m, 0.55, {
        stagger: 0.1,
        y: 22,
      });
      return tl;
    };

    const glance = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, inBlk("glance", "[data-tile]"), m, 0, { stagger: 0.09, y: 36 });
      inBlk("glance", "[data-count]").forEach((el, i) =>
        tl.add(countTween(el, locale, 1.4), 0.1 + i * 0.09),
      );
      tl.fromTo(
        inBlk("glance", "[data-dot]"),
        { scale: 0 },
        { scale: 1, duration: m.slide, ease: "back.out(2.4)", stagger: 0.08 },
        0.5,
      );
      return tl;
    };

    const included = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, inBlk("included", "[data-h]"), m, 0, { y: 16 });
      fadeUp(tl, inBlk("included", "[data-inc]"), m, 0.1, {
        stagger: 0.06,
        y: 20,
      });
      tl.fromTo(
        inBlk("included", "[data-check]"),
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", stagger: 0.06 },
        0.25,
      );
      return tl;
    };

    const itinerary = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, inBlk("itinerary", "[data-h]"), m, 0, { y: 16 });
      tl.fromTo(
        inBlk("itinerary", "[data-day-node]"),
        { scale: 0 },
        {
          scale: 1,
          duration: m.slide,
          ease: "back.out(2.4)",
          stagger: 0.1,
          clearProps: "transform",
        },
        0.1,
      );
      fadeUp(tl, inBlk("itinerary", "[data-day-panel]"), m, 0.3, { y: 30 });
      fadeUp(tl, inBlk("itinerary", "[data-day-item]"), m, 0.45, {
        stagger: 0.06,
        y: 16,
      });
      return tl;
    };

    const chart = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, inBlk("chart", "[data-h]"), m, 0, { y: 16 });
      tl.fromTo(
        inBlk("chart", "[data-bar]"),
        { scaleY: 0 },
        { scaleY: 1, duration: m.reveal, ease: "power3.out", stagger: 0.06 },
        0.15,
      )
        .fromTo(
          inBlk("chart", "[data-bartip]"),
          { autoAlpha: 0, y: 12, scale: 0.8 },
          { autoAlpha: 1, y: 0, scale: 1, duration: m.slide, ease: "back.out(2)" },
          m.reveal * 0.9,
        )
        .fromTo(
          inBlk("chart", "[data-month]"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: m.enter, stagger: 0.04 },
          0.3,
        );
      return tl;
    };

    const good = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, inBlk("good", "[data-h]"), m, 0, { y: 16 });
      fadeUp(tl, inBlk("good", "[data-row]"), m, 0.1, { stagger: 0.08, y: 18 });
      tl.fromTo(
        inBlk("good", "[data-chip]"),
        { autoAlpha: 0, scale: 0.85, y: 14 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: m.slide,
          ease: "back.out(1.6)",
          stagger: 0.05,
          clearProps: "opacity,visibility,transform",
        },
        0.2,
      );
      return tl;
    };

    const cta = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        inBlk("cta", "[data-cta-card]"),
        { autoAlpha: 0, y: 56, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal,
          clearProps: "opacity,visibility,transform",
        },
        0,
      );
      inBlk("cta", "[data-count]").forEach((el) =>
        tl.add(countTween(el, locale, 1.4), 0.3),
      );
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-media]"), "top 85%").add(mediaIn());
      [
        ["head", "top 82%", head],
        ["glance", "top 88%", glance],
        ["included", "top 85%", included],
        ["itinerary", "top 85%", itinerary],
        ["chart", "top 85%", chart],
        ["good", "top 90%", good],
        ["cta", "top 92%", cta],
      ].forEach(([name, start, build]) =>
        scrollTl(blk(name), start).add(build()),
      );

      dimFill(root, one("[data-title]"));

      // The photo drifts while the whole story scrolls past.
      gsap.fromTo(
        one("[data-parallax]"),
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

    mm.add(POINTER, () =>
      pointerFx(root, [{ el: one("[data-parallax]"), depth: 12 }], false),
    );
  });

  const glanceTile = cx("rounded-card p-[clamp(1rem,1.6vw,1.5rem)]", T.tile);
  const tileLabel = cx("text-xs font-medium uppercase", T.faint);
  const tileValue =
    "mt-3 text-[clamp(1.75rem,min(0.7rem_+_1.9vw,0.4rem_+_4svh),2.75rem)] font-light leading-none tabular-nums";

  return (
    <section
      ref={rootRef}
      id={`pkg-${item.id}`}
      aria-labelledby={`pkg-${item.id}-heading`}
      className={cx(
        "relative overflow-x-clip py-[clamp(4rem,12svh,9rem)]",
        T.section,
        T.text,
      )}
    >
      <div
        className={cx(
          "container-wide grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-12",
          flip ? "lg:grid-cols-[56fr_44fr]" : "lg:grid-cols-[44fr_56fr]",
        )}
      >
        {/* ---------- Sticky photo ---------- */}
        <div
          className={cx(
            "lg:sticky lg:top-[10svh] lg:self-start",
            flip && "lg:order-2",
          )}
        >
          <div
            data-media
            className="relative isolate aspect-[4/5] overflow-hidden rounded-card bg-ink/10 text-on-dark lg:aspect-auto lg:h-[min(46rem,82svh)]"
          >
            <div data-parallax className="absolute -inset-[8%]">
              <div data-zoom className="absolute inset-0">
                <Image
                  src={item.coverImage ?? imageFor(item.id)}
                  alt={item.name}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <span
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-scrim/70 via-transparent to-scrim/25"
            />

            <div className="absolute left-5 top-5 z-10 flex flex-col items-start gap-2">
              <span
                data-media-info
                className="rounded-pill bg-on-dark/15 px-3 py-1 text-xs tabular-nums backdrop-blur-md"
              >
                {pad.format(index + 1)} / {pad.format(total)}
              </span>
              {item.discount > 0 && (
                <span
                  data-media-info
                  className="rounded-pill bg-primary px-3 py-1 text-xs font-medium text-on-primary"
                >
                  {common.badge.replace("{percent}", nf.format(item.discount))}
                </span>
              )}
            </div>

            <div
              data-tag
              className="absolute right-[clamp(1rem,2.2vw,1.75rem)] top-0 z-20 origin-top"
            >
              <div className="relative min-w-[5.5rem] rounded-b-banner rounded-t-lg bg-accent px-3 pb-3 pt-7 text-center text-ink shadow-card">
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-2.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-ink/70 ring-4 ring-ink/10"
                />
                <p className="text-[10px] font-semibold uppercase tracking-wide">
                  {common.from}
                </p>
                <p className="mt-0.5 text-lg font-semibold leading-none tabular-nums">
                  <span data-count={item.price} data-prefix={common.currency}>
                    {common.currency}
                    {nf.format(item.price)}
                  </span>
                </p>
              </div>
            </div>

            <ul className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap gap-2 p-5">
              {item.highlights.map((h) => (
                <li
                  key={h}
                  data-media-info
                  className="rounded-pill bg-on-dark/15 px-3.5 py-1.5 text-sm backdrop-blur-md"
                >
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---------- Story ---------- */}
        <div className="min-w-0 space-y-[clamp(2.5rem,7svh,4.5rem)]">
          {/* Head */}
          <header data-block="head">
            <p
              data-kick
              className={cx("flex flex-wrap items-center gap-3 text-sm", T.faint)}
            >
              <span className="rounded-pill bg-primary px-3 py-1 text-xs font-medium text-on-primary">
                {labels.kicker} {pad.format(index + 1)}
              </span>
              <span>{labels.categories[item.category]}</span>
              {item.badge && (
                <span className="rounded-pill bg-accent px-3 py-1 text-xs font-medium text-ink">
                  {item.badge}
                </span>
              )}
            </p>

            <h2
              id={`pkg-${item.id}-heading`}
              data-title
              className={cx(
                "mt-5 text-[clamp(2.25rem,min(1rem_+_3.6vw,0.5rem_+_7.5svh),5.5rem)] font-light",
                isBn ? "leading-[1.3]" : "leading-[1.02] tracking-[-0.04em]",
              )}
            >
              <span className="sr-only">{item.name}</span>
              <span aria-hidden="true">
                <Words text={item.name} />
              </span>
            </h2>

            <p
              data-head-item
              className={cx(
                "mt-5 max-w-[34ch] text-[clamp(1.25rem,0.8rem_+_1vw,1.875rem)] font-light",
                isBn ? "leading-[1.5]" : "leading-[1.25]",
              )}
            >
              {item.short}
            </p>
            <p
              data-head-item
              className={cx(
                "mt-4 max-w-[56ch] text-[clamp(1rem,0.7rem_+_0.5vw,1.25rem)]",
                T.sub,
                isBn ? "leading-[1.8]" : "leading-relaxed",
              )}
            >
              {item.description}
            </p>
          </header>

          {/* At a glance */}
          <ul data-block="glance" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <li data-tile className={glanceTile}>
              <p className={tileLabel}>{labels.glance.duration}</p>
              <p className={tileValue}>
                <span data-count={item.days}>{nf.format(item.days)}</span>
                <span className={cx("ml-1.5 text-sm", T.faint)}>
                  {common.daysLabel}
                </span>
              </p>
              {item.nights > 0 && (
                <p className={cx("mt-2 text-sm", T.faint)}>
                  {nf.format(item.nights)} {common.nightsLabel}
                </p>
              )}
            </li>

            <li data-tile className={glanceTile}>
              <p className={tileLabel}>{labels.glance.group}</p>
              <p className={tileValue}>
                <span data-count={item.group}>{nf.format(item.group)}</span>
                <span className={cx("ml-1.5 text-sm", T.faint)}>
                  {common.guestsLabel}
                </span>
              </p>
            </li>

            <li data-tile className={glanceTile}>
              <p className={tileLabel}>{labels.glance.difficulty}</p>
              <p className={cx(tileValue, "leading-tight")}>
                {item.difficulty.label}
              </p>
              <p aria-hidden="true" className="mt-3 flex gap-1.5">
                {[1, 2, 3].map((lv) => (
                  <span
                    key={lv}
                    data-dot
                    className={cx(
                      "h-2.5 w-2.5 rounded-full",
                      lv <= item.difficulty.level ? "bg-primary" : T.rule,
                    )}
                  />
                ))}
              </p>
            </li>

            <li data-tile className={glanceTile}>
              <p className={tileLabel}>{labels.glance.rating}</p>
              <p className={cx(tileValue, "flex items-center gap-2")}>
                <Star className="h-7 w-7 fill-accent" />
                <span
                  data-count={item.rating}
                  data-decimals="1"
                >
                  {ratingFmt.format(item.rating)}
                </span>
              </p>
            </li>
          </ul>

          {/* What you get */}
          <div data-block="included">
            <h3 data-h className={cx(H3, isBn && "leading-[1.4]")}>
              {labels.included}
            </h3>
            <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {item.included.map((text) => (
                <li key={text} data-inc className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 fill-none stroke-on-primary"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path
                        data-check
                        d="M5 12.5l4.5 4.5L19 7.5"
                        pathLength="1"
                        strokeDasharray="1"
                      />
                    </svg>
                  </span>
                  <span className={cx("text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)]", lh)}>
                    {text}
                  </span>
                </li>
              ))}
            </ul>

            {item.excluded?.length > 0 && (
              <div data-inc className={cx("mt-7 rounded-banner p-4", T.inset)}>
                <p className={cx("text-sm font-medium", T.sub)}>
                  {labels.excluded}
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {item.excluded.map((text) => (
                    <li
                      key={text}
                      className={cx("inline-flex items-center gap-1.5 text-sm", T.faint)}
                    >
                      <FiX aria-hidden="true" className="h-4 w-4" />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Day by day */}
          <div data-block="itinerary">
            <h3 data-h className={cx(H3, isBn && "leading-[1.4]")}>
              {labels.itinerary}
            </h3>

            <div
              role="tablist"
              aria-label={labels.itinerary}
              onKeyDown={onTabKey}
              className="relative mt-8 flex justify-between [--dn:2.75rem]"
            >
              <span
                aria-hidden="true"
                className="absolute left-[calc(var(--dn)/2)] right-[calc(var(--dn)/2)] top-[calc(var(--dn)/2)] -translate-y-1/2"
              >
                <span className={cx("block h-px w-full", T.rule)} />
                <span
                  className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-primary transition-[width] duration-700 ease-[var(--ease-smooth-out)]"
                  style={{ width: `${pct}%` }}
                />
              </span>

              {days.map((d, i) => {
                const on = i === day;
                const reached = i <= day;
                return (
                  <button
                    key={d.title}
                    type="button"
                    role="tab"
                    id={tabId(i)}
                    aria-selected={on}
                    aria-controls={`pkg-${item.id}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setDay(i)}
                    className={cx(
                      "group relative z-10 flex flex-col items-center gap-2 rounded-lg",
                      T.focus,
                    )}
                  >
                    <span
                      data-day-node
                      className={cx(
                        "relative grid h-[var(--dn)] w-[var(--dn)] place-items-center rounded-full border text-sm tabular-nums transition-[background-color,border-color,color] duration-500",
                        reached
                          ? "border-primary bg-primary text-on-primary"
                          : T.node,
                      )}
                    >
                      {on && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 animate-ping rounded-full bg-primary/40 [animation-duration:2.4s]"
                        />
                      )}
                      <span className="relative">{pad.format(i + 1)}</span>
                    </span>
                    <span
                      className={cx(
                        "text-xs transition-colors duration-300",
                        on ? "font-medium" : T.faint,
                      )}
                    >
                      {labels.day} {nf.format(i + 1)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              data-day-panel
              role="tabpanel"
              id={`pkg-${item.id}-panel`}
              aria-labelledby={tabId(day)}
              className={cx(
                "mt-8 rounded-card p-[clamp(1.25rem,2.4vw,2rem)]",
                T.tile,
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p
                    data-day-item
                    className={cx("text-sm font-medium uppercase", T.faint)}
                  >
                    {labels.day} {nf.format(day + 1)}
                  </p>
                  <h4
                    data-day-item
                    className={cx(
                      "mt-1 text-[clamp(1.375rem,0.9rem_+_1vw,2rem)] font-light",
                      isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.025em]",
                    )}
                  >
                    {current.title}
                  </h4>
                </div>
                {current.meals?.length > 0 && (
                  <ul data-day-item className="flex flex-wrap gap-2">
                    {current.meals.map((k) => (
                      <li
                        key={k}
                        className={cx("rounded-pill px-3 py-1 text-xs", T.chip)}
                      >
                        {labels.meals[k]}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p
                data-day-item
                className={cx(
                  "mt-3 max-w-[56ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)]",
                  T.sub,
                  isBn ? "leading-[1.8]" : "leading-relaxed",
                )}
              >
                {current.text}
              </p>

              <ol className="mt-5 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
                {current.slots.map((slot, si) => (
                  <li
                    key={`${day}-${si}`}
                    data-day-item
                    className={cx("rounded-banner p-4", T.inset)}
                  >
                    <p className={cx("text-xs font-medium uppercase", T.faint)}>
                      {labels.times[si]}
                    </p>
                    <p className={cx("mt-1.5 text-sm", isBn ? "leading-[1.7]" : "leading-relaxed")}>
                      {slot}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Best time */}
          <div data-block="chart">
            <h3 data-h className={cx(H3, isBn && "leading-[1.4]")}>
              {labels.bestTime}
            </h3>
            <p data-h className={cx("mt-1 text-sm", T.faint)}>
              {item.chart.label}
            </p>

            <div className="mt-10 [--ch:clamp(9rem,20svh,13rem)] [--g:clamp(0.25rem,0.9vw,0.75rem)]">
              <div className="flex h-[var(--ch)] items-end gap-[var(--g)]">
                {item.chart.values.map((v, i) => (
                  <div
                    key={i}
                    tabIndex={0}
                    role="img"
                    aria-label={`${months[i]}: ${nf.format(v)}%`}
                    className="group/bar relative flex h-full flex-1 flex-col justify-end outline-none"
                  >
                    {i === best ? (
                      <span
                        className="absolute left-1/2 z-10 -translate-x-1/2"
                        style={{ bottom: `calc(${v}% + 0.6rem)` }}
                      >
                        <span
                          data-bartip
                          className="block whitespace-nowrap rounded-lg bg-accent px-2.5 py-1 text-xs font-semibold text-ink"
                        >
                          {item.chart.tip}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={cx(
                          "pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium opacity-0 transition-opacity duration-200 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100",
                          T.tip,
                        )}
                        style={{ bottom: `calc(${v}% + 0.6rem)` }}
                      >
                        {nf.format(v)}%
                      </span>
                    )}
                    <div
                      data-bar
                      className={cx(
                        "w-full rounded-t-[0.6rem] transition-colors duration-300",
                        i === best ? T.best : T.bar,
                      )}
                      style={{ height: `${v}%`, transformOrigin: "50% 100%" }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-[var(--g)]">
                {months.map((mo, i) => (
                  <span
                    key={i}
                    data-month
                    className={cx(
                      "flex-1 truncate text-center text-xs",
                      i === best ? "font-semibold" : T.faint,
                    )}
                  >
                    {mo}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Good to know + bring */}
          <div data-block="good" className="grid gap-10 sm:grid-cols-2">
            <div>
              <h3 data-h className={cx(H3, isBn && "leading-[1.4]")}>
                {labels.goodToKnow}
              </h3>
              <dl className={cx("mt-4 divide-y", T.divide)}>
                {item.good.map((row) => (
                  <div
                    key={row.label}
                    data-row
                    className="flex items-start justify-between gap-6 py-3"
                  >
                    <dt className={cx("text-sm", T.faint)}>{row.label}</dt>
                    <dd className={cx("text-right text-sm", lh)}>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 data-h className={cx(H3, isBn && "leading-[1.4]")}>
                {labels.bring}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {item.bring.map((b) => (
                  <li
                    key={b}
                    data-chip
                    className={cx("rounded-pill px-3.5 py-2 text-sm", T.chip)}
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Price + book */}
          <div data-block="cta">
            <div
              data-cta-card
              className="rounded-card bg-surface p-[clamp(1.25rem,2.4vw,2rem)] text-ink shadow-card"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="text-sm text-ink/60">{common.from}</p>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[clamp(2.25rem,min(1rem_+_3vw,0.5rem_+_6svh),4rem)] font-light leading-none tabular-nums">
                    <span data-count={item.price} data-prefix={common.currency}>
                      {common.currency}
                      {nf.format(item.price)}
                    </span>
                    <span className="text-base text-ink/60">
                      {common.perPerson}
                    </span>
                  </p>
                </div>
                <div className="w-full sm:w-72">
                  <Cta href={href} text={common.bookNow} className="w-full" />
                </div>
              </div>

              <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <a
                  href={waHref ?? undefined}
                  target={waHref ? "_blank" : undefined}
                  rel={waHref ? "noopener noreferrer" : undefined}
                  aria-disabled={!waHref || undefined}
                  className="inline-flex items-center gap-2 font-medium text-ink underline decoration-primary decoration-2 underline-offset-4"
                >
                  <FiMessageCircle aria-hidden="true" className="h-4 w-4" />
                  {common.askWhatsapp}
                </a>
                <Link
                  href={href}
                  className="font-medium text-ink/70 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-ink"
                >
                  {common.askQuestion}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

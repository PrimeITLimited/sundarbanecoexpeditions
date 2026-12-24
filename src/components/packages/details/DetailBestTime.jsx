"use client";

import { useMemo, useRef, useState } from "react";
import { FiStar } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  Words,
  countTween,
  dimFill,
  fadeUp,
  useIsoLayoutEffect,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { FOCUS_LIGHT } from "@/components/packages/shared";
import { levelFor, monthLabels } from "@/components/packages/details/helpers";

export default function DetailBestTime({ item, content, story, lang }) {
  const rootRef = useRef(null);
  const numRef = useRef(null);
  const ringRef = useRef(null);
  const shown = useRef(null);
  const first = useRef(true);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const { values, startMonth, tipIndex } = item.chart;
  const best = tipIndex;
  const [sel, setSel] = useState(best);
  const v = values[sel];
  const level = levelFor(content.levels, v);

  const short = useMemo(
    () => monthLabels(locale, startMonth, values.length, "short"),
    [locale, startMonth, values.length],
  );
  const long = useMemo(
    () => monthLabels(locale, startMonth, values.length, "long"),
    [locale, startMonth, values.length],
  );

  const peak = useMemo(() => {
    const idx = values
      .map((x, i) => (x >= content.levels[0].min ? i : -1))
      .filter((i) => i >= 0);
    const list = idx.length ? idx : [best];
    return list.length > 1
      ? `${long[list[0]]} – ${long[list[list.length - 1]]}`
      : long[list[0]];
  }, [values, content.levels, long, best]);

  if (shown.current === null) shown.current = v;

  /* Selecting a month: the score ring and number glide to the new value. */
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const num = numRef.current;
    const ring = ringRef.current;
    const root = rootRef.current;
    if (!num || !ring) return;

    if (reduced()) {
      num.textContent = `${nf.format(v)}%`;
      ring.style.strokeDashoffset = String(1 - v / 100);
      shown.current = v;
      return;
    }

    const state = { v: shown.current };
    const a = gsap.to(state, {
      v,
      duration: 0.8,
      ease: "power2.out",
      onUpdate: () => {
        shown.current = state.v;
        num.textContent = `${nf.format(Math.round(state.v))}%`;
      },
    });
    const b = gsap.to(ring, {
      strokeDashoffset: 1 - v / 100,
      duration: 0.8,
      ease: "power2.out",
    });
    const c = gsap.fromTo(
      root.querySelectorAll("[data-sel-item]"),
      { autoAlpha: 0, y: 14 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: EASE.out,
        clearProps: "opacity,visibility,transform",
      },
    );
    return () => {
      a.kill();
      b.kill();
      c.kill();
    };
  }, [sel]);

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, one("[data-text]"), m, 0.5);
      return tl;
    };

    const chart = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-bar]"),
        { scaleY: 0 },
        { scaleY: 1, duration: m.reveal, ease: "power3.out", stagger: 0.06 },
        0,
      )
        .fromTo(
          $("[data-month]"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: m.enter, stagger: 0.04 },
          0.2,
        )
        .fromTo(
          one("[data-best]"),
          { autoAlpha: 0, y: 12, scale: 0.8 },
          { autoAlpha: 1, y: 0, scale: 1, duration: m.slide, ease: "back.out(2)" },
          m.reveal * 0.9,
        );
      return tl;
    };

    const panel = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-panel]"),
        { autoAlpha: 0, y: 56, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal,
          clearProps: "opacity,visibility,transform",
        },
        0,
      )
        .fromTo(
          one("[data-ring]"),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 1 - v / 100, duration: 1.2, ease: "power2.out" },
          0.3,
        )
        .add(countTween(one("[data-score]"), locale, 1.2), 0.3);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 82%").add(head());
      scrollTl(one("[data-chart]"), "top 85%").add(chart());
      scrollTl(one("[data-panel]"), "top 88%").add(panel());
      dimFill(root, one("[data-title]"));
    });
  });

  return (
    <section
      ref={rootRef}
      id="pd-best-time"
      aria-labelledby="pd-best-time-heading"
      className="relative scroll-mt-32 overflow-hidden bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div data-head>
          <p
            data-kicker
            className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
          >
            {content.kicker}
          </p>
          <h2
            id="pd-best-time-heading"
            data-title
            className={cx(
              "mt-5 max-w-[18ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>
          <p
            data-text
            className={cx(
              "mt-5 max-w-[44ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          {/* Chart */}
          <div data-chart className="[--ch:clamp(14rem,32svh,22rem)] [--g:clamp(0.375rem,1vw,0.875rem)]">
            <p className="mb-6 text-sm text-ink/60">{item.chart.label}</p>
            <div
              role="group"
              aria-label={item.chart.label}
              className="flex h-[var(--ch)] items-end gap-[var(--g)]"
            >
              {values.map((val, i) => {
                const on = i === sel;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${long[i]}: ${nf.format(val)}%`}
                    onClick={() => setSel(i)}
                    className={cx(
                      "group/bar relative flex h-full flex-1 flex-col justify-end rounded-t-lg",
                      FOCUS_LIGHT,
                    )}
                  >
                    {i === best && (
                      <span
                        className="absolute left-1/2 z-10 -translate-x-1/2"
                        style={{ bottom: `calc(${val}% + 0.6rem)` }}
                      >
                        <span
                          data-best
                          className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-accent px-2.5 py-1 text-xs font-semibold text-ink"
                        >
                          <FiStar aria-hidden="true" className="h-3 w-3" />
                          {item.chart.tip}
                        </span>
                      </span>
                    )}
                    <span
                      data-bar
                      className={cx(
                        "block w-full rounded-t-[0.6rem] transition-[background-color,transform] duration-300 group-active/bar:scale-y-95",
                        on ? "bg-primary" : "bg-ink/15 group-hover/bar:bg-ink/30",
                      )}
                      style={{ height: `${val}%`, transformOrigin: "50% 100%" }}
                    />
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-[var(--g)]">
              {short.map((mo, i) => (
                <span
                  key={i}
                  data-month
                  className={cx(
                    "flex-1 truncate text-center text-xs transition-colors duration-300",
                    i === sel ? "font-semibold text-ink" : "text-ink/55",
                  )}
                >
                  {mo}
                </span>
              ))}
            </div>
          </div>

          {/* Selected month */}
          <div
            data-panel
            aria-live="polite"
            className="rounded-card bg-surface p-[clamp(1.25rem,2.4vw,2.25rem)] shadow-card"
          >
            <div className="flex items-center justify-between gap-5">
              <div className="min-w-0">
                <p data-sel-item className="text-sm text-ink/55">
                  {content.selected}
                </p>
                <p
                  data-sel-item
                  className={cx(
                    "mt-1 text-[clamp(1.75rem,min(0.8rem_+_1.8vw,0.4rem_+_4svh),3rem)] font-light text-ink",
                    isBn ? "leading-[1.3]" : "leading-none tracking-[-0.03em]",
                  )}
                >
                  {long[sel]}
                </p>
              </div>

              <div className="relative grid h-[clamp(5.5rem,9vw,7.5rem)] w-[clamp(5.5rem,9vw,7.5rem)] shrink-0 place-items-center">
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full -rotate-90"
                  fill="none"
                >
                  <circle cx="50" cy="50" r="44" strokeWidth="7" className="stroke-ink/10" />
                  <circle
                    ref={ringRef}
                    data-ring
                    cx="50"
                    cy="50"
                    r="44"
                    strokeWidth="7"
                    strokeLinecap="round"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - v / 100}
                    className="stroke-primary"
                  />
                </svg>
                <span
                  ref={numRef}
                  data-score
                  data-count={v}
                  data-suffix="%"
                  className="relative text-xl font-medium tabular-nums text-ink"
                >
                  {nf.format(v)}%
                </span>
              </div>
            </div>

            <p
              data-sel-item
              className="mt-5 inline-flex items-center gap-2 rounded-pill bg-primary/10 px-3 py-1.5 text-sm font-medium text-ink"
            >
              <span className="h-2 w-2 rounded-full bg-primary" />
              {level.label}
            </p>
            <p
              data-sel-item
              className={cx(
                "mt-3 text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)] text-ink/70",
                isBn ? "leading-[1.8]" : "leading-relaxed",
              )}
            >
              {level.text}
            </p>

            <p className="mt-6 border-t border-ink/10 pt-4 text-sm text-ink/60">
              {content.peak}:{" "}
              <span className="font-medium text-ink">{peak}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

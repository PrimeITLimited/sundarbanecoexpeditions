"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiCheck, FiRotateCcw } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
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
import { Cta, FOCUS_WHITE, detailsHref, imageFor, spanOf } from "@/components/packages/shared";

function scoreItem(item, answers) {
  let got = 0;
  let max = 0;
  const hits = [];
  if (answers.vibe) {
    max += 3;
    if (item.match.vibes.includes(answers.vibe)) {
      got += 3;
      hits.push("vibe");
    }
  }
  if (answers.span) {
    max += 2;
    if (spanOf(item.days) === answers.span) {
      got += 2;
      hits.push("span");
    }
  }
  if (answers.who) {
    max += 1;
    if (item.match.who.includes(answers.who)) {
      got += 1;
      hits.push("who");
    }
  }
  return { got, max, hits, pct: max ? Math.round((got / max) * 100) : 0 };
}

export default function PackagesFinder({ content, items, common, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const pad = useMemo(
    () => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
    [locale],
  );

  const [answers, setAnswers] = useState({ vibe: null, span: null, who: null });
  const answered = Object.values(answers).filter(Boolean).length;
  const total = content.questions.length;

  const result = useMemo(() => {
    if (!answered) return null;
    const scored = items.map((item, order) => ({
      item,
      order,
      ...scoreItem(item, answers),
    }));
    scored.sort(
      (a, b) =>
        b.got - a.got || b.item.rating - a.item.rating || a.order - b.order,
    );
    return scored[0];
  }, [items, answers, answered]);

  const reasons = useMemo(() => {
    if (!result) return [];
    return result.hits
      .map((dim) => {
        const q = content.questions.find((x) => x.id === dim);
        return q?.options.find((o) => o.id === answers[dim])?.label;
      })
      .filter(Boolean);
  }, [result, answers, content.questions]);

  const reset = () => setAnswers({ vibe: null, span: null, who: null });

  /* Every time the best match changes, the card re-assembles itself. */
  const resultKey = result ? `${result.item.id}:${result.pct}` : "none";
  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !result || reduced()) return;
    const m = getMotion();
    const q = (s) => gsap.utils.toArray(s, root);

    const tl = gsap.timeline({ defaults: { ease: EASE.out } });
    tl.fromTo(
      root.querySelector("[data-r-media]"),
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: m.reveal * 1.1,
        ease: "power4.inOut",
        clearProps: "clipPath",
      },
      0,
    )
      .fromTo(
        root.querySelector("[data-r-media] img"),
        { scale: 1.3 },
        { scale: 1, duration: m.reveal * 1.8, ease: "power3.out" },
        0,
      )
      .fromTo(
        q("[data-r-item]"),
        { autoAlpha: 0, y: 22 },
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
        q("[data-r-ring]"),
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 1 - result.pct / 100,
          duration: 1.2,
          ease: "power2.out",
        },
        0.4,
      );

    const pctEl = root.querySelector("[data-r-pct]");
    if (pctEl) tl.add(countTween(pctEl, locale, 1.1), 0.4);

    return () => tl.kill();
  }, [resultKey]);

  /* ---------- scroll intro ---------- */
  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const left = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, one("[data-text]"), m, 0.5);
      fadeUp(tl, $("[data-q]"), m, 0.7, { stagger: 0.12, y: 26 });
      tl.fromTo(
        $("[data-opt]"),
        { autoAlpha: 0, scale: 0.85, y: 14 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: m.slide,
          ease: "back.out(1.6)",
          stagger: 0.04,
          clearProps: "opacity,visibility,transform",
        },
        0.85,
      );
      return tl;
    };

    const right = () => {
      const tl = gsap.timeline();
      fadeUp(tl, one("[data-result-wrap]"), m, 0, { y: 60 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-left]"), "top 82%").add(left());
      scrollTl(one("[data-result-wrap]"), "top 88%").add(right());
      dimFill(root, one("[data-title]"));
    });
  });

  return (
    <section
      ref={rootRef}
      id="packages-finder"
      aria-labelledby="packages-finder-heading"
      className="relative overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 lg:grid-cols-2 lg:items-start">
        {/* Questions */}
        <div data-left>
          <p
            data-kicker
            className="inline-flex items-center gap-2 rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
          >
            {content.kicker}
          </p>

          <h2
            id="packages-finder-heading"
            data-title
            className={cx(
              "mt-5 max-w-[14ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light text-ink",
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
              "mt-5 max-w-[42ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>

          <div className="mt-10 space-y-8">
            {content.questions.map((q, qi) => (
              <fieldset key={q.id} data-q>
                <legend className="flex items-center gap-3 text-[clamp(1.0625rem,0.8rem_+_0.5vw,1.375rem)] font-medium text-ink">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-ink/5 text-sm tabular-nums">
                    {pad.format(qi + 1)}
                  </span>
                  {q.label}
                </legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {q.options.map((o) => (
                    <label key={o.id} data-opt className="relative cursor-pointer">
                      <input
                        type="radio"
                        name={`finder-${q.id}`}
                        value={o.id}
                        checked={answers[q.id] === o.id}
                        onChange={() =>
                          setAnswers((a) => ({ ...a, [q.id]: o.id }))
                        }
                        className="peer sr-only"
                      />
                      <span className="block rounded-pill border border-ink/15 bg-bg px-4 py-2.5 text-[15px] text-ink transition-[background-color,color,border-color,transform] duration-300 hover:border-ink/40 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-active:scale-95">
                        {o.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-3 text-sm text-ink/65">
              <span
                aria-hidden="true"
                className="h-[3px] w-28 overflow-hidden rounded-full bg-ink/10"
              >
                <span
                  className="block h-full bg-primary transition-[width] duration-500 ease-[var(--ease-smooth-out)]"
                  style={{ width: `${(answered / total) * 100}%` }}
                />
              </span>
              {content.progress
                .replace("{count}", nf.format(answered))
                .replace("{total}", nf.format(total))}
            </div>

            {answered > 0 && (
              <button
                type="button"
                onClick={reset}
                className={cx(
                  "inline-flex items-center gap-2 rounded-pill px-3 py-2 text-sm font-medium text-ink/70 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-ink",
                  FOCUS_WHITE,
                )}
              >
                <FiRotateCcw aria-hidden="true" className="h-4 w-4" />
                {content.reset}
              </button>
            )}
          </div>
        </div>

        {/* Result */}
        <div data-result-wrap className="lg:sticky lg:top-[12svh]">
          {result ? (
            <article
              aria-live="polite"
              className="overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-ink/5"
            >
              <div
                data-r-media
                className="relative aspect-[16/10] overflow-hidden bg-ink/10"
              >
                <div className="absolute -inset-[6%]">
                  <Image
                    src={result.item.coverImage ?? imageFor(result.item.id)}
                    alt={result.item.name}
                    fill
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-scrim/55 via-transparent to-transparent"
                />
                <p className="absolute left-5 top-5 rounded-pill bg-on-dark/15 px-3 py-1 text-xs text-on-dark backdrop-blur-md">
                  {content.bestMatch}
                </p>

                <div className="absolute bottom-4 right-4 z-10 grid h-[clamp(4.5rem,8vw,6rem)] w-[clamp(4.5rem,8vw,6rem)] place-items-center rounded-full bg-surface text-ink shadow-card">
                  <svg
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full -rotate-90"
                    fill="none"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      strokeWidth="6"
                      className="stroke-ink/10"
                    />
                    <circle
                      data-r-ring
                      cx="50"
                      cy="50"
                      r="44"
                      strokeWidth="6"
                      strokeLinecap="round"
                      pathLength="1"
                      strokeDasharray="1"
                      strokeDashoffset={1 - result.pct / 100}
                      className="stroke-primary"
                    />
                  </svg>
                  <span className="relative text-center leading-none">
                    <span
                      data-r-pct
                      data-count={result.pct}
                      data-suffix="%"
                      className="block text-xl font-medium tabular-nums"
                    >
                      {nf.format(result.pct)}%
                    </span>
                    <span className="mt-1 block text-[10px] uppercase">
                      {content.match}
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-[clamp(1.25rem,2.4vw,2rem)]">
                <h3
                  data-r-item
                  className={cx(
                    "text-[clamp(1.5rem,0.8rem_+_1.6vw,2.5rem)] font-light text-ink",
                    isBn ? "leading-[1.4]" : "leading-[1.08] tracking-[-0.03em]",
                  )}
                >
                  {result.item.name}
                </h3>
                <p
                  data-r-item
                  className={cx(
                    "mt-2 max-w-[44ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)] text-ink/70",
                    isBn ? "leading-[1.7]" : "leading-relaxed",
                  )}
                >
                  {result.item.short}
                </p>

                {result.pct === 0 ? (
                  <p data-r-item className="mt-4 text-sm text-ink/70">
                    {content.noMatch}
                  </p>
                ) : (
                  <div data-r-item className="mt-4">
                    <p className="text-sm font-medium text-ink">{content.why}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {reasons.map((r) => (
                        <li
                          key={r}
                          className="inline-flex items-center gap-1.5 rounded-pill bg-primary/10 px-3 py-1.5 text-sm text-ink"
                        >
                          <FiCheck
                            aria-hidden="true"
                            className="h-4 w-4 text-primary"
                          />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {answered < total && (
                  <p data-r-item className="mt-3 text-sm text-ink/55">
                    {content.partial}
                  </p>
                )}

                <dl
                  data-r-item
                  className="mt-5 grid grid-cols-3 gap-3 rounded-banner bg-bg p-4 text-ink"
                >
                  <div>
                    <dt className="text-xs text-ink/60">{common.from}</dt>
                    <dd className="mt-1 text-lg font-medium tabular-nums">
                      {common.currency}
                      {nf.format(result.item.price)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink/60">{common.daysLabel}</dt>
                    <dd className="mt-1 text-lg font-medium tabular-nums">
                      {nf.format(result.item.days)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink/60">{common.guestsLabel}</dt>
                    <dd className="mt-1 text-lg font-medium tabular-nums">
                      {nf.format(result.item.group)}
                    </dd>
                  </div>
                </dl>

                <div
                  data-r-item
                  className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3"
                >
                  <div className="w-full sm:w-64">
                    <Cta href={href} text={common.bookNow} className="w-full" />
                  </div>
                  <Link
                    href={detailsHref(lang, result.item.id)}
                    className={cx(
                      "text-[15px] font-medium text-ink underline decoration-primary decoration-2 underline-offset-4",
                      FOCUS_WHITE,
                    )}
                  >
                    {content.seeDetails}
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="grid min-h-[26rem] place-items-center rounded-card border-2 border-dashed border-ink/20 p-8 text-center">
              <div>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  className="mx-auto h-20 w-20 animate-spin text-primary [animation-duration:18s]"
                  fill="none"
                  stroke="currentColor"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    strokeWidth="3"
                    strokeDasharray="4 9"
                    strokeLinecap="round"
                  />
                </svg>
                <p
                  className={cx(
                    "mx-auto mt-5 max-w-[26ch] text-[clamp(1.0625rem,0.8rem_+_0.5vw,1.375rem)] font-light text-ink/70",
                    isBn ? "leading-[1.6]" : "leading-snug",
                  )}
                >
                  {content.placeholder}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

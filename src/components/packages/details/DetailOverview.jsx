"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Star,
  Words,
  countTween,
  dimFill,
  fadeUp,
  tiltCards,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

export default function DetailOverview({ item, content, story, common, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const ratingFmt = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const who = Array.from(new Set(item.match?.who ?? []));

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const left = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, one("[data-statement]"), m, 0.5);
      fadeUp(tl, $("[data-who]"), m, 0.8, { stagger: 0.07, y: 16 });
      return tl;
    };

    const tiles = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, $("[data-tile]"), m, 0, { stagger: 0.09, y: 40 });
      $("[data-tile] [data-count]").forEach((el, i) =>
        tl.add(countTween(el, locale, 1.4), 0.1 + i * 0.09),
      );
      tl.fromTo(
        $("[data-dot]"),
        { scale: 0 },
        { scale: 1, duration: m.slide, ease: "back.out(2.4)", stagger: 0.08 },
        0.5,
      );
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-left]"), "top 82%").add(left());
      scrollTl(one("[data-tiles]"), "top 88%").add(tiles());
      dimFill(root, one("[data-title]"));
      dimFill(root, one("[data-statement]"), {
        start: "top 80%",
        end: "bottom 55%",
        selector: "[data-s-word]",
      });
    });

    mm.add(POINTER, () => tiltCards($("[data-tilt]"), 5));
  });

  const label = "text-xs font-medium uppercase text-ink/55";
  const value =
    "mt-3 text-[clamp(1.75rem,min(0.7rem_+_1.9vw,0.4rem_+_4svh),2.75rem)] font-light leading-none tabular-nums text-ink";

  return (
    <section
      ref={rootRef}
      id="pd-overview"
      aria-labelledby="pd-overview-heading"
      className="relative scroll-mt-32 overflow-hidden bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div data-left>
          <p
            data-kicker
            className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
          >
            {content.kicker}
          </p>

          <h2
            id="pd-overview-heading"
            data-title
            className={cx(
              "mt-5 max-w-[16ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>

          <p
            data-statement
            className={cx(
              "mt-[clamp(1.5rem,4svh,2.5rem)] max-w-[34ch] text-[clamp(1.25rem,0.8rem_+_1.2vw,2.125rem)] font-light text-ink",
              isBn ? "leading-[1.6]" : "leading-[1.3]",
            )}
          >
            <span className="sr-only">{item.description}</span>
            <span aria-hidden="true">
              <Words text={item.description} attr="data-s-word" />
            </span>
          </p>

          {who.length > 0 && (
            <div className="mt-8">
              <p className="text-sm font-medium text-ink/60">{content.perfect}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {who.map((w) => (
                  <li
                    key={w}
                    data-who
                    className="rounded-pill bg-surface px-4 py-2 text-sm text-ink shadow-soft"
                  >
                    {content.who[w] ?? w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <ul data-tiles className="grid grid-cols-2 gap-3">
          <li data-tile>
            <div data-tilt className="h-full rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-soft">
              <p className={label}>{story.glance.duration}</p>
              <p className={value}>
                <span data-count={item.days}>{nf.format(item.days)}</span>
                <span className="ml-1.5 text-sm text-ink/55">{common.daysLabel}</span>
              </p>
            </div>
          </li>

          <li data-tile>
            <div data-tilt className="h-full rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-soft">
              <p className={label}>{content.nights}</p>
              <p className={value}>
                <span data-count={item.nights}>{nf.format(item.nights)}</span>
                <span className="ml-1.5 text-sm text-ink/55">{common.nightsLabel}</span>
              </p>
            </div>
          </li>

          <li data-tile>
            <div data-tilt className="h-full rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-soft">
              <p className={label}>{story.glance.group}</p>
              <p className={value}>
                <span data-count={item.group}>{nf.format(item.group)}</span>
                <span className="ml-1.5 text-sm text-ink/55">{common.guestsLabel}</span>
              </p>
            </div>
          </li>

          <li data-tile>
            <div data-tilt className="h-full rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-soft">
              <p className={label}>{story.glance.difficulty}</p>
              <p className={cx(value, "leading-tight")}>{item.difficulty.label}</p>
              <p aria-hidden="true" className="mt-3 flex gap-1.5">
                {[1, 2, 3].map((lv) => (
                  <span
                    key={lv}
                    data-dot
                    className={cx(
                      "h-2.5 w-2.5 rounded-full",
                      lv <= item.difficulty.level ? "bg-primary" : "bg-ink/15",
                    )}
                  />
                ))}
              </p>
            </div>
          </li>

          <li data-tile>
            <div data-tilt className="h-full rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-soft">
              <p className={label}>{content.stay}</p>
              <p className="mt-3 text-[clamp(1.125rem,0.8rem_+_0.6vw,1.5rem)] font-light leading-snug text-ink">
                {item.compare.stay}
              </p>
            </div>
          </li>

          <li data-tile>
            <div data-tilt className="h-full rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-soft">
              <p className={label}>{story.glance.rating}</p>
              <p className={cx(value, "flex items-center gap-2")}>
                <Star className="h-7 w-7 fill-accent" />
                <span data-count={item.rating} data-decimals="1">
                  {ratingFmt.format(item.rating)}
                </span>
              </p>
            </div>
          </li>

          <li data-tile className="col-span-2">
            <div data-tilt className="rounded-card bg-primary p-[clamp(1rem,1.6vw,1.5rem)] text-on-primary">
              <p className="text-xs font-medium uppercase text-on-primary/70">
                {content.meals}
              </p>
              <p className="mt-2 text-[clamp(1.125rem,0.8rem_+_0.6vw,1.5rem)] font-light">
                {item.compare.meals}
              </p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}

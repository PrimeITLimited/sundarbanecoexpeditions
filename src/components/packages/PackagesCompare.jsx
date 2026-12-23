"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  ArrowIcon,
  Star,
  Words,
  dimFill,
  fadeUp,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { Cta, detailsHref, imageFor } from "@/components/packages/shared";

export default function PackagesCompare({ content, items, common, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const ratingFmt = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const [hot, setHot] = useState(-1);

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline();
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-text]"), m, 0.4);
      return tl;
    };

    const table = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-table-wrap]"), m, 0, { y: 50 });
      fadeUp(tl, $("[data-head-cell]"), m, 0.2, { stagger: 0.1, y: 36 });
      fadeUp(tl, $("[data-cell]"), m, 0.5, { stagger: 0.018, y: 14 });
      tl.fromTo(
        $("[data-check]"),
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", stagger: 0.03 },
        0.8,
      );
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 85%").add(head());
      scrollTl(one("[data-table-wrap]"), "top 85%").add(table());
      dimFill(root, one("[data-title]"));
    });
  });

  const renderValue = (row, item) => {
    switch (row.type) {
      case "days":
        return `${nf.format(item.days)} ${common.daysLabel}`;
      case "group":
        return common.upTo.replace("{count}", nf.format(item.group));
      case "price":
        return (
          <span className="font-medium tabular-nums">
            {common.currency}
            {nf.format(item.price)}
          </span>
        );
      case "rating":
        return (
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Star className="h-4 w-4 fill-accent" />
            {ratingFmt.format(item.rating)}
          </span>
        );
      case "tip":
        return item.chart.tip;
      case "bool":
        return item.compare[row.id] ? (
          <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-primary">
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
            <span className="sr-only">{content.yes}</span>
          </span>
        ) : (
          <span className="text-ink/35">
            <span aria-hidden="true">—</span>
            <span className="sr-only">{content.no}</span>
          </span>
        );
      default:
        return item.compare[row.id] ?? "—";
    }
  };

  const cellBase = "p-3 align-middle text-[15px] text-ink transition-colors duration-300";
  const hl = (i) => (hot === i ? "bg-primary/10" : "");

  return (
    <section
      ref={rootRef}
      id="packages-compare"
      aria-labelledby="packages-compare-heading"
      className="relative overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div
          data-head
          className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-end"
        >
          <h2
            id="packages-compare-heading"
            data-title
            className={cx(
              "max-w-[14ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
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
              "max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        <div
          data-table-wrap
          role="region"
          aria-label={content.title}
          tabIndex={0}
          onPointerLeave={() => setHot(-1)}
          className="mt-[clamp(2rem,6svh,4rem)] overflow-x-auto rounded-card border border-ink/10 bg-surface shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <table className="w-full min-w-[46rem] border-collapse text-left">
            <caption className="sr-only">{content.title}</caption>
            <thead>
              <tr>
                <td className="sticky left-0 z-20 w-[8.5rem] bg-surface sm:w-[11rem]" />
                {items.map((item, i) => (
                  <th
                    key={item.id}
                    scope="col"
                    onPointerEnter={() => setHot(i)}
                    className={cx(
                      "min-w-[10.5rem] p-3 align-top font-normal transition-colors duration-300",
                      hl(i),
                    )}
                  >
                    <div data-head-cell>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-banner bg-ink/10">
                        <Image
                          src={item.coverImage ?? imageFor(item.id)}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 20vw, 40vw"
                          className="object-cover transition-transform duration-700 ease-out hover:scale-105"
                        />
                        {item.badge && (
                          <span className="absolute left-2 top-2 rounded-pill bg-accent px-2.5 py-1 text-[11px] font-semibold text-ink">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <Link
                        href={detailsHref(lang, item.id)}
                        className="mt-3 inline-flex items-center gap-1.5 text-[clamp(1rem,0.8rem_+_0.4vw,1.25rem)] font-medium text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {item.name}
                        <ArrowIcon className="h-4 w-4 -rotate-45" />
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {content.rows.map((row) => (
                <tr key={row.id} className="border-t border-ink/10">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-surface p-3 text-left text-sm font-medium text-ink/65"
                  >
                    <div data-cell>{row.label}</div>
                  </th>
                  {items.map((item, i) => (
                    <td
                      key={item.id}
                      onPointerEnter={() => setHot(i)}
                      className={cx(cellBase, hl(i))}
                    >
                      <div data-cell>{renderValue(row, item)}</div>
                    </td>
                  ))}
                </tr>
              ))}

              <tr className="border-t border-ink/10">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-surface p-3 text-left"
                >
                  <span className="sr-only">{content.bookRow}</span>
                </th>
                {items.map((item, i) => (
                  <td
                    key={item.id}
                    onPointerEnter={() => setHot(i)}
                    className={cx("p-3 align-middle transition-colors duration-300", hl(i))}
                  >
                    <div data-cell>
                      <Cta href={href} text={common.bookNow} className="w-full" />
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 flex items-center gap-2 text-sm text-ink/60 lg:hidden">
          <ArrowIcon className="h-4 w-4 animate-pulse" />
          {content.scrollHint}
        </p>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiClock, FiUsers } from "react-icons/fi";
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
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";
import { FOCUS_LIGHT, detailsHref, imageFor } from "@/components/packages/shared";

const EDGES = ["bottom", "top", "bottom"];

export default function DetailRelated({ items, content, common, story, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const ratingFmt = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, one("[data-all]"), m, 0.5, { y: 16 });
      return tl;
    };

    const cardIn = (el, i) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wipe(tl, el.querySelector("[data-media]"), el.querySelector("[data-zoom]"), EDGES[i % 3], m, 0, 0.85);
      fadeUp(tl, el.querySelectorAll("[data-info]"), m, 0.4, { stagger: 0.07, y: 18 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 85%").add(head());
      $("[data-rel]").forEach((el, i) =>
        scrollTl(el, "top 90%").add(cardIn(el, i)),
      );
      dimFill(root, one("[data-title]"));
    });
  });

  if (!items.length) return null;

  return (
    <section
      ref={rootRef}
      id="pd-related"
      aria-labelledby="pd-related-heading"
      className="relative overflow-hidden bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div
          data-head
          className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5"
        >
          <div>
            <p
              data-kicker
              className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
            >
              {content.kicker}
            </p>
            <h2
              id="pd-related-heading"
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
          </div>
          <Link
            data-all
            href={`/${lang}/packages`}
            className={cx(
              "inline-flex items-center gap-2 rounded-pill border border-ink/15 px-5 py-3 text-[15px] font-medium text-ink transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-on-primary",
              FOCUS_LIGHT,
            )}
          >
            {content.all}
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-[clamp(2rem,6svh,4rem)] grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <li key={it.id} data-rel>
              <Link
                href={detailsHref(lang, it.id)}
                className={cx(
                  "group block h-full overflow-hidden rounded-card bg-surface shadow-soft ring-1 ring-ink/5 transition-shadow duration-500 hover:shadow-card",
                  FOCUS_LIGHT,
                )}
              >
                <div
                  data-media
                  className="relative isolate aspect-[4/3] overflow-hidden bg-ink/10 text-on-dark"
                >
                  <div data-zoom className="absolute inset-0">
                    <Image
                      src={it.coverImage ?? imageFor(it.id)}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
                      className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-scrim/55 via-transparent to-transparent"
                  />
                  <span className="absolute left-4 top-4 rounded-pill bg-on-dark/15 px-3 py-1 text-xs backdrop-blur-md">
                    {story.categories[it.category] ?? it.category}
                  </span>
                  <span className="absolute bottom-4 left-4 rounded-pill bg-accent px-3 py-1 text-sm font-semibold tabular-nums text-ink">
                    {common.from} {common.currency}
                    {nf.format(it.price)}
                  </span>
                </div>

                <div className="p-[clamp(1.25rem,2vw,1.75rem)]">
                  <h3
                    data-info
                    className={cx(
                      "text-[clamp(1.375rem,0.9rem_+_1vw,2rem)] font-light text-ink",
                      isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.03em]",
                    )}
                  >
                    {it.name}
                  </h3>
                  <p
                    data-info
                    className={cx(
                      "mt-2 text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.0625rem)] text-ink/70",
                      isBn ? "leading-[1.7]" : "leading-relaxed",
                    )}
                  >
                    {it.short}
                  </p>

                  <div
                    data-info
                    className="mt-5 flex items-center justify-between gap-4 border-t border-ink/10 pt-4"
                  >
                    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink">
                      <li className="inline-flex items-center gap-1.5">
                        <FiClock aria-hidden="true" className="h-4 w-4 text-primary" />
                        {nf.format(it.days)} {common.daysLabel}
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <FiUsers aria-hidden="true" className="h-4 w-4 text-primary" />
                        {nf.format(it.group)}
                      </li>
                      <li className="inline-flex items-center gap-1.5 tabular-nums">
                        <Star className="h-4 w-4 fill-accent" />
                        {ratingFmt.format(it.rating)}
                      </li>
                    </ul>
                    <span
                      aria-hidden="true"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-on-dark transition-[background-color,transform] duration-500 group-hover:-rotate-45 group-hover:bg-primary"
                    >
                      <ArrowIcon />
                    </span>
                    <span className="sr-only">{content.view}</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  Rings,
  Words,
  drawRings,
  driftBlobs,
  fadeUp,
  useSectionMotion,
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";
import { FOCUS_DARK, detailsHref, imageFor } from "@/components/packages/shared";

export default function PackagesHero({ content, items, common, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const intro = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-crumb]"), m, 0, { y: 16 });
      wordsRise(tl, $("[data-word]"), m, 0.15);
      fadeUp(tl, one("[data-text]"), m, 0.8);
      fadeUp(tl, $("[data-chip]"), m, 0.95, { stagger: 0.08, y: 16 });
      fadeUp(tl, one("[data-pick-label]"), m, 1.0, { y: 12 });
      $("[data-panel]").forEach((el, i) =>
        wipe(tl, el, el.querySelector("[data-zoom]"), "bottom", m, 1.05 + i * 0.12, 0.8),
      );
      fadeUp(tl, $("[data-panel-info]"), m, 1.5, { stagger: 0.07, y: 18 });
      drawRings(tl, $("[data-ring]"), m, 0.5);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 90%").add(intro());
      driftBlobs(root);

      gsap.to(one("[data-hero-content]"), {
        y: -70,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom 35%",
          scrub: true,
        },
      });
    });
  });

  return (
    <section
      ref={rootRef}
      id="packages-hero"
      aria-labelledby="packages-hero-heading"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-on-dark lg:h-svh lg:min-h-[46rem]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          data-blob
          className="absolute -left-[10%] -top-[30%] h-[70%] w-[45%] rounded-full bg-primary/25 blur-3xl"
        />
        <div
          data-blob
          className="absolute -bottom-[35%] -right-[8%] h-[70%] w-[42%] rounded-full bg-primary/20 blur-3xl"
        />
      </div>

      <Rings className="absolute right-[7%] top-[20%] hidden text-on-dark/40 lg:block" />

      <div
        data-hero-content
        className="container-wide flex flex-1 flex-col justify-between gap-8 pb-[clamp(1.5rem,5svh,3rem)] pt-[clamp(6.5rem,15svh,9rem)]"
      >
        <div data-crumb>
          <nav aria-label={content.breadcrumb.label}>
            <ol className="inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm backdrop-blur-md">
              <li>
                <Link
                  href={`/${lang}`}
                  className={cx(
                    "text-on-dark/70 transition-colors hover:text-on-dark",
                    FOCUS_DARK,
                  )}
                >
                  {content.breadcrumb.home}
                </Link>
              </li>
              <li aria-hidden="true" className="text-on-dark/40">
                /
              </li>
              <li aria-current="page">{content.breadcrumb.current}</li>
            </ol>
          </nav>
        </div>

        <div>
          <h1
            id="packages-hero-heading"
            className={cx(
              "max-w-[18ch] text-[clamp(2.5rem,min(1rem_+_4.6vw,0.5rem_+_8.5svh),6.5rem)] font-light",
              isBn ? "leading-[1.3]" : "leading-[1.02] tracking-[-0.04em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h1>

          <p
            data-text
            className={cx(
              "mt-5 max-w-[52ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-on-dark/80",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {content.chips.map((chip) => (
              <li
                key={chip}
                data-chip
                className="inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {chip}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p
            data-pick-label
            className="mb-4 text-sm font-medium uppercase text-on-dark/70"
          >
            {content.pickLabel}
          </p>

          <ul className="grid grid-cols-2 gap-3 lg:flex lg:h-[clamp(14rem,34svh,24rem)]">
            {items.map((item, i) => (
              <li
                key={item.id}
                data-panel
                className="pkg-card group/card relative isolate aspect-[4/5] overflow-hidden rounded-card bg-on-dark/10 sm:aspect-[4/3] lg:aspect-auto lg:min-w-0 lg:flex-1 lg:[transition:flex-grow_var(--motion-slide)_var(--ease-smooth-out)] lg:hover:[flex-grow:3.2] lg:focus-within:[flex-grow:3.2]"
              >
                <div data-zoom className="absolute inset-0">
                  <Image
                    src={item.coverImage ?? imageFor(item.id)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 40vw, 50vw"
                    className="object-cover transition-transform duration-[1400ms] ease-out group-hover/card:scale-[1.06]"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-scrim/85 via-scrim/20 to-scrim/30"
                />

                <div className="absolute inset-0 z-10 flex flex-col justify-between p-[clamp(1rem,1.6vw,1.5rem)]">
                  <div className="flex items-start justify-between">
                    <span
                      data-panel-info
                      className="rounded-pill bg-on-dark/15 px-3 py-1 text-xs tabular-nums backdrop-blur-md"
                    >
                      {pad.format(i + 1)}
                    </span>
                    <span
                      data-panel-info
                      className="grid h-10 w-10 place-items-center rounded-full bg-on-dark text-ink"
                    >
                      <FiArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover/card:rotate-45" />
                    </span>
                  </div>

                  <div>
                    <h2
                      data-panel-info
                      className={cx(
                        "text-[clamp(1.25rem,0.8rem_+_1.1vw,2rem)] font-light",
                        isBn ? "leading-[1.35]" : "leading-[1.08] tracking-[-0.03em]",
                      )}
                    >
                      {item.name}
                    </h2>
                    <p data-panel-info className="mt-1 text-sm text-on-dark/80">
                      {common.from} {common.currency}
                      {nf.format(item.price)} · {nf.format(item.days)}{" "}
                      {common.daysLabel}
                    </p>

                    <div className="pkg-reveal">
                      <div className="min-h-0 overflow-hidden">
                        <div className="pt-3">
                          <p
                            className={cx(
                              "hidden max-w-[40ch] text-sm text-on-dark/85 sm:block",
                              isBn ? "leading-[1.7]" : "leading-relaxed",
                            )}
                          >
                            {item.short}
                          </p>
                          <ul className="mt-3 hidden flex-wrap gap-2 sm:flex">
                            {item.highlights.map((h) => (
                              <li
                                key={h}
                                className="rounded-pill bg-on-dark/15 px-3 py-1 text-xs backdrop-blur-md"
                              >
                                {h}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  href={detailsHref(lang, item.id)}
                  aria-label={`${content.view}: ${item.name}`}
                  className={cx("absolute inset-0 z-20 rounded-card", FOCUS_DARK)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

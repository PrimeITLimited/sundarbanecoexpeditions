"use client";

import { useRef } from "react";
import { deferGsap, gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  DESKTOP,
  MOBILE,
  Words,
  countTween,
  dimFill,
  driftBlobs,
  fadeUp,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

export default function AboutStats({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";

  const format = (item) =>
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: item.decimals || 0,
      maximumFractionDigits: item.decimals || 0,
    }).format(item.value) + (item.suffix || "");

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const title = () => {
      const tl = gsap.timeline();
      wordsRise(tl, $("[data-word]"), m, 0);
      return tl;
    };

    const grid = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-vline]"),
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: m.reveal * 1.3,
          ease: "power3.inOut",
          stagger: 0.12,
        },
        0,
      );
      $("[data-stat] [data-count]").forEach((el, i) =>
        tl.add(countTween(el, locale, 1.6), 0.15 + i * 0.12),
      );
      fadeUp(tl, $("[data-stat-label]"), m, 0.3, { stagger: 0.1, y: 16 });
      return tl;
    };

    const ticker = () => {
      const tl = gsap.timeline();
      fadeUp(tl, one("[data-ticker]"), m, 0, { y: 50 });
      return tl;
    };

    const ambient = () => {
      dimFill(root, one("[data-title]"));
      driftBlobs(root);
    };

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 70%")
        .add(title(), 0)
        .add(grid(), 0.3)
        .add(ticker(), 0.9);
      return deferGsap(ambient, root);
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-title]"), "top 88%").add(title());
      scrollTl(one("[data-grid]"), "top 85%").add(grid());
      scrollTl(one("[data-ticker]"), "top 95%").add(ticker());
      return deferGsap(ambient, root);
    });
  });

  return (
    <section
      ref={rootRef}
      id="about-stats"
      aria-labelledby="about-stats-heading"
      className="relative isolate overflow-hidden bg-ink py-[clamp(4rem,12svh,9rem)] text-on-dark"
    >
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

      <div className="container-wide">
        <h2
          id="about-stats-heading"
          data-title
          className={cx(
            "max-w-[18ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light",
            isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
          )}
        >
          <span className="sr-only">{content.title}</span>
          <span aria-hidden="true">
            <Words text={content.title} />
          </span>
        </h2>

        <ul
          data-grid
          className="mt-[clamp(2.5rem,8svh,5.5rem)] grid grid-cols-2 gap-y-12 lg:grid-cols-4"
        >
          {content.items.map((item, i) => (
            <li
              key={item.label}
              data-stat
              className="group relative px-[clamp(1rem,2vw,2.5rem)] first:pl-0 max-lg:odd:pl-0 lg:first:pl-0"
            >
              <span
                data-vline
                aria-hidden="true"
                className={cx(
                  "absolute left-0 top-0 h-full w-px origin-top bg-on-dark/15",
                  i % 2 === 0 && "max-lg:hidden",
                  i === 0 && "lg:hidden",
                )}
              />
              <p
                data-count={item.value}
                data-decimals={item.decimals || 0}
                data-suffix={item.suffix || ""}
                className="text-[clamp(2.75rem,min(1rem_+_4.4vw,0.5rem_+_10svh),7rem)] font-light leading-none tracking-tight tabular-nums transition-colors duration-500 group-hover:text-accent"
              >
                {format(item)}
              </p>
              <p
                data-stat-label
                className={cx(
                  "mt-4 text-[clamp(0.875rem,0.6rem_+_0.4vw,1.125rem)] text-on-dark/60",
                  isBn && "leading-[1.6]",
                )}
              >
                {item.label}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Ticker */}
      <div
        data-ticker
        aria-hidden="true"
        className="marquee mt-[clamp(3rem,10svh,7rem)] select-none"
      >
        <div className="marquee__track [--marquee-duration:50s]">
          {[0, 1].map((group) => (
            <ul key={group} className="flex shrink-0 items-center">
              {content.ticker.map((word) => (
                <li
                  key={`${group}-${word}`}
                  className="flex items-center gap-[clamp(1.5rem,3vw,3rem)] pr-[clamp(1.5rem,3vw,3rem)] text-[clamp(3rem,9vw,8.5rem)] font-light leading-[1.2] tracking-[-0.03em] text-transparent transition-colors duration-500 [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--color-on-dark)_50%,transparent)] hover:text-on-dark"
                >
                  {word}
                  <span className="h-[0.18em] w-[0.18em] shrink-0 rounded-full bg-primary" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  DESKTOP,
  MOBILE,
  POINTER,
  Words,
  dimFill,
  fadeUp,
  tiltCards,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

const ICONS = {
  leaf: ["M5 19c0-8 5-14 14-14 0 9-6 14-14 14z", "M5 19c3-5 6-8 10-10"],
  compass: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    "M15.5 8.5l-2 5-5 2 2-5z",
  ],
  shield: ["M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z", "M9 12l2 2 4-4"],
  heart: ["M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"],
};

function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[clamp(2.5rem,4.2svh,3.25rem)] w-[clamp(2.5rem,4.2svh,3.25rem)] fill-none stroke-current"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {(ICONS[name] || ICONS.leaf).map((d) => (
        <path key={d} data-draw d={d} pathLength="1" strokeDasharray="1" />
      ))}
    </svg>
  );
}

export default function AboutValues({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline();
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-intro-text]"), m, 0.4);
      return tl;
    };

    const cardIn = (cards, at = 0, step = 0.12) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        cards,
        { autoAlpha: 0, y: 70, scale: 0.95 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.slide * 1.3,
          stagger: step,
          clearProps: "opacity,visibility,transform",
        },
        at,
      );
      cards.forEach((card, i) =>
        tl.fromTo(
          card.querySelectorAll("[data-draw]"),
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: "power2.inOut",
            stagger: 0.1,
          },
          at + 0.3 + i * step,
        ),
      );
      return tl;
    };

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 70%").add(head(), 0).add(cardIn($("[data-value]")), 0.35);
      dimFill(root, one("[data-title]"));
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-title]"), "top 88%").add(head());
      $("[data-value]").forEach((card) =>
        scrollTl(card, "top 90%").add(cardIn([card], 0, 0)),
      );
      dimFill(root, one("[data-title]"));
    });

    mm.add(POINTER, () => tiltCards($("[data-tilt]"), 6));
  });

  return (
    <section
      ref={rootRef}
      id="about-values"
      aria-labelledby="about-values-heading"
      className="relative overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-end">
          <h2
            id="about-values-heading"
            data-title
            className={cx(
              "max-w-[16ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>
          <p
            data-intro-text
            className={cx(
              "max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-body",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        <ul className="mt-[clamp(2.5rem,8svh,5rem)] grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-start lg:gap-5">
          {content.items.map((item, i) => (
            <li
              key={item.id}
              data-value
              className={cx(
                "group",
                i % 2 === 1 && "lg:mt-[clamp(2rem,8svh,5rem)]",
              )}
            >
              <div
                data-tilt
                className="relative flex min-h-[clamp(17rem,38svh,26rem)] flex-col justify-between overflow-hidden rounded-card bg-ink/[0.04] p-[clamp(1.5rem,2.2vw,2.5rem)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-700 ease-[var(--ease-smooth-out)] group-hover:scale-y-100"
                />

                <div className="relative z-10 flex items-start justify-between text-ink transition-colors duration-500 group-hover:text-on-primary">
                  <Icon name={item.icon} />
                  <span className="text-sm tabular-nums opacity-60">
                    {pad.format(i + 1)}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3
                    className={cx(
                      "text-[clamp(1.5rem,min(0.7rem_+_1.6vw,0.4rem_+_3.6svh),2.5rem)] font-light text-ink transition-colors duration-500 group-hover:text-on-primary",
                      isBn ? "leading-[1.35]" : "leading-[1.1] tracking-[-0.03em]",
                    )}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={cx(
                      "mt-3 text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.0625rem)] text-body transition-colors duration-500 group-hover:text-on-primary/85",
                      isBn ? "leading-[1.7]" : "leading-relaxed",
                    )}
                  >
                    {item.text}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

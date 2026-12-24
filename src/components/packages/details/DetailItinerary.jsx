"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  Words,
  dimFill,
  fadeUp,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { FOCUS_WHITE } from "@/components/packages/shared";
import { dayImageOf } from "@/components/packages/details/helpers";

export default function DetailItinerary({ item, content, story, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  const days = item.itinerary;

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, one("[data-text]"), m, 0.5);
      fadeUp(tl, $("[data-jump]"), m, 0.7, { stagger: 0.07, y: 16 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 82%").add(head());
      dimFill(root, one("[data-title]"));

      // The line fills as you scroll through the days.
      gsap.fromTo(
        one("[data-progress]"),
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: one("[data-steps]"),
            start: "top 60%",
            end: "bottom 60%",
            scrub: true,
          },
        },
      );

      // Each day switches on when it reaches the reading line (and off when you scroll back).
      $("[data-step]").forEach((step) => {
        const node = step.querySelector("[data-node]");
        const card = step.querySelector("[data-step-card]");
        gsap
          .timeline({
            scrollTrigger: {
              trigger: step,
              start: "top 68%",
              toggleActions: "play none none reverse",
              toggleClass: { targets: [node, card], className: "is-on" },
            },
          })
          .fromTo(
            card,
            { autoAlpha: 0, x: 60 },
            { autoAlpha: 1, x: 0, duration: m.slide * 1.2, ease: EASE.out },
          )
          .fromTo(
            node,
            { scale: 0.6 },
            { scale: 1, duration: m.slide, ease: "back.out(2.4)" },
            0,
          )
          .fromTo(
            step.querySelector("[data-zoom]"),
            { scale: 1.3 },
            { scale: 1, duration: m.reveal * 1.6, ease: "power3.out" },
            0.1,
          )
          .fromTo(
            step.querySelectorAll("[data-slot]"),
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: m.slide, stagger: 0.1 },
            0.3,
          );
      });

      // Photos drift inside their frames.
      $("[data-day-photo] [data-parallax]").forEach((el) =>
        gsap.fromTo(
          el,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        ),
      );
    });
  });

  return (
    <section
      ref={rootRef}
      id="pd-itinerary"
      aria-labelledby="pd-itinerary-heading"
      className="relative scroll-mt-32 overflow-x-clip bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div
          data-head
          className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-end"
        >
          <div>
            <p
              data-kicker
              className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
            >
              {content.kicker}
            </p>
            <h2
              id="pd-itinerary-heading"
              data-title
              className={cx(
                "mt-5 max-w-[12ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
                isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} />
              </span>
            </h2>
          </div>
          <div>
            <p
              data-text
              className={cx(
                "max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
                isBn ? "leading-[1.7]" : "leading-relaxed",
              )}
            >
              {content.text}
            </p>
            <nav aria-label={content.jump} className="mt-5">
              <ul className="flex flex-wrap gap-2">
                {days.map((d, i) => (
                  <li key={d.title} data-jump>
                    <a
                      href={`#pd-day-${i + 1}`}
                      className={cx(
                        "inline-flex items-center gap-2 rounded-pill border border-ink/15 px-4 py-2 text-sm text-ink transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-on-primary",
                        FOCUS_WHITE,
                      )}
                    >
                      <span className="tabular-nums text-ink/50">
                        {story.day} {nf.format(i + 1)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div
          data-steps
          className="relative mt-[clamp(2.5rem,8svh,5rem)] [--node:clamp(2.75rem,5svh,3.5rem)]"
        >
          <span
            aria-hidden="true"
            className="absolute left-[calc(var(--node)/2)] top-0 h-full w-px -translate-x-1/2 bg-ink/15"
          />
          <span
            data-progress
            aria-hidden="true"
            className="absolute left-[calc(var(--node)/2)] top-0 h-full w-[2px] origin-top -translate-x-1/2 bg-primary"
          />

          <ol className="space-y-[clamp(2rem,8svh,5rem)]">
            {days.map((day, i) => {
              const photo = dayImageOf(item, i);
              return (
                <li
                  key={day.title}
                  id={`pd-day-${i + 1}`}
                  data-step
                  className="relative grid scroll-mt-40 grid-cols-[var(--node)_minmax(0,1fr)] gap-x-[clamp(1rem,2.5vw,2.5rem)]"
                >
                  <span
                    data-node
                    className="relative z-10 grid h-[var(--node)] w-[var(--node)] place-items-center rounded-full border border-ink/25 bg-surface text-sm tabular-nums text-ink/60 transition-[background-color,border-color,color] duration-500 [&.is-on]:border-primary [&.is-on]:bg-primary [&.is-on]:text-on-primary"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-primary/30 opacity-0 [.is-on_&]:animate-ping [.is-on_&]:opacity-100"
                    />
                    <span className="relative">{pad.format(i + 1)}</span>
                  </span>

                  <div
                    data-step-card
                    className="grid min-w-0 overflow-hidden rounded-card bg-bg shadow-soft transition-shadow duration-500 md:grid-cols-[2fr_3fr] [&.is-on]:shadow-card"
                  >
                    <div
                      data-day-photo
                      className="relative isolate aspect-[16/10] overflow-hidden bg-ink/10 md:aspect-auto md:min-h-[22rem]"
                    >
                      <div data-parallax className="absolute -inset-[8%]">
                        <div data-zoom className="absolute inset-0">
                          <Image
                            src={photo.src}
                            alt={photo.alt}
                            fill
                            sizes="(min-width: 768px) 30vw, 100vw"
                            className="object-cover"
                          />
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-scrim/50 via-transparent to-transparent"
                      />
                      <span className="absolute left-4 top-4 rounded-pill bg-on-dark/15 px-3 py-1 text-xs tabular-nums text-on-dark backdrop-blur-md">
                        {story.day} {nf.format(i + 1)}
                      </span>
                    </div>

                    <div className="p-[clamp(1.25rem,2.4vw,2.25rem)]">
                      <h3
                        className={cx(
                          "text-[clamp(1.5rem,min(0.7rem_+_1.6vw,0.4rem_+_3.6svh),2.5rem)] font-light text-ink",
                          isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.03em]",
                        )}
                      >
                        {day.title}
                      </h3>
                      <p
                        className={cx(
                          "mt-3 max-w-[48ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)] text-ink/70",
                          isBn ? "leading-[1.8]" : "leading-relaxed",
                        )}
                      >
                        {day.text}
                      </p>

                      <ol className="mt-6 space-y-4">
                        {day.slots.map((slot, si) => (
                          <li
                            key={`${i}-${si}`}
                            data-slot
                            className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-3"
                          >
                            <span className="flex items-center gap-2 pt-0.5 text-xs font-medium uppercase text-ink/55">
                              <span className="h-2 w-2 rounded-full bg-primary" />
                              {story.times[si]}
                            </span>
                            <span
                              className={cx(
                                "text-[clamp(0.9375rem,0.6rem_+_0.35vw,1.0625rem)] text-ink",
                                isBn ? "leading-[1.7]" : "leading-relaxed",
                              )}
                            >
                              {slot}
                            </span>
                          </li>
                        ))}
                      </ol>

                      {day.meals?.length > 0 && (
                        <ul data-slot className="mt-6 flex flex-wrap gap-2">
                          {day.meals.map((k) => (
                            <li
                              key={k}
                              className="rounded-pill bg-primary/10 px-3 py-1.5 text-xs text-ink"
                            >
                              {story.meals[k]}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

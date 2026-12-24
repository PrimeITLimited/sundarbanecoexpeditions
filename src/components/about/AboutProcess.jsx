"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import BookNowButton from "@/components/ui/BookNowButton";
import {
  ALWAYS,
  Words,
  dimFill,
  fadeUp,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

export default function AboutProcess({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const intro = () => {
      const tl = gsap.timeline();
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-intro-text]"), m, 0.4);
      fadeUp(tl, one("[data-cta]"), m, 0.6);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-intro]"), "top 80%").add(intro());
      dimFill(root, one("[data-title]"));

      // The blue line fills as the steps scroll past
      const progress = one("[data-progress]");
      const steps = one("[data-steps]");
      if (progress && steps) {
        gsap.fromTo(
          progress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: steps,
              start: "top 60%",
              end: "bottom 60%",
              scrub: true,
            },
          },
        );
      }

      // Each step switches on when it reaches the reading line (and off when you scroll back)
      $("[data-step]").forEach((step) => {
        const node = step.querySelector("[data-node]");
        const card = step.querySelector("[data-step-card]");
        if (!node || !card) return;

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
          );
      });
    });
  });

  return (
    <section
      ref={rootRef}
      id="about-process"
      aria-labelledby="about-process-heading"
      className="relative overflow-x-clip bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-14 lg:grid-cols-[42fr_58fr]">
        {/* Sticky intro */}
        <div data-intro className="lg:sticky lg:top-[16svh] lg:self-start">
          <h2
            id="about-process-heading"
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
            data-intro-text
            className={cx(
              "mt-6 max-w-[38ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/75",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
          <div data-cta className="mt-8">
            <BookNowButton text={content.bookNow} href={href} />
          </div>
        </div>

        {/* Timeline */}
        <div
          data-steps
          className="relative [--node:clamp(2.75rem,5svh,3.5rem)]"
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
            {content.steps.map((step, i) => (
              <li
                key={step.title}
                data-step
                className="relative grid grid-cols-[var(--node)_minmax(0,1fr)] gap-x-[clamp(1rem,2.5vw,2.5rem)]"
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
                  className="rounded-card bg-surface p-[clamp(1.25rem,2vw,2rem)] shadow-soft transition-shadow duration-500 [&.is-on]:shadow-card"
                >
                  <h3
                    className={cx(
                      "text-[clamp(1.375rem,min(0.7rem_+_1.5vw,0.4rem_+_3.4svh),2.25rem)] font-light text-ink",
                      isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.03em]",
                    )}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={cx(
                      "mt-3 max-w-[46ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)] text-ink/75",
                      isBn ? "leading-[1.7]" : "leading-relaxed",
                    )}
                  >
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

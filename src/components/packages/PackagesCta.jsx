"use client";

import { useRef } from "react";
import { FiMail, FiMessageCircle, FiPhone } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Rings,
  Words,
  drawRings,
  driftBlobs,
  fadeUp,
  pointerFx,
  tiltCards,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { Cta } from "@/components/packages/shared";

const ICONS = { call: FiPhone, whatsapp: FiMessageCircle, email: FiMail };

export default function PackagesCta({ content, common, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const intro = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-panel]"),
        { autoAlpha: 0, y: 70, scale: 0.965 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal * 1.2,
          ease: "power4.out",
          clearProps: "opacity,visibility,transform",
        },
        0,
      );
      wordsRise(tl, $("[data-word]"), m, 0.35);
      fadeUp(tl, one("[data-text]"), m, 0.9);
      tl.fromTo(
        one("[data-card]"),
        { autoAlpha: 0, y: 60, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal,
          clearProps: "opacity,visibility,transform",
        },
        0.7,
      );
      fadeUp(tl, $("[data-channel]"), m, 1.0, { stagger: 0.1, y: 18 });
      fadeUp(tl, one("[data-book]"), m, 1.25, { y: 18 });
      drawRings(tl, $("[data-ring]"), m, 0.8);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 75%").add(intro());
      driftBlobs(root);

      gsap.fromTo(
        one("[data-bg-text]"),
        { xPercent: 6 },
        {
          xPercent: -22,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

    mm.add(POINTER, () => {
      const offA = pointerFx(root);
      const offB = tiltCards($("[data-tilt]"), 5);
      return () => {
        offA();
        offB();
      };
    });
  });

  return (
    <section
      ref={rootRef}
      id="packages-cta"
      aria-labelledby="packages-cta-heading"
      className="bg-bg py-[clamp(2rem,6svh,4rem)] md:py-[clamp(3rem,8svh,6rem)]"
    >
      <div className="container-wide">
        <div
          data-panel
          className="relative isolate overflow-hidden rounded-card bg-primary px-[clamp(1.5rem,5vw,6rem)] py-[clamp(3.5rem,12svh,8rem)] text-on-primary"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div
              data-blob
              className="absolute -left-[10%] -top-[40%] h-[90%] w-[45%] rounded-full bg-on-primary/15 blur-3xl"
            />
            <div
              data-blob
              className="absolute -bottom-[45%] -right-[8%] h-[90%] w-[42%] rounded-full bg-accent/35 blur-3xl"
            />
            <p
              data-bg-text
              className="absolute left-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(8rem,26vw,30rem)] font-light leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--color-on-primary)_22%,transparent)]"
            >
              {content.bigText}
            </p>
          </div>

          <Rings className="absolute right-[6%] top-[8%] hidden text-on-primary/50 md:block" />

          <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h2
                id="packages-cta-heading"
                className={cx(
                  "max-w-[12ch] text-[clamp(2.5rem,min(1rem_+_5vw,0.5rem_+_9svh),6.5rem)] font-light",
                  isBn ? "leading-[1.3]" : "leading-[1.02] tracking-[-0.04em]",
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
                  "mt-6 max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-on-primary/85",
                  isBn ? "leading-[1.7]" : "leading-relaxed",
                )}
              >
                {content.text}
              </p>
            </div>

            <div
              data-card
              className="rounded-card bg-surface p-[clamp(1.25rem,2.4vw,2.25rem)] text-ink shadow-card"
            >
              <div data-tilt>
                <h3
                  className={cx(
                    "text-[clamp(1.375rem,0.9rem_+_1vw,2rem)] font-light",
                    isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.025em]",
                  )}
                >
                  {content.cardTitle}
                </h3>

                <ul className="mt-5 divide-y divide-ink/10">
                  {content.channels.map((c) => {
                    const Icon = ICONS[c.id] || FiMail;
                    const external = c.href ? /^https?:/.test(c.href) : false;
                    return (
                      <li key={c.id} data-channel>
                        <a
                          href={c.href ?? undefined}
                          aria-disabled={!c.href || undefined}
                          {...(external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="group flex items-center gap-4 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-[background-color,color] duration-300 group-hover:bg-primary group-hover:text-on-primary">
                            <Icon aria-hidden="true" className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm text-ink/60">
                              {c.label}
                            </span>
                            <span className="block truncate text-[clamp(1rem,0.7rem_+_0.4vw,1.125rem)] underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-primary">
                              {c.value}
                            </span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>

                <div data-book className="mt-5">
                  <Cta href={href} text={common.bookNow} className="w-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";
import BookNowButton from "@/components/ui/BookNowButton";
import {
  ALWAYS,
  POINTER,
  Rings,
  Roll,
  Words,
  drawRings,
  driftBlobs,
  fadeUp,
  pointerFx,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

export default function AboutCta({ content, lang }) {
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
      fadeUp(tl, $("[data-cta]"), m, 1.0, { stagger: 0.1 });
      drawRings(tl, $("[data-ring]"), m, 0.8);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 75%").add(intro());
      driftBlobs(root);

      // The giant outlined word slides sideways as you scroll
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

    mm.add(POINTER, () => pointerFx(root));
  });

  return (
    <section
      ref={rootRef}
      id="about-cta"
      aria-labelledby="about-cta-heading"
      className="bg-bg py-[clamp(2rem,6svh,4rem)] md:py-[clamp(3rem,8svh,6rem)]"
    >
      <div className="container-wide">
        <div
          data-panel
          className="relative isolate overflow-hidden rounded-card bg-primary px-[clamp(1.5rem,5vw,6rem)] py-[clamp(4rem,16svh,10rem)] text-on-primary"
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
              className="absolute -bottom-[45%] -right-[8%] h-[90%] w-[42%] rounded-full bg-accent/25 blur-3xl"
            />
            <p
              data-bg-text
              className="absolute left-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(8rem,26vw,30rem)] font-light leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--color-on-primary)_22%,transparent)]"
            >
              {content.bigText}
            </p>
          </div>

          <Rings className="absolute right-[6%] top-[10%] hidden text-on-primary/50 md:block" />

          <div className="mx-auto max-w-[56rem] text-center">
            <h2
              id="about-cta-heading"
              className={cx(
                "text-[clamp(2.5rem,min(1rem_+_5vw,0.5rem_+_9svh),6.5rem)] font-light",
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
                "mx-auto mt-6 max-w-[44ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-on-primary/85",
                isBn ? "leading-[1.7]" : "leading-relaxed",
              )}
            >
              {content.text}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
              <div data-cta>
                <div className="inline-block">
                  <BookNowButton
                    text={content.bookNow}
                    href={href}
                    variant="footer"
                    className="[--book-now-ink:var(--color-ink)] focus-visible:ring-on-primary focus-visible:ring-offset-primary"
                  />
                </div>
              </div>

              <a
                data-cta
                href={content.phone.href ?? undefined}
                aria-disabled={!content.phone.href || undefined}
                className={cx(
                  "footer-link inline-flex items-center gap-3 text-[15px] font-medium text-on-primary/90 transition-colors hover:text-on-primary",
                  focusRing,
                  "focus-visible:ring-on-primary",
                )}
              >
                <span className="text-on-primary/70">{content.callLabel}</span>
                <Roll>{content.phone.text}</Roll>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import Image from "next/image";
import { FiX } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Words,
  countTween,
  dimFill,
  driftBlobs,
  fadeUp,
  scrollParallax,
  tiltCards,
  useSectionMotion,
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";
import { galleryOf } from "@/components/packages/details/helpers";

export default function DetailIncluded({ item, content, story, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const g = galleryOf(item);
  const photo = g[1] ?? g[0];

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, one("[data-text]"), m, 0.5);
      tl.add(countTween(one("[data-total]"), locale, 1.4), 0.6);
      fadeUp(tl, one("[data-total-label]"), m, 0.6, { y: 12 });
      wipe(tl, one("[data-photo]"), one("[data-photo] [data-zoom]"), "left", m, 0.4, 0.85);
      return tl;
    };

    const tiles = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-inc]"),
        { autoAlpha: 0, y: 60, scale: 0.95 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.slide * 1.3,
          stagger: 0.08,
          clearProps: "opacity,visibility,transform",
        },
        0,
      ).fromTo(
        $("[data-check]"),
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.55, ease: "power2.out", stagger: 0.08 },
        0.35,
      );
      return tl;
    };

    const excluded = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-excl]"), m, 0, { y: 30 });
      fadeUp(tl, $("[data-excl-chip]"), m, 0.2, { stagger: 0.06, y: 14 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 82%").add(head());
      scrollTl(one("[data-grid]"), "top 85%").add(tiles());
      scrollTl(one("[data-excl]"), "top 92%").add(excluded());
      driftBlobs(root);
      dimFill(root, one("[data-title]"));
      scrollParallax(root, 4);
    });

    mm.add(POINTER, () => tiltCards($("[data-tilt]"), 5));
  });

  return (
    <section
      ref={rootRef}
      id="pd-included"
      aria-labelledby="pd-included-heading"
      className="relative isolate scroll-mt-32 overflow-x-clip bg-ink py-[clamp(4rem,12svh,9rem)] text-on-dark"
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

      <div className="container-wide grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 lg:grid-cols-[4fr_8fr]">
        <div data-head className="lg:sticky lg:top-[calc(var(--subnav-top,4.5rem)+3rem)] lg:self-start">
          <p
            data-kicker
            className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
          >
            {content.kicker}
          </p>
          <h2
            id="pd-included-heading"
            data-title
            className={cx(
              "mt-5 max-w-[12ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light",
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
              "mt-5 max-w-[34ch] text-[clamp(1rem,0.7rem_+_0.5vw,1.25rem)] font-light text-on-dark/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>

          <p className="mt-8 flex items-end gap-3">
            <span
              data-total
              data-count={item.included.length}
              className="text-[clamp(4rem,9svh,7rem)] font-light leading-none tabular-nums"
            >
              {nf.format(item.included.length)}
            </span>
            <span data-total-label className="pb-2 text-on-dark/70">
              {content.total}
            </span>
          </p>

          <div
            data-photo
            className="relative isolate mt-8 hidden aspect-[4/5] max-w-[22rem] overflow-hidden rounded-card bg-on-dark/10 lg:block"
          >
            <div data-parallax className="absolute -inset-[8%]">
              <div data-zoom className="absolute inset-0">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="22rem"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <ul data-grid className="grid gap-3 sm:grid-cols-2">
            {item.included.map((text) => (
              <li key={text} data-inc className="group">
                <div
                  data-tilt
                  className="relative h-full overflow-hidden rounded-card border border-on-dark/10 bg-on-dark/5 p-[clamp(1.25rem,1.8vw,1.75rem)]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-700 ease-[var(--ease-smooth-out)] group-hover:scale-y-100"
                  />
                  <div className="relative flex items-start gap-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4 fill-none stroke-ink"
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
                    </span>
                    <p
                      className={cx(
                        "pt-1.5 text-[clamp(1rem,0.7rem_+_0.5vw,1.25rem)]",
                        isBn ? "leading-[1.6]" : "leading-snug",
                      )}
                    >
                      {text}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {item.excluded?.length > 0 && (
            <div
              data-excl
              className="mt-6 rounded-card border border-dashed border-on-dark/20 p-[clamp(1.25rem,1.8vw,1.75rem)]"
            >
              <p className="text-sm font-medium text-on-dark/70">
                {story.excluded}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {item.excluded.map((text) => (
                  <li
                    key={text}
                    data-excl-chip
                    className="inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm text-on-dark/80"
                  >
                    <FiX aria-hidden="true" className="h-4 w-4" />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-on-dark/60">{content.note}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

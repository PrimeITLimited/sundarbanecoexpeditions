"use client";

import { useId, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  DESKTOP,
  MOBILE,
  POINTER,
  Words,
  dimFill,
  driftBlobs,
  fadeUp,
  tiltCards,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

const ICONS = {
  guides: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M15.5 8.5l-2 5-5 2 2-5z"],
  small: [
    "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20",
    "M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
    "M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35",
    "M15 5.15a3.5 3.5 0 0 1 0 6.7",
  ],
  permits: [
    "M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z",
    "M8 6H6.5A1.5 1.5 0 0 0 5 7.5v12A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 17.5 6H16",
    "M9 14l2 2 4-4",
  ],
  meals: [
    "M6 3v6a2 2 0 0 0 2 2v10",
    "M10 3v6a2 2 0 0 1-2 2",
    "M17 3c-2 2-3 5-3 8h3v10",
  ],
  safe: ["M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z", "M9 12l2 2 4-4"],
  support: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
    "M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9",
  ],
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
      {(ICONS[name] || ICONS.guides).map((d) => (
        <path key={d} data-draw d={d} pathLength="1" strokeDasharray="1" />
      ))}
    </svg>
  );
}

export default function PackagesPromise({ content, lang }) {
  const rootRef = useRef(null);
  const ringId = useId().replace(/:/g, "");
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-text]"), m, 0.4);
      tl.fromTo(
        one("[data-badge]"),
        { scale: 0, rotate: -120 },
        { scale: 1, rotate: 0, duration: m.slide * 1.6, ease: "back.out(1.7)" },
        0.5,
      );
      return tl;
    };

    const tilesIn = (tiles, step = 0.1) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        tiles,
        { autoAlpha: 0, y: 70, scale: 0.95 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.slide * 1.3,
          stagger: step,
          clearProps: "opacity,visibility,transform",
        },
        0,
      );
      tiles.forEach((tile, i) =>
        tl.fromTo(
          tile.querySelectorAll("[data-draw]"),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.1 },
          0.3 + i * step,
        ),
      );
      return tl;
    };

    mm.add(ALWAYS, () => {
      driftBlobs(root);
      dimFill(root, one("[data-title]"));
    });

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 70%").add(head(), 0).add(tilesIn($("[data-tile]")), 0.3);
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-head]"), "top 85%").add(head());
      $("[data-tile]").forEach((tile) =>
        scrollTl(tile, "top 90%").add(tilesIn([tile], 0)),
      );
    });

    mm.add(POINTER, () => tiltCards($("[data-tilt]"), 6));
  });

  return (
    <section
      ref={rootRef}
      id="packages-promise"
      aria-labelledby="packages-promise-heading"
      className="relative isolate overflow-x-clip bg-ink py-[clamp(4rem,12svh,9rem)] text-on-dark"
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
        <div data-head className="lg:sticky lg:top-[14svh] lg:self-start">
          <div
            data-badge
            aria-hidden="true"
            className="relative mb-8 hidden h-[clamp(7rem,10vw,9.5rem)] w-[clamp(7rem,10vw,9.5rem)] place-items-center rounded-full bg-on-dark/10 sm:grid"
          >
            <svg
              viewBox="0 0 200 200"
              className="absolute inset-0 h-full w-full animate-spin [animation-duration:24s]"
            >
              <defs>
                <path
                  id={ringId}
                  d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"
                />
              </defs>
              <text className="fill-on-dark text-[15px] font-medium uppercase">
                <textPath href={`#${ringId}`} textLength="470" lengthAdjust="spacing">
                  {content.badge}
                </textPath>
              </text>
            </svg>
            <span className="h-[26%] w-[26%] rounded-full bg-accent" />
          </div>

          <h2
            id="packages-promise-heading"
            data-title
            className={cx(
              "max-w-[12ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light",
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
              "mt-5 max-w-[34ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.25rem)] font-light text-on-dark/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {content.items.map((item, i) => (
            <li key={item.id} data-tile className="group">
              <div
                data-tilt
                className="relative flex min-h-[clamp(14rem,30svh,20rem)] flex-col justify-between overflow-hidden rounded-card border border-on-dark/10 bg-on-dark/5 p-[clamp(1.5rem,2vw,2.25rem)] backdrop-blur-sm"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-700 ease-[var(--ease-smooth-out)] group-hover:scale-y-100"
                />
                <div className="relative z-10 flex items-start justify-between text-on-dark">
                  <Icon name={item.id} />
                  <span className="text-sm tabular-nums opacity-60">
                    {pad.format(i + 1)}
                  </span>
                </div>
                <div className="relative z-10">
                  <h3
                    className={cx(
                      "text-[clamp(1.375rem,min(0.7rem_+_1.4vw,0.4rem_+_3.2svh),2.25rem)] font-light",
                      isBn ? "leading-[1.35]" : "leading-[1.1] tracking-[-0.03em]",
                    )}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={cx(
                      "mt-3 text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.0625rem)] text-on-dark/70 transition-colors duration-500 group-hover:text-on-dark/90",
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

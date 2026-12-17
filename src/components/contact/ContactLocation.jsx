"use client";

import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiCheck, FiCopy, FiMapPin } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Words,
  dimFill,
  driftBlobs,
  fadeUp,
  pointerFx,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { HoursTable, LiveClock, LiveStatus } from "@/components/contact/live";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const GHOST =
  "inline-flex items-center gap-2 rounded-pill border border-on-dark/25 px-5 py-3 text-[15px] font-medium text-on-dark transition-[background-color,color,border-color] duration-300 hover:border-accent hover:bg-accent hover:text-ink";

export default function ContactLocation({ content, live, schedule, lang }) {
  const rootRef = useRef(null);
  const timer = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";

  const { address } = content;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.mapQuery)}`;

  const [copied, setCopied] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address.lines.join(", "));
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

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
      ).fromTo(
        one("[data-pin-icon]"),
        { y: -70, autoAlpha: 0, scale: 0.6 },
        { y: 0, autoAlpha: 1, scale: 1, duration: m.slide * 1.8, ease: "bounce.out" },
        0.45,
      );
      wordsRise(tl, $("[data-word]"), m, 0.5);
      fadeUp(tl, $("[data-address]"), m, 0.95, { stagger: 0.1 });
      fadeUp(tl, $("[data-action]"), m, 1.1, { stagger: 0.1, y: 20 });
      tl.fromTo(
        one("[data-hours-card]"),
        { autoAlpha: 0, y: 60, scale: 0.97 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal,
          clearProps: "opacity,visibility,transform",
        },
        0.7,
      );
      fadeUp(tl, $("[data-hours-row]"), m, 1.15, { stagger: 0.06, y: 18 });

      // Radar pulses start once the pin has landed.
      const radar = $("[data-radar]").map((ring, i) =>
        gsap.fromTo(
          ring,
          { scale: 0.45, autoAlpha: 0.7 },
          {
            scale: 1.7,
            autoAlpha: 0,
            duration: 3.2,
            ease: "power1.out",
            repeat: -1,
            delay: i * 1.05,
            paused: true,
          },
        ),
      );
      tl.add(() => radar.forEach((r) => r.play()), 1.2);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 75%").add(intro());
      driftBlobs(root);
      dimFill(root, one("[data-title]"), { start: "top 90%", end: "top 45%" });
    });

    mm.add(POINTER, () => pointerFx(root, [], true));
  });

  return (
    <section
      ref={rootRef}
      id="contact-location"
      aria-labelledby="contact-location-heading"
      className="bg-bg pb-[clamp(2rem,6svh,4rem)] md:pb-[clamp(3rem,8svh,6rem)]"
    >
      <div className="container-wide">
        <div
          data-panel
          className="relative isolate overflow-hidden rounded-card bg-ink px-[clamp(1.5rem,4vw,5rem)] py-[clamp(3rem,10svh,7rem)] text-on-dark"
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

          <div className="grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 lg:grid-cols-[1fr_1fr] lg:items-center">
            {/* Address */}
            <div>
              <div className="relative grid h-[clamp(6rem,12svh,8rem)] w-[clamp(6rem,12svh,8rem)] place-items-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    data-radar
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-accent/60"
                  />
                ))}
                <span
                  data-pin-icon
                  className="relative grid h-14 w-14 place-items-center rounded-full bg-accent text-ink shadow-card"
                >
                  <FiMapPin aria-hidden="true" className="h-6 w-6" />
                </span>
              </div>

              <h2
                id="contact-location-heading"
                data-title
                className={cx(
                  "mt-6 max-w-[14ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light",
                  isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
                )}
              >
                <span className="sr-only">{content.title}</span>
                <span aria-hidden="true">
                  <Words text={content.title} />
                </span>
              </h2>

              <p
                data-address
                className={cx(
                  "mt-5 max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.5vw,1.25rem)] font-light text-on-dark/70",
                  isBn ? "leading-[1.7]" : "leading-relaxed",
                )}
              >
                {content.text}
              </p>

              <address
                data-address
                className="mt-6 text-[clamp(1.125rem,0.8rem_+_0.7vw,1.625rem)] not-italic leading-snug text-on-dark"
              >
                {address.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>

              <div className="mt-8 flex flex-wrap gap-3">
                <div data-action>
                  <div data-magnet className="inline-block">
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cx(GHOST, FOCUS)}
                    >
                      {content.directions}
                      <FiArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
                <div data-action>
                  <div data-magnet className="inline-block">
                    <button
                      type="button"
                      onClick={copyAddress}
                      className={cx(GHOST, FOCUS)}
                    >
                      {copied ? (
                        <FiCheck className="h-4 w-4" />
                      ) : (
                        <FiCopy className="h-4 w-4" />
                      )}
                      <span className="relative grid overflow-hidden" aria-live="polite">
                        <span
                          className={cx(
                            "col-start-1 row-start-1 transition-transform duration-300",
                            copied && "-translate-y-full",
                          )}
                        >
                          {content.copy}
                        </span>
                        <span
                          aria-hidden={!copied}
                          className={cx(
                            "col-start-1 row-start-1 translate-y-full transition-transform duration-300",
                            copied && "translate-y-0",
                          )}
                        >
                          {content.copied}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div
              data-hours-card
              className="rounded-card border border-on-dark/15 bg-on-dark/5 p-[clamp(1.25rem,2.4vw,2.5rem)] backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-3">
                <h3 className="text-[clamp(1.25rem,0.9rem_+_0.7vw,1.75rem)] font-light">
                  {content.hoursTitle}
                </h3>
                <LiveClock
                  schedule={schedule}
                  locale={locale}
                  label={live.clockLabel}
                />
              </div>
              <LiveStatus
                schedule={schedule}
                labels={live}
                locale={locale}
                className="mb-2"
              />
              <HoursTable schedule={schedule} labels={live} locale={locale} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

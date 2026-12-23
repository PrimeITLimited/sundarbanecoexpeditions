"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  Words,
  dimFill,
  fadeUp,
  useIsoLayoutEffect,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { FOCUS_WHITE } from "@/components/packages/shared";

export default function DetailEssentials({ item, content, story, lang }) {
  const rootRef = useRef(null);
  const readyRef = useRef(null);
  const wasReady = useRef(false);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);

  const bring = item.bring;
  const [packed, setPacked] = useState(() => new Set());
  const total = bring.length;
  const done = packed.size;
  const all = done === total;

  const toggle = (text) =>
    setPacked((s) => {
      const next = new Set(s);
      if (next.has(text)) next.delete(text);
      else next.add(text);
      return next;
    });

  /* A small cheer when everything is packed. */
  useIsoLayoutEffect(() => {
    const el = readyRef.current;
    if (all && !wasReady.current && el && !reduced()) {
      gsap.fromTo(
        el,
        { scale: 0.92 },
        { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" },
      );
    }
    wasReady.current = all;
  }, [all]);

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      return tl;
    };

    const good = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, $("[data-h]"), m, 0, { y: 16 });
      fadeUp(tl, $("[data-row]"), m, 0.1, { stagger: 0.08, y: 20 });
      tl.fromTo(
        $("[data-rule]"),
        { scaleX: 0 },
        { scaleX: 1, duration: m.reveal * 1.2, ease: "power3.inOut", stagger: 0.08 },
        0.1,
      );
      return tl;
    };

    const pack = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, $("[data-pack-h]"), m, 0, { y: 16 });
      tl.fromTo(
        $("[data-pack]"),
        { autoAlpha: 0, scale: 0.85, y: 20 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: m.slide,
          ease: "back.out(1.6)",
          stagger: 0.06,
          clearProps: "opacity,visibility,transform",
        },
        0.1,
      );
      fadeUp(tl, one("[data-progress-wrap]"), m, 0.4, { y: 14 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 85%").add(head());
      scrollTl(one("[data-good]"), "top 85%").add(good());
      scrollTl(one("[data-bag]"), "top 85%").add(pack());
      dimFill(root, one("[data-title]"));
    });
  });

  return (
    <section
      ref={rootRef}
      id="pd-essentials"
      aria-labelledby="pd-essentials-heading"
      className="relative scroll-mt-32 overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div data-head>
          <p
            data-kicker
            className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
          >
            {content.kicker}
          </p>
          <h2
            id="pd-essentials-heading"
            data-title
            className={cx(
              "mt-5 max-w-[18ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>
        </div>

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-14 lg:grid-cols-2">
          {/* Good to know */}
          <div data-good>
            <h3
              data-h
              className="text-[clamp(1.375rem,0.9rem_+_0.9vw,2rem)] font-light tracking-[-0.02em] text-ink"
            >
              {story.goodToKnow}
            </h3>
            <dl className="mt-4">
              {item.good.map((row) => (
                <div key={row.label} data-row className="relative">
                  <span
                    data-rule
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px origin-left bg-ink/15"
                  />
                  <div className="flex items-start justify-between gap-6 py-4">
                    <dt className="text-sm text-ink/55">{row.label}</dt>
                    <dd
                      className={cx(
                        "text-right text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.125rem)] text-ink",
                        isBn ? "leading-[1.6]" : "leading-snug",
                      )}
                    >
                      {row.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* Packing list */}
          <div data-bag>
            <h3
              data-pack-h
              className="text-[clamp(1.375rem,0.9rem_+_0.9vw,2rem)] font-light tracking-[-0.02em] text-ink"
            >
              {story.bring}
            </h3>
            <p data-pack-h className="mt-1 text-sm text-ink/55">
              {content.hint}
            </p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {bring.map((text) => {
                const on = packed.has(text);
                return (
                  <li key={text} data-pack>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => toggle(text)}
                      className={cx(
                        "group inline-flex items-center gap-2.5 rounded-pill border py-2.5 pl-3 pr-4 text-[15px] transition-[background-color,color,border-color,transform] duration-300 active:scale-95",
                        on
                          ? "border-primary bg-primary text-on-primary"
                          : "border-ink/15 bg-bg text-ink hover:border-ink/40",
                        FOCUS_WHITE,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cx(
                          "grid h-5 w-5 place-items-center rounded-full border transition-colors duration-300",
                          on ? "border-on-primary/60 bg-on-primary/15" : "border-ink/30",
                        )}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-3 w-3 fill-none stroke-on-primary"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path
                            d="M5 12.5l4.5 4.5L19 7.5"
                            pathLength="1"
                            className={cx(
                              "[stroke-dasharray:1] transition-[stroke-dashoffset] duration-300",
                              on ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1]",
                            )}
                          />
                        </svg>
                      </span>
                      <span className={on ? "line-through decoration-on-primary/60" : ""}>
                        {text}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div data-progress-wrap className="mt-6">
              <div className="flex items-center gap-4 text-sm text-ink/65">
                <span
                  aria-hidden="true"
                  className="h-[3px] flex-1 overflow-hidden rounded-full bg-ink/10"
                >
                  <span
                    className="block h-full origin-left bg-primary transition-transform duration-500 ease-[var(--ease-smooth-out)]"
                    style={{ transform: `scaleX(${total ? done / total : 0})` }}
                  />
                </span>
                <span aria-live="polite" className="tabular-nums">
                  {content.packed
                    .replace("{count}", nf.format(done))
                    .replace("{total}", nf.format(total))}
                </span>
                {done > 0 && (
                  <button
                    type="button"
                    onClick={() => setPacked(new Set())}
                    className={cx(
                      "rounded-lg px-2 py-1 font-medium text-ink underline decoration-primary decoration-2 underline-offset-4",
                      FOCUS_WHITE,
                    )}
                  >
                    {content.reset}
                  </button>
                )}
              </div>

              <div
                className={cx(
                  "grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-smooth-out)]",
                  all ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  <p
                    ref={readyRef}
                    role="status"
                    className="mt-4 inline-flex items-center gap-2 rounded-pill bg-accent px-4 py-2 text-sm font-semibold text-ink"
                  >
                    {all ? content.ready : ""}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  DESKTOP,
  MOBILE,
  Words,
  dimFill,
  fadeUp,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

const PANEL_OPEN =
  "grid-rows-[1fr] opacity-100 [transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out),opacity_var(--motion-enter)_var(--ease-smooth-out)_80ms]";
const PANEL_CLOSED =
  "grid-rows-[0fr] opacity-0 [transition:grid-template-rows_var(--motion-enter)_var(--ease-smooth-in),opacity_var(--motion-exit)_var(--ease-smooth-in)]";

const RING_INSET =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";

export default function ContactFaq({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";

  const [open, setOpen] = useState(0);
  const toggle = (i) => setOpen((o) => (o === i ? -1 : i));

  const onKeyDown = (e) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const buttons = Array.from(e.currentTarget.querySelectorAll("[data-faq-btn]"));
    const at = buttons.indexOf(document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    let next = at;
    if (e.key === "ArrowDown") next = (at + 1) % buttons.length;
    if (e.key === "ArrowUp") next = (at - 1 + buttons.length) % buttons.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = buttons.length - 1;
    buttons[next].focus();
  };

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline();
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-text]"), m, 0.4);
      return tl;
    };

    const list = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, $("[data-faq-row]"), m, 0, { stagger: 0.1, y: 44 });
      tl.fromTo(
        $("[data-divider]"),
        { scaleX: 0 },
        { scaleX: 1, duration: m.reveal * 1.3, ease: "power3.inOut", stagger: 0.1 },
        0.1,
      ).fromTo(
        $("[data-icon]"),
        { scale: 0, rotate: -90 },
        {
          scale: 1,
          rotate: 0,
          duration: m.slide,
          ease: "back.out(2.2)",
          stagger: 0.1,
          clearProps: "transform",
        },
        0.2,
      );
      return tl;
    };

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 70%").add(head(), 0).add(list(), 0.2);
      dimFill(root, one("[data-title]"));
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-title]"), "top 88%").add(head());
      scrollTl(one("[data-list]"), "top 85%").add(list());
      dimFill(root, one("[data-title]"));
    });
  });

  return (
    <section
      ref={rootRef}
      id="contact-faq"
      aria-labelledby="contact-faq-heading"
      className="relative overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-10 lg:grid-cols-[38fr_62fr]">
        <div>
          <h2
            id="contact-faq-heading"
            data-title
            className={cx(
              "max-w-[12ch] text-[clamp(2.25rem,min(1rem_+_3.4vw,0.5rem_+_7svh),5.5rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.03] tracking-[-0.04em]",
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
              "mt-6 max-w-[34ch] text-[clamp(1rem,0.7rem_+_0.5vw,1.25rem)] font-light text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        <ul
          data-list
          onKeyDown={onKeyDown}
          className="flex flex-col [--ic:clamp(2.75rem,6.2svh,3.5rem)]"
        >
          {content.items.map((item, i) => {
            const on = open === i;
            return (
              <li key={item.id} data-faq-row className="relative">
                {i > 0 && (
                  <span
                    data-divider
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px origin-left bg-ink/15"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute inset-x-0 top-0 z-10 h-[2px] origin-left bg-primary transition-transform duration-700 ease-[var(--ease-smooth-out)]",
                    on ? "scale-x-100" : "scale-x-0",
                  )}
                />

                <h3>
                  <button
                    type="button"
                    id={`cfaq-btn-${item.id}`}
                    data-faq-btn
                    aria-expanded={on}
                    aria-controls={`cfaq-panel-${item.id}`}
                    onClick={() => toggle(i)}
                    className={cx(
                      "group flex w-full items-center justify-between gap-6 rounded-lg py-[clamp(1.1rem,3.2svh,2.25rem)] text-left",
                      RING_INSET,
                    )}
                  >
                    <span
                      className={cx(
                        "block text-[clamp(1.25rem,min(0.7rem_+_1.5vw,0.4rem_+_3.8svh),2.5rem)] font-light transition-[color,transform] duration-500 ease-[var(--ease-smooth-out)]",
                        isBn ? "leading-[1.4]" : "leading-[1.15] tracking-[-0.025em]",
                        on
                          ? "text-ink"
                          : "text-ink/45 group-hover:translate-x-1.5 group-hover:text-ink/70",
                      )}
                    >
                      {item.q}
                    </span>
                    <span
                      data-icon
                      aria-hidden="true"
                      className={cx(
                        "relative grid h-[var(--ic)] w-[var(--ic)] shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[var(--ease-smooth-out)]",
                        on
                          ? "rotate-180 border-primary bg-primary text-on-primary"
                          : "border-ink/30 text-ink/60 group-hover:border-ink group-hover:text-ink",
                      )}
                    >
                      <span className="absolute h-[2px] w-[34%] rounded-full bg-current" />
                      <span
                        className={cx(
                          "absolute h-[2px] w-[34%] rounded-full bg-current transition-transform duration-500 ease-[var(--ease-smooth-out)]",
                          on ? "rotate-0" : "rotate-90",
                        )}
                      />
                    </span>
                  </button>
                </h3>

                <div
                  id={`cfaq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`cfaq-btn-${item.id}`}
                  inert={!on}
                  className={cx("grid", on ? PANEL_OPEN : PANEL_CLOSED)}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p
                      className={cx(
                        "max-w-[56ch] pb-[clamp(1.1rem,3.2svh,2.25rem)] pr-[calc(var(--ic)+1.5rem)] text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.1875rem)] text-ink/70",
                        isBn ? "leading-[1.8]" : "leading-relaxed",
                      )}
                    >
                      {item.a}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

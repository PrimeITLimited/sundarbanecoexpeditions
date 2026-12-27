"use client";

import { useEffect, useRef, useState } from "react";
import { FiMessageCircle, FiMinus, FiPlus } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Rings,
  Words,
  countTween,
  drawRings,
  driftBlobs,
  fadeUp,
  floatLoop,
  tiltCards,
  useIsoLayoutEffect,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { Cta, FOCUS_WHITE } from "@/components/packages/shared";
import { waHref } from "@/components/packages/details/helpers";

export default function DetailBooking({ item, content, common, lang }) {
  const rootRef = useRef(null);
  const totalRef = useRef(null);
  const shown = useRef(null);
  const first = useRef(true);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const nf = new Intl.NumberFormat(locale);

  const [count, setCount] = useState(Math.min(2, item.group));
  const [date, setDate] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, "0");
      setToday(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const total = item.price * count;
  if (shown.current === null) shown.current = total;
  const money = (n) => `${common.currency}${nf.format(Math.round(n))}`;

  const step = (dir) => setCount((c) => Math.min(item.group, Math.max(1, c + dir)));

  /* The estimate glides to the new total. */
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = totalRef.current;
    if (!el) return;
    if (reduced()) {
      el.textContent = money(total);
      shown.current = total;
      return;
    }
    const state = { v: shown.current };
    const tween = gsap.to(state, {
      v: total,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        shown.current = state.v;
        el.textContent = money(state.v);
      },
    });
    return () => tween.kill();
  }, [total]);

  const wa = waHref(
    common.whatsapp,
    content.waText
      .replace("{name}", item.name)
      .replace("{count}", String(count))
      .replace("{date}", date || content.noDate),
  );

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
      fadeUp(tl, one("[data-kicker]"), m, 0.3, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.4);
      fadeUp(tl, one("[data-text]"), m, 0.9);
      fadeUp(tl, $("[data-point]"), m, 1.0, { stagger: 0.08, y: 16 });
      tl.fromTo(
        one("[data-card]"),
        { autoAlpha: 0, y: 60, scale: 0.96 },
        { autoAlpha: 1, y: 0, scale: 1, duration: m.reveal },
        0.7,
      ).add(countTween(one("[data-total]"), locale, 1.4), 1.0);
      drawRings(tl, $("[data-ring]"), m, 0.8);
      floatLoop(tl, one("[data-card]"), -8);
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

    mm.add(POINTER, () => tiltCards([one("[data-card]")], 4));
  });

  const stepBtn =
    "grid h-11 w-11 place-items-center rounded-full text-ink transition-[background-color,color,transform] hover:bg-primary hover:text-on-primary active:scale-90 disabled:pointer-events-none disabled:opacity-35";

  return (
    <section
      ref={rootRef}
      id="pd-booking"
      aria-labelledby="pd-booking-heading"
      className="scroll-mt-32 bg-bg py-[clamp(2rem,6svh,4rem)] md:py-[clamp(3rem,8svh,6rem)]"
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
              className="absolute left-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(8rem,22vw,26rem)] font-light leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--color-on-primary)_22%,transparent)]"
            >
              {item.name}
            </p>
          </div>

          <Rings className="absolute right-[6%] top-[8%] hidden text-on-primary/50 md:block" />

          <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p
                data-kicker
                className="inline-flex rounded-pill bg-on-primary/15 px-4 py-1.5 text-sm font-medium"
              >
                {content.kicker}
              </p>
              <h2
                id="pd-booking-heading"
                className={cx(
                  "mt-5 max-w-[12ch] text-[clamp(2.5rem,min(1rem_+_4.4vw,0.5rem_+_8.5svh),6rem)] font-light",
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
              <ul className="mt-6 space-y-2.5">
                {content.points.map((pt) => (
                  <li key={pt} data-point className="flex items-start gap-3 text-on-primary/90">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div
              data-card
              className="rounded-card bg-surface p-[clamp(1.25rem,2.4vw,2.25rem)] text-ink shadow-card"
            >
              <p className="text-sm font-medium text-ink/60">{item.name}</p>

              <div className="mt-5">
                <p id="pd-trav-label" className="mb-3 text-sm font-medium">
                  {content.travellers}
                </p>
                <div
                  role="group"
                  aria-labelledby="pd-trav-label"
                  className="inline-flex items-center gap-2 rounded-pill border border-ink/15 bg-bg p-1.5"
                >
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    disabled={count <= 1}
                    aria-label={content.dec}
                    className={cx(stepBtn, FOCUS_WHITE)}
                  >
                    <FiMinus className="h-5 w-5" />
                  </button>
                  <output
                    aria-live="polite"
                    className="min-w-[3.5rem] text-center text-xl tabular-nums"
                  >
                    {nf.format(count)}
                  </output>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    disabled={count >= item.group}
                    aria-label={content.inc}
                    className={cx(stepBtn, FOCUS_WHITE)}
                  >
                    <FiPlus className="h-5 w-5" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink/55">
                  {common.upTo.replace("{count}", nf.format(item.group))}
                </p>
              </div>

              <div className="mt-5">
                <label htmlFor="pd-date" className="mb-2 block text-sm font-medium">
                  {content.date}
                </label>
                <input
                  id="pd-date"
                  type="date"
                  min={today || undefined}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-banner border border-ink/15 bg-bg px-4 py-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow] duration-300 hover:border-ink/30 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
              </div>

              <div className="mt-6 rounded-banner bg-bg p-4">
                <p className="text-sm text-ink/60">{content.estimate}</p>
                <p className="mt-1 text-[clamp(2.25rem,min(1rem_+_2.6vw,0.5rem_+_5svh),3.75rem)] font-light leading-none tabular-nums">
                  <span
                    ref={totalRef}
                    data-total
                    data-count={total}
                    data-prefix={common.currency}
                  >
                    {money(total)}
                  </span>
                </p>
                <p className="mt-2 text-sm text-ink/60">
                  {content.per
                    .replace("{price}", money(item.price))
                    .replace("{count}", nf.format(count))}
                </p>
              </div>
              <p className="mt-3 text-xs text-ink/55">{content.disclaimer}</p>

              <div className="mt-5">
                <Cta href={href} text={common.bookNow} className="w-full" />
              </div>
              <a
                href={wa ?? undefined}
                target={wa ? "_blank" : undefined}
                rel={wa ? "noopener noreferrer" : undefined}
                aria-disabled={!wa || undefined}
                className={cx(
                  "mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-primary decoration-2 underline-offset-4",
                  FOCUS_WHITE,
                )}
              >
                <FiMessageCircle aria-hidden="true" className="h-4 w-4" />
                {content.whatsapp}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

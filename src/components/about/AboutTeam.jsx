"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  DESKTOP,
  MOBILE,
  Words,
  dimFill,
  fadeUp,
  useSectionMotion,
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";

const HOVER_DELAY = 110;
const HOVER_LOCK = 560;
const CYCLE_MS = 5200;

export default function AboutTeam({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  const items = content.items;
  const n = items.length;

  const [active, setActive] = useState(0);

  /* ---- hover / click / focus (hover is delayed and locked, mouse only) ---- */
  const activeRef = useRef(0);
  const timer = useRef(null);
  const pending = useRef(-1);
  const lock = useRef(0);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const onMove = (i, e) => {
    if (e.pointerType !== "mouse") return;
    if (activeRef.current === i || pending.current === i) return;
    clearTimeout(timer.current);
    pending.current = i;
    timer.current = setTimeout(() => {
      pending.current = -1;
      if (Date.now() < lock.current) return;
      lock.current = Date.now() + HOVER_LOCK;
      setActive(i);
    }, HOVER_DELAY);
  };
  const onLeave = () => {
    clearTimeout(timer.current);
    pending.current = -1;
  };
  const choose = (i) => {
    clearTimeout(timer.current);
    pending.current = -1;
    setActive(i);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  /* ---- slow auto-cycle on desktop (pauses on hover, focus, off-screen) ---- */
  useEffect(() => {
    const root = rootRef.current;
    const list = root?.querySelector("[data-panels]");
    if (!root || !list || reduced()) return;

    const mq = window.matchMedia("(min-width: 1024px)");
    const state = { view: false, held: false };
    let interval = null;

    const sync = () => {
      clearInterval(interval);
      interval = null;
      if (mq.matches && state.view && !state.held) {
        interval = setInterval(() => setActive((a) => (a + 1) % n), CYCLE_MS);
      }
    };
    const hold = (value) => () => {
      state.held = value;
      sync();
    };
    const enter = hold(true);
    const leave = hold(false);

    const io = new IntersectionObserver(
      ([entry]) => {
        state.view = entry.isIntersecting;
        sync();
      },
      { threshold: 0.4 },
    );

    io.observe(root);
    list.addEventListener("pointerenter", enter);
    list.addEventListener("pointerleave", leave);
    list.addEventListener("focusin", enter);
    list.addEventListener("focusout", leave);
    mq.addEventListener("change", sync);

    return () => {
      clearInterval(interval);
      io.disconnect();
      list.removeEventListener("pointerenter", enter);
      list.removeEventListener("pointerleave", leave);
      list.removeEventListener("focusin", enter);
      list.removeEventListener("focusout", leave);
      mq.removeEventListener("change", sync);
    };
  }, [n]);

  /* ---- intro ---- */
  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline();
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-intro-text]"), m, 0.4);
      return tl;
    };

    const panel = (el, at = 0) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wipe(tl, el, el.querySelector("[data-zoom] img"), "bottom", m, at, 0.9);
      fadeUp(tl, el.querySelectorAll("[data-panel-info]"), m, at + 0.5, {
        stagger: 0.06,
        y: 18,
      });
      return tl;
    };

    mm.add(DESKTOP, () => {
      const master = scrollTl(root, "top 70%").add(head(), 0);
      $("[data-panel]").forEach((el, i) => master.add(panel(el), 0.3 + i * 0.12));
      dimFill(root, one("[data-title]"));
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-title]"), "top 88%").add(head());
      $("[data-panel]").forEach((el) => scrollTl(el, "top 90%").add(panel(el)));
      dimFill(root, one("[data-title]"));
    });
  });

  return (
    <section
      ref={rootRef}
      id="about-team"
      aria-labelledby="about-team-heading"
      className="relative overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-end">
          <h2
            id="about-team-heading"
            data-title
            className={cx(
              "max-w-[16ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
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
              "max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/75",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        <ul
          data-panels
          className="mt-[clamp(2.5rem,8svh,5rem)] grid gap-4 sm:grid-cols-2 lg:flex lg:h-[clamp(26rem,66svh,42rem)] lg:gap-3"
        >
          {items.map((item, i) => {
            const on = active === i;
            return (
              <li
                key={item.id}
                data-panel
                onPointerMove={(e) => onMove(i, e)}
                onPointerLeave={onLeave}
                style={{ "--g": on ? 4.2 : 1 }}
                className="relative isolate aspect-[4/5] overflow-hidden rounded-card bg-ink/10 text-on-dark lg:aspect-auto lg:min-w-0 lg:[flex:var(--g)_1_0%] lg:[transition:flex-grow_var(--motion-slide)_var(--ease-smooth-out)]"
              >
                <div
                  data-zoom
                  className={cx(
                    "absolute inset-0 transition-transform duration-[1200ms] ease-out",
                    on && "lg:scale-[1.06]",
                  )}
                >
                  <Image
                    src={item.image ?? `/images/about/team/${item.id}.jpg`}
                    alt={item.imageAlt ?? item.name}
                    fill
                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-scrim/75 via-scrim/10 to-transparent"
                />

                <span className="absolute left-5 top-5 z-10 rounded-pill bg-on-dark/15 px-3 py-1 text-xs tabular-nums backdrop-blur">
                  {pad.format(i + 1)}
                </span>

                {/* Collapsed label (desktop only) */}
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute bottom-6 left-1/2 hidden -translate-x-1/2 rotate-180 text-lg font-light tracking-wide transition-opacity duration-300 [writing-mode:vertical-rl] lg:block",
                    on ? "opacity-0" : "opacity-100 delay-300",
                  )}
                >
                  {item.name}
                </span>

                {/* Details: always visible below lg, on the open panel at lg */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-[clamp(1.25rem,2vw,2rem)]">
                  <div
                    className={cx(
                      "transition-[opacity,transform] duration-500",
                      on
                        ? "lg:translate-y-0 lg:opacity-100 lg:delay-200"
                        : "lg:translate-y-4 lg:opacity-0",
                    )}
                  >
                    <p data-panel-info className="text-sm text-on-dark/70">
                      {item.role}
                    </p>
                    <h3
                      data-panel-info
                      className={cx(
                        "mt-1 text-[clamp(1.5rem,min(0.7rem_+_1.8vw,0.4rem_+_4svh),3rem)] font-light",
                        isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.03em]",
                      )}
                    >
                      {item.name}
                    </h3>
                    <p
                      data-panel-info
                      className={cx(
                        "mt-3 max-w-[38ch] text-[clamp(0.875rem,0.6rem_+_0.35vw,1rem)] text-on-dark/80",
                        isBn ? "leading-[1.7]" : "leading-relaxed",
                      )}
                    >
                      {item.bio}
                    </p>
                    <div
                      data-panel-info
                      className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
                    >
                      <p className="text-sm text-on-dark/70">
                        <span className="tabular-nums text-on-dark">
                          {nf.format(item.years)}
                        </span>{" "}
                        {content.yearsLabel}
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {item.languages.map((l) => (
                          <li
                            key={l}
                            className="rounded-pill bg-on-dark/15 px-3 py-1 text-xs backdrop-blur"
                          >
                            {l}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => choose(i)}
                  onFocus={() => choose(i)}
                  aria-pressed={on}
                  aria-label={`${content.show} ${item.name}`}
                  className="absolute inset-0 z-20 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

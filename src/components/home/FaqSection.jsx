"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Opening is a soft ease-out; closing is quicker with an ease-in. */
const PANEL_OPEN =
  "grid-rows-[1fr] opacity-100 [transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out),opacity_var(--motion-enter)_var(--ease-smooth-out)_80ms]";
const PANEL_CLOSED =
  "grid-rows-[0fr] opacity-0 [transition:grid-template-rows_var(--motion-enter)_var(--ease-smooth-in),opacity_var(--motion-exit)_var(--ease-smooth-in)]";

const RING_INSET =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";

/* Hover-to-open tuning (milliseconds) */
const HOVER_DELAY = 110; // pause before a hover opens a row
const HOVER_LOCK = 520; // ignore hovers while rows are resizing

function ArrowIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cx("h-5 w-5 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Words({ text, attr }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          {...{ [attr]: "" }}
          className="inline-block origin-bottom-left will-change-transform"
        >
          {word}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

function countTween(el, locale, duration = 1.2) {
  const format = new Intl.NumberFormat(locale);
  const state = { v: 0 };
  el.textContent = format.format(0);
  return gsap.to(state, {
    v: Number(el.dataset.count),
    duration,
    ease: "power2.out",
    onUpdate: () => {
      el.textContent = format.format(state.v);
    },
  });
}

export default function FaqSection({ content, lang }) {
  const rootRef = useRef(null);
  const prevOpenRef = useRef(0);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const [open, setOpen] = useState(0);
  const toggle = (i) => setOpen((o) => (o === i ? -1 : i));

  /* ---------- hover-to-open ---------- */

  const hoverTimer = useRef(null);
  const pendingRef = useRef(-1); // row waiting to open
  const lockRef = useRef(0); // ignore hovers while rows are resizing
  const hoverOpened = useRef(-1); // row the hover just opened

  const onRowMove = (i, e) => {
    if (e.pointerType !== "mouse") return; // touch and pen use tap
    if (open === i || pendingRef.current === i) return;
    clearTimeout(hoverTimer.current);
    pendingRef.current = i;
    hoverTimer.current = setTimeout(() => {
      pendingRef.current = -1;
      if (Date.now() < lockRef.current) return;
      hoverOpened.current = i;
      lockRef.current = Date.now() + HOVER_LOCK;
      setOpen(i);
    }, HOVER_DELAY);
  };

  const onRowLeave = () => {
    clearTimeout(hoverTimer.current);
    pendingRef.current = -1;
  };

  const onRowClick = (i) => {
    clearTimeout(hoverTimer.current);
    pendingRef.current = -1;
    if (hoverOpened.current === i) {
      hoverOpened.current = -1; // hover just opened it, so keep it open
      return;
    }
    hoverOpened.current = -1;
    toggle(i);
  };

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const [slotsPre, slotsPost] = content.slots.split("{count}");

  const onListKeyDown = (e) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const buttons = Array.from(
      e.currentTarget.querySelectorAll("[data-faq-btn]"),
    );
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

  /* ---------- opening: the answer rises in word by word ---------- */

  useIsoLayoutEffect(() => {
    if (prevOpenRef.current === open) return;
    prevOpenRef.current = open;

    const root = rootRef.current;
    if (!root || open < 0 || reduced()) return;

    const m = getMotion();
    const words = gsap.utils.toArray(
      `[data-faq-row="${open}"] [data-a-word]`,
      root,
    );
    const tween = gsap.fromTo(
      words,
      { yPercent: 115 },
      {
        yPercent: 0,
        duration: m.slide,
        ease: EASE.out,
        stagger: 0.012,
        delay: m.exit * 0.6,
        clearProps: "transform",
      },
    );
    return () => tween.kill();
  }, [open]);

  /* ---------- scroll reveal + live motion ---------- */

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    registerGsapPlugins();

    const m = getMotion();
    const $ = (selector) => gsap.utils.toArray(selector, root);
    const one = (selector) => root.querySelector(selector);

    const counters = $("[data-count]");
    const finals = counters.map((el) => el.textContent);

    const title = () => {
      const tl = gsap.timeline();
      tl.fromTo(
        $("[data-word]"),
        { yPercent: 125, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: m.reveal,
          ease: EASE.out,
          stagger: m.stagger * 1.2,
        },
      );
      return tl;
    };

    const list = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-faq-row]"),
        { autoAlpha: 0, y: 44 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide * 1.2,
          stagger: 0.1,
          clearProps: "opacity,visibility,transform",
        },
        0,
      )
        .fromTo(
          $("[data-divider]"),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: m.reveal * 1.3,
            ease: "power3.inOut",
            stagger: 0.1,
          },
          0.1,
        )
        .fromTo(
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
        )
        .fromTo(
          $('[data-faq-open="true"] [data-a-word]'),
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: m.slide,
            stagger: 0.012,
            clearProps: "transform",
          },
          0.7,
        );
      return tl;
    };

    const cta = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const sheen = one("[data-sheen]");

      tl.fromTo(
        one("[data-slots]"),
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          clearProps: "opacity,visibility,transform",
        },
        0,
      )
        .add(countTween(one("[data-slots] [data-count]"), locale, 1.2), 0.1)
        .fromTo(
          one("[data-fill]"),
          { clipPath: "inset(0% 100% 0% 0% round 999px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 999px)",
            duration: m.reveal * 1.6,
            ease: "power3.inOut",
          },
          0.2,
        )
        .fromTo(
          one("[data-book]"),
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            clearProps: "opacity,visibility,transform",
          },
          0.35,
        );

      const loop = gsap.fromTo(
        sheen,
        { xPercent: -120 },
        {
          xPercent: 320,
          duration: 2.2,
          ease: "power1.inOut",
          repeat: -1,
          repeatDelay: 1.4,
          paused: true,
        },
      );
      tl.add(() => loop.play());
      return tl;
    };

    const ambient = () => {
      gsap.fromTo(
        $("[data-word]"),
        { opacity: 0.18 },
        {
          opacity: 1,
          ease: "none",
          duration: 0.3,
          stagger: 0.1,
          scrollTrigger: {
            trigger: one("[data-title]"),
            start: "top 85%",
            end: "top 35%",
            scrub: true,
          },
        },
      );
    };

    const scrollTl = (trigger, start) =>
      gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 70%")
        .add(title(), 0)
        .add(list(), 0.2)
        .add(cta(), 0.55);
      ambient();
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one("[data-title]"), "top 88%").add(title());
      scrollTl(one("[data-list]"), "top 85%").add(list());
      scrollTl(one("[data-cta]"), "top 92%").add(cta());
      ambient();
    });

    return () => {
      mm.revert();
      counters.forEach((el, i) => {
        el.textContent = finals[i];
      });
    };
  }, [locale]);

  /* ---------- render ---------- */

  return (
    <section
      ref={rootRef}
      id="faq"
      aria-labelledby="faq-heading"
      className="relative flex min-h-svh items-center overflow-hidden bg-surface py-16 [--pad:clamp(1.25rem,5svh,3.5rem)] md:py-20 lg:py-[var(--pad)]"
    >
      <div className="container-wide">
        <div className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-10 lg:min-h-[calc(100svh-var(--pad)*2)] lg:grid-cols-[38fr_62fr] lg:grid-rows-[auto_1fr]">
          {/* Headline */}
          <div data-title className="lg:col-start-1 lg:row-start-1">
            <h2
              id="faq-heading"
              className={cx(
                "max-w-[11ch] text-[clamp(2.5rem,min(1rem_+_3.8vw,0.5rem_+_8svh),6rem)] font-light text-ink",
                isBn ? "leading-[1.3]" : "leading-[1.03] tracking-[-0.04em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} attr="data-word" />
              </span>
            </h2>
          </div>

          {/* Questions */}
          <ul
            data-list
            onKeyDown={onListKeyDown}
            className="flex flex-col justify-center [--ic:clamp(2.75rem,6.2svh,3.5rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            {content.items.map((item, i) => {
              const on = open === i;
              return (
                <li
                  key={item.id}
                  data-faq-row={i}
                  data-faq-open={on}
                  onPointerMove={(e) => onRowMove(i, e)}
                  onPointerLeave={onRowLeave}
                  className="relative"
                >
                  {i > 0 && (
                    <span
                      data-divider
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px origin-left bg-line"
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
                      id={`faq-btn-${item.id}`}
                      data-faq-btn
                      aria-expanded={on}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => onRowClick(i)}
                      className={cx(
                        "group flex w-full items-center justify-between gap-6 rounded-lg py-[clamp(1.1rem,3.6svh,2.6rem)] text-left",
                        RING_INSET,
                      )}
                    >
                      <span
                        className={cx(
                          "block text-[clamp(1.375rem,min(0.7rem_+_1.8vw,0.4rem_+_4.4svh),3rem)] font-light transition-[color,transform] duration-500 ease-[var(--ease-smooth-out)]",
                          isBn
                            ? "leading-[1.35]"
                            : "leading-[1.1] tracking-[-0.03em]",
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
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${item.id}`}
                    inert={!on}
                    className={cx("grid", on ? PANEL_OPEN : PANEL_CLOSED)}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p
                        className={cx(
                          "max-w-[54ch] pb-[clamp(1.1rem,3.6svh,2.6rem)] pr-[calc(var(--ic)+1.5rem)] text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.1875rem)] text-body",
                          isBn ? "leading-[1.8]" : "leading-relaxed",
                        )}
                      >
                        <span className="sr-only">{item.a}</span>
                        <span aria-hidden="true">
                          <Words text={item.a} attr="data-a-word" />
                        </span>
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Slots + book */}
          <div
            data-cta
            className="flex flex-col gap-6 lg:col-start-1 lg:row-start-2 lg:self-end"
          >
            <div data-slots className="max-w-[16rem]">
              <p className="text-[clamp(0.75rem,0.55rem_+_0.3vw,0.9375rem)] font-medium uppercase leading-snug text-ink">
                {slotsPre}
                <span data-count={content.slotsLeft}>
                  {nf.format(content.slotsLeft)}
                </span>
                {slotsPost}
              </p>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-primary/25">
                <div
                  data-fill
                  className="relative h-full overflow-hidden rounded-full bg-ink"
                  style={{ width: `${content.progress}%` }}
                >
                  <span
                    data-sheen
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-on-dark/45 to-transparent"
                  />
                </div>
              </div>
            </div>

            <div data-book>
              <Link
                href={href}
                className={cx(
                  "intro-book-button intro-book-button--blue",
                  focusRing,
                )}
              >
                <span className="intro-book-button__label">
                  <span className="intro-book-button__text intro-book-button__text--out">
                    {content.bookNow}
                  </span>
                  <span
                    className="intro-book-button__text intro-book-button__text--in"
                    aria-hidden="true"
                  >
                    {content.bookNow}
                  </span>
                </span>
                <span className="intro-book-button__chip" aria-hidden="true">
                  <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--out" />
                  <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--in" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

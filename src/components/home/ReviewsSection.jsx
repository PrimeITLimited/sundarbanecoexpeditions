"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { createOnceScrollTimeline, deferGsap, gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";

const MAX_SECTION_HEIGHT = 1000;

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* One photo per review: used for the big portrait and the small avatar. */
const imageFor = (id) => `/images/home/reviews/${id}.jpg`;

const AUTOPLAY_SECONDS = 5;

/* Autoplay is on by default unless the visitor prefers reduced motion.
   The server always renders it as off, the browser corrects it on hydration. */
const subscribeNothing = () => () => {};
const getAutoplayDefault = () => !reduced();
const getServerAutoplayDefault = () => false;

const RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const NAV_BTN = cx(
  "group grid h-[clamp(3rem,7svh,3.75rem)] w-[clamp(3.25rem,7.5svh,4rem)] place-items-center rounded-banner border border-on-dark/15 bg-on-dark/10 text-on-dark transition-ui",
  "hover:border-primary hover:bg-primary hover:text-on-primary active:scale-95",
  "disabled:pointer-events-none disabled:opacity-40",
  RING,
);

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

function Words({ text, attr, closing = "" }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          {...{ [attr]: "" }}
          className="inline-block origin-bottom-left will-change-transform"
        >
          {word}
          {i === words.length - 1 && closing}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

export default function ReviewsSection({ content, lang }) {
  const rootRef = useRef(null);
  /* Number of transition halves (photo, text) still running. */
  const pendingRef = useRef(0);
  const dirRef = useRef(1);
  const prevIndexRef = useRef(0);
  const prevShownRef = useRef(0);
  const swipeRef = useRef(null);
  const tweenRef = useRef(null);
  const syncRef = useRef(() => {});
  const stepRef = useRef(() => {});
  const holdRef = useRef({
    view: true,
    hidden: false,
  });

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const items = content.items;
  const n = items.length;

  /* `view` drives the photo, counter and progress bar and changes immediately.
     `shown` drives the quote and author and changes once the old text has left. */
  const [view, setView] = useState({ index: 0, prev: -1 });
  const [shown, setShown] = useState(0);
  const { index, prev } = view;
  const current = items[shown];

  /* null = the visitor has not touched the play/pause button yet */
  const autoplayDefault = useSyncExternalStore(
    subscribeNothing,
    getAutoplayDefault,
    getServerAutoplayDefault,
  );
  const [userPlaying, setUserPlaying] = useState(null);
  const playing = userPlaying ?? autoplayDefault;

  /* ---------- navigation: photo wipes while the old text leaves and the new text enters ---------- */

  const go = (dir) => {
    if (pendingRef.current > 0 || n < 2) return;
    const root = rootRef.current;
    const next = (index + dir + n) % n;
    dirRef.current = dir;

    const showPhoto = () => setView((v) => ({ index: next, prev: v.index }));

    if (!root || reduced()) {
      showPhoto();
      setShown(next);
      return;
    }

    pendingRef.current = 2;
    const m = getMotion();
    gsap
      .timeline({ onComplete: () => setShown(next) })
      .to(
        gsap.utils.toArray("[data-q-word]", root),
        {
          yPercent: -115,
          duration: m.exit * 1.6,
          ease: EASE.in,
          stagger: 0.008,
        },
        0,
      )
      .to(
        gsap.utils.toArray("[data-author]", root),
        { autoAlpha: 0, y: -12, duration: m.exit * 1.6, ease: EASE.in },
        0,
      );

    /* Same tick as the text exit, so both start together. */
    showPhoto();
  };

  useIsoLayoutEffect(() => {
    stepRef.current = go;
  });

  const onKeyDown = (e) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };
  const onPointerDown = (e) => {
    swipeRef.current = e.pointerType === "mouse" ? null : e.clientX;
  };
  const onPointerUp = (e) => {
    if (swipeRef.current == null) return;
    const dx = e.clientX - swipeRef.current;
    swipeRef.current = null;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  };

  /* ---------- photo + counter: starts the moment the review changes ---------- */

  useIsoLayoutEffect(() => {
    if (prevIndexRef.current === index) return;
    prevIndexRef.current = index;

    const root = rootRef.current;
    const layer = root?.querySelector(`[data-layer="${index}"]`);

    if (reduced() || !layer) {
      pendingRef.current = Math.max(0, pendingRef.current - 1);
      return;
    }

    const m = getMotion();
    const dir = dirRef.current;

    const tl = gsap.timeline({
      defaults: { ease: EASE.out },
      onComplete: () => {
        pendingRef.current = Math.max(0, pendingRef.current - 1);
      },
    });

    tl.fromTo(
      layer,
      {
        clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
      },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: m.reveal * 1.2,
        ease: "power4.inOut",
        clearProps: "clipPath",
      },
      0,
    )
      .fromTo(
        layer.querySelector("img"),
        { scale: 1.35 },
        { scale: 1, duration: m.reveal * 2, ease: "power3.out" },
        0,
      )
      .fromTo(
        gsap.utils.toArray("[data-counter-num]", root),
        { yPercent: dir > 0 ? 100 : -100 },
        { yPercent: 0, duration: m.slide },
        0,
      );

    return () => {
      tl.kill();
    };
  }, [index]);

  /* ---------- quote + author: the "enter" half ---------- */

  useIsoLayoutEffect(() => {
    if (prevShownRef.current === shown) return;
    prevShownRef.current = shown;

    const root = rootRef.current;

    if (reduced() || !root) {
      pendingRef.current = Math.max(0, pendingRef.current - 1);
      return;
    }

    const m = getMotion();
    const $ = (s) => gsap.utils.toArray(s, root);

    const tl = gsap.timeline({
      defaults: { ease: EASE.out },
      onComplete: () => {
        pendingRef.current = Math.max(0, pendingRef.current - 1);
      },
    });

    tl.fromTo(
      $("[data-q-word]"),
      { yPercent: 115 },
      { yPercent: 0, duration: m.reveal * 0.9, stagger: 0.012 },
      0,
    )
      .fromTo(
        $("[data-author]"),
        { autoAlpha: 0, y: 16 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          clearProps: "opacity,visibility,transform",
        },
        0.2,
      )
      .fromTo(
        $("[data-avatar]"),
        { scale: 0.7 },
        { scale: 1, duration: m.slide, ease: "back.out(2)" },
        0.2,
      );

    return () => {
      tl.kill();
    };
  }, [shown]);

  /* ---------- autoplay: only the play/pause button stops it ---------- */

  /* It also waits while the section is off-screen or the tab is hidden,
     so nothing changes while nobody can see it. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const hold = holdRef.current;

    const sync = () => {
      const t = tweenRef.current;
      if (!t) return;
      if (!hold.view || hold.hidden) t.pause();
      else t.play();
    };
    syncRef.current = sync;

    const visibility = () => {
      hold.hidden = document.hidden;
      sync();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        hold.view = entry.isIntersecting;
        sync();
      },
      { threshold: 0.4 },
    );

    document.addEventListener("visibilitychange", visibility);
    io.observe(root);

    return () => {
      document.removeEventListener("visibilitychange", visibility);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const bar = root?.querySelector("[data-progress-bar]");
    if (!bar) return;

    if (!playing) {
      gsap.set(bar, { scaleX: 0 });
      return;
    }

    const tween = gsap.fromTo(
      bar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: AUTOPLAY_SECONDS,
        ease: "none",
        paused: true,
        onComplete: () => stepRef.current(1),
      },
    );
    tweenRef.current = tween;
    syncRef.current();

    return () => {
      tween.kill();
      tweenRef.current = null;
    };
  }, [index, playing]);

  /* ---------- scroll reveal + live motion ---------- */

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    registerGsapPlugins();

    const m = getMotion();
    const $ = (selector) => gsap.utils.toArray(selector, root);
    const one = (selector) => root.querySelector(selector);

    const panel = () => {
      const tl = gsap.timeline();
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
      );
      return tl;
    };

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
      ).fromTo(
        $("[data-nav-btn]"),
        { autoAlpha: 0, scale: 0.6 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: m.slide,
          ease: "back.out(2)",
          stagger: 0.1,
          clearProps: "opacity,visibility,transform",
        },
        0.35,
      );
      return tl;
    };

    const stage = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const layer = one(`[data-layer="0"]`);

      tl.fromTo(
        one("[data-portrait]"),
        { clipPath: "inset(100% 0% 0% 0% round 24px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 24px)",
          duration: m.reveal * 1.4,
          ease: "power4.out",
          clearProps: "clipPath",
        },
        0,
      )
        .fromTo(
          layer.querySelector("img"),
          { scale: 1.4 },
          { scale: 1, duration: m.reveal * 2.2, ease: "power3.out" },
          0,
        )
        .fromTo(
          one("[data-card]"),
          { clipPath: "inset(0% 0% 100% 0% round 24px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            duration: m.reveal * 1.3,
            ease: "power4.inOut",
            clearProps: "clipPath",
          },
          0.15,
        )
        .fromTo(
          one("[data-quote-mark]"),
          { scale: 0, rotate: -25, transformOrigin: "0% 100%" },
          { scale: 1, rotate: 0, duration: m.slide * 1.3, ease: "back.out(2)" },
          0.7,
        )
        .fromTo(
          $("[data-q-word]"),
          { yPercent: 115 },
          { yPercent: 0, duration: m.reveal * 0.9, stagger: 0.018 },
          0.8,
        )
        .fromTo(
          $("[data-author]"),
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            clearProps: "opacity,visibility,transform",
          },
          1.3,
        )
        .fromTo(
          $("[data-avatar]"),
          { scale: 0.7 },
          { scale: 1, duration: m.slide, ease: "back.out(2)" },
          1.3,
        )
        .fromTo(
          $("[data-counter-block]"),
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            clearProps: "opacity,visibility,transform",
          },
          0.9,
        );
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

      gsap.fromTo(
        one("[data-parallax]"),
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: one("[data-portrait]"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      // Soft light drifting behind the panel.
      $("[data-blob]").forEach((el, i) =>
        gsap.to(el, {
          x: i === 0 ? 50 : -60,
          y: i === 0 ? 36 : -30,
          scale: 1.12,
          duration: 9 + i * 3,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        }),
      );
    };

    const pointerFx = () => {
      const el = one("[data-parallax]");
      const x = gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" });

      const onMove = (e) => {
        const r = root.getBoundingClientRect();
        x(((e.clientX - r.left) / r.width - 0.5) * -28);
        y(((e.clientY - r.top) / r.height - 0.5) * -28);
      };
      const onLeave = () => {
        x(0);
        y(0);
      };

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      return () => {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
      };
    };

    const scrollTl = (trigger, start) => createOnceScrollTimeline(trigger, start);

    const mm = gsap.matchMedia(root);

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 70%")
        .add(panel(), 0)
        .add(title(), 0.25)
        .add(stage(), 0.55);
      return deferGsap(ambient, root);
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(root, "top 80%").add(panel(), 0);
      scrollTl(one("[data-title]"), "top 88%").add(title());
      scrollTl(one("[data-stage]"), "top 85%").add(stage());
      return deferGsap(ambient, root);
    });

    mm.add(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      pointerFx,
    );

    return () => mm.revert();
  }, [locale]);

  /* ---------- render ---------- */

  return (
    <section
      ref={rootRef}
      id="reviews"
      aria-labelledby="reviews-heading"
      onKeyDown={onKeyDown}
      className="flex min-h-[min(100svh,var(--max-section-height))] bg-bg px-3 pt-0 pb-3 sm:px-4 lg:px-[clamp(0.75rem,2.2svh,1.5rem)] lg:pb-2"
      style={{ "--max-section-height": `${MAX_SECTION_HEIGHT}px` }}
    >
      <div
        data-panel
        className="relative isolate flex min-h-0 flex-1 flex-col overflow-hidden rounded-card bg-ink px-[clamp(1.25rem,3.4vw,3.5rem)] py-[clamp(1.5rem,5svh,3.5rem)] text-on-dark"
      >
        {/* drifting light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div
            data-blob
            className="absolute -right-[12%] -top-[28%] h-[70%] w-[48%] rounded-full bg-primary/20 blur-3xl"
          />
          <div
            data-blob
            className="absolute -bottom-[30%] -left-[10%] h-[60%] w-[40%] rounded-full bg-primary/15 blur-3xl"
          />
        </div>

        {/* Headline + arrows */}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-6">
          <div data-title>
            <h2
              id="reviews-heading"
              className={cx(
                "max-w-[20ch] text-[clamp(2.25rem,min(1rem_+_3.3vw,0.5rem_+_6.5svh),4.5rem)] font-light text-on-dark",
                isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.035em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} attr="data-word" />
              </span>
            </h2>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-nav-btn
              onClick={() => go(-1)}
              disabled={n < 2}
              aria-label={content.prev}
              className={NAV_BTN}
            >
              <ArrowIcon className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
            </button>
            <button
              type="button"
              data-nav-btn
              onClick={() => go(1)}
              disabled={n < 2}
              aria-label={content.next}
              className={NAV_BTN}
            >
              <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Stage */}
        <div
          data-stage
          role="group"
          aria-roledescription="carousel"
          aria-label={content.title}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          className="mt-8 grid min-h-0 flex-1 touch-pan-y gap-y-6 md:grid-cols-[minmax(0,278fr)_minmax(0,964fr)] md:grid-rows-[minmax(0,1fr)_auto] md:gap-x-[clamp(1.5rem,3.4vw,3.5rem)] lg:mt-[clamp(1.5rem,6svh,4rem)]"
        >
          {/* Portrait: every review's photo is stacked, the active one wipes in on top */}
          <div
            data-portrait
            className="relative isolate aspect-[4/3] w-full overflow-hidden rounded-card bg-on-dark/10 md:col-start-1 md:row-start-1 md:aspect-square md:self-center"
          >
            <div data-parallax className="absolute -inset-[10%]">
              {items.map((item, i) => (
                <div
                  key={item.id}
                  data-layer={i}
                  aria-hidden={i !== index || undefined}
                  className={cx(
                    "absolute inset-0",
                    i === index ? "z-20" : i === prev ? "z-10" : "invisible",
                  )}
                >
                  <Image
                    src={item.avatar ?? imageFor(item.id)}
                    alt={i === index ? item.name : ""}
                    fill
                    sizes="(min-width: 1024px) 26vw, (min-width: 768px) 30vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Review card */}
          <div
            data-card
            aria-live="polite"
            className="flex min-h-0 flex-col justify-between gap-10 overflow-hidden rounded-card bg-bg p-[clamp(1.5rem,3.4vw,3.5rem)] text-ink md:col-start-2 md:row-span-2 md:row-start-1"
          >
            <div>
              <svg
                data-quote-mark
                aria-hidden="true"
                viewBox="0 0 54 40"
                className="h-[clamp(1.75rem,5svh,3rem)] w-auto fill-ink"
              >
                <path d="M0 40V24C0 10 8 2 22 0v7C15 9 12 13 12 19h10v21H0zm32 0V24C32 10 40 2 54 0v7c-7 2-10 6-10 12h10v21H32z" />
              </svg>

              <p
                className={cx(
                  "mt-[clamp(1rem,3svh,2rem)] max-w-[34ch] text-[clamp(1.25rem,min(0.7rem_+_1.9vw,0.5rem_+_4.4svh),2.75rem)] font-light text-ink",
                  isBn ? "leading-[1.5]" : "leading-[1.15] tracking-[-0.025em]",
                )}
              >
                <span className="sr-only">{current.quote}</span>
                <span aria-hidden="true">
                  <Words text={current.quote} attr="data-q-word" closing="”" />
                </span>
              </p>
            </div>

            <div data-author className="flex items-center gap-4">
              <div
                data-avatar
                className="relative h-[clamp(3.5rem,9svh,5rem)] w-[clamp(3.5rem,9svh,5rem)] shrink-0 overflow-hidden rounded-lg bg-ink/10"
              >
                <Image
                  key={current.id}
                  src={current.avatar ?? imageFor(current.id)}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[clamp(1.0625rem,0.7rem_+_0.6vw,1.5rem)] text-ink">
                  {current.name}
                </p>
                <p className="mt-0.5 text-[clamp(0.875rem,0.6rem_+_0.4vw,1.125rem)] text-ink/60">
                  {current.meta}
                </p>
              </div>
            </div>
          </div>

          {/* Counter, progress, play/pause */}
          <div
            data-counter-block
            className="flex items-center justify-between gap-6 md:col-start-1 md:row-start-2 md:flex-col md:items-start md:justify-end md:gap-3 md:self-end"
          >
            <div className="flex items-center gap-4">
              <p className="flex items-baseline text-[clamp(1.5rem,3.2svh,2.25rem)] font-light leading-none tabular-nums text-on-dark">
                <span className="inline-block overflow-hidden">
                  <span data-counter-num className="inline-block">
                    {nf.format(index + 1)}
                  </span>
                </span>
                <span className="ml-2 text-on-dark/50">{`/ ${nf.format(n)}`}</span>
              </p>

              <button
                type="button"
                onClick={() => setUserPlaying(!playing)}
                aria-label={playing ? content.pause : content.play}
                aria-pressed={playing}
                className={cx(
                  "grid h-9 w-9 place-items-center rounded-full border border-on-dark/20 text-on-dark transition-ui hover:border-primary hover:bg-primary hover:text-on-primary",
                  RING,
                )}
              >
                {playing ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-current"
                  >
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-current"
                  >
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                  </svg>
                )}
              </button>
            </div>

            <div
              aria-hidden="true"
              className="h-[2px] w-32 overflow-hidden rounded-full bg-on-dark/15 md:w-full md:max-w-[14rem]"
            >
              <div
                data-progress-bar
                className="h-full origin-left scale-x-0 bg-primary"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

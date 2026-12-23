"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import BookNowButton from "@/components/ui/BookNowButton";
import { deferGsap, gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Desktop: how far from the top of the screen the photo sticks while the
   list scrolls past. Set this to your sticky header height plus breathing room. */
const DESKTOP_TOP_OFFSET = 96;

/* Mobile: the top edge of the usable screen, in px (your sticky header height
   plus a little breathing room). An opened card is never left above this line. */
const MOBILE_TOP_OFFSET = 80;

/* Mobile: false = the opened card stays where you tapped it (nudged only as
   far as needed to fit on screen). true = it glides to the vertical centre. */
const CENTER_OPENED_CARD = false;

const DESKTOP = "(min-width: 1024px)";
const MOBILE = "(max-width: 1023.98px)";

/* Swap these paths for your real photos (portrait 4:5 works best). */
const imageFor = (id) => `/images/home/packages/${id}.jpg`;

const HOVER_DELAY = 70;
const SLIDE =
  "[transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out),opacity_var(--motion-enter)_var(--ease-smooth-out)]";

/* Mobile: the thumbnail and number badge glide between their two positions. */
const MORPH =
  "[transition:top_var(--motion-slide)_var(--ease-smooth-out),left_var(--motion-slide)_var(--ease-smooth-out),width_var(--motion-slide)_var(--ease-smooth-out),height_var(--motion-slide)_var(--ease-smooth-out),border-radius_var(--motion-slide)_var(--ease-smooth-out)] motion-reduce:[transition:none]";

const RING_INSET =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";

/* ---------- helpers ---------- */

function countTween(el, locale, duration = 1.2) {
  const decimals = Number(el.dataset.decimals || 0);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const state = { v: 0 };
  el.textContent = prefix + format.format(0) + suffix;
  return gsap.to(state, {
    v: Number(el.dataset.count),
    duration,
    ease: "power2.out",
    onUpdate: () => {
      el.textContent = prefix + format.format(state.v) + suffix;
    },
  });
}

/* Where the tapped card should rest once it is open.
   Every card opens to the same height (see the --m-body measuring below), so
   this can be worked out before anything moves. */
function restingTop(card, from) {
  const rem =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const vw = document.documentElement.clientWidth;
  // same maths as h-[clamp(15rem,70vw,21rem)]
  const banner = Math.min(Math.max(15 * rem, vw * 0.7), 21 * rem);
  const body = card.querySelector('[role="region"] > div')?.scrollHeight ?? 0;
  const finalHeight = banner + body + 2; // + borders

  const top = MOBILE_TOP_OFFSET + 8;
  const bottom = window.innerHeight - 12;
  const space = bottom - top;

  // taller than the screen: show the top of the card
  if (finalHeight >= space) return top;

  if (CENTER_OPENED_CARD) return top + (space - finalHeight) / 2;

  // otherwise stay put, moving only as far as needed to fit on screen
  return Math.min(Math.max(from, top), bottom - finalHeight);
}

/* While one card opens and another closes, the page height does not change
   (both use the same duration and easing), so the only thing left to cancel is
   the position of the tapped card. This pins it to its path, frame by frame. */
function glideCard(card, from, to, ms) {
  let frame;
  let start;

  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("wheel", stop);
  };

  const easeInOut = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const tick = (now) => {
    start ??= now;
    const t = ms > 0 ? Math.min((now - start) / ms, 1) : 1;
    const want = from + (to - from) * easeInOut(t);
    const delta = card.getBoundingClientRect().top - want;
    if (Math.abs(delta) > 0.3) {
      window.scrollBy({ top: delta, behavior: "instant" });
    }
    if (t < 1) frame = requestAnimationFrame(tick);
    else stop();
  };

  frame = requestAnimationFrame(tick);
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("wheel", stop, { passive: true });
  return stop;
}

/* Everything inside the white data card: fade up, count up, draw the line. */
function cardContent(root, m, locale) {
  const $ = (s) => gsap.utils.toArray(s, root);
  const tl = gsap.timeline({ defaults: { ease: EASE.out } });

  tl.fromTo(
    $("[data-card-fade]"),
    { autoAlpha: 0, y: 16 },
    {
      autoAlpha: 1,
      y: 0,
      duration: m.slide,
      stagger: 0.06,
      clearProps: "opacity,visibility,transform",
    },
    0,
  );

  $("[data-card] [data-count]").forEach((el, i) =>
    tl.add(countTween(el, locale, 1.2), 0.1 + i * 0.08),
  );

  const path = root.querySelector("[data-chart-path]");
  if (path) {
    tl.fromTo(
      path,
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: m.reveal * 1.4, ease: "power2.inOut" },
      0.15,
    );
  }

  const dot = root.querySelector("[data-chart-dot]");
  const tip = root.querySelector("[data-chart-tip]");
  if (dot) {
    tl.fromTo(
      dot,
      { scale: 0 },
      { scale: 1, duration: m.slide, ease: "back.out(3)" },
      m.reveal * 1.2,
    );
  }
  if (tip) {
    tl.fromTo(
      tip,
      { autoAlpha: 0, y: 10, scale: 0.8 },
      { autoAlpha: 1, y: 0, scale: 1, duration: m.slide, ease: "back.out(2)" },
      m.reveal * 1.25,
    );
  }
  return tl;
}

/* Smooth curve through the points (Catmull-Rom converted to Bezier). */
function buildCurve(values, tipIndex) {
  const W = 200;
  const H = 80;
  const PAD = 12;
  const step = W / (values.length - 1);
  const pts = values.map((v, i) => [
    i * step,
    PAD + (1 - v / 100) * (H - PAD * 2),
  ]);

  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }

  const t = pts[Math.min(Math.max(tipIndex, 0), pts.length - 1)];
  return { d, x: (t[0] / W) * 100, y: (t[1] / H) * 100 };
}

function Chart({ chart }) {
  const curve = useMemo(
    () => buildCurve(chart.values, chart.tipIndex),
    [chart],
  );

  return (
    <div className="relative aspect-[5/2] w-full max-w-[17rem] justify-self-end">
      <span
        aria-hidden="true"
        className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle,color-mix(in_srgb,var(--color-ink)_22%,transparent)_1px,transparent_1.2px)] [background-size:9px_9px] [mask-image:radial-gradient(closest-side,#000_30%,transparent)]"
      />
      <svg
        viewBox="0 0 200 80"
        role="img"
        aria-label={chart.label}
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="tp-chart-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "var(--color-accent)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-primary)" }} />
          </linearGradient>
        </defs>
        <path
          data-chart-path
          d={curve.d}
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="0"
          stroke="url(#tp-chart-grad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <span
        className="absolute"
        style={{ left: `${curve.x}%`, top: `${curve.y}%` }}
      >
        <span
          data-chart-dot
          className="absolute left-0 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-4 ring-surface"
        />
        <span
          data-chart-tip
          className="absolute left-0 top-0 -translate-x-1/2 -translate-y-[calc(100%+0.7rem)] whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-on-dark"
        >
          {chart.tip}
          <span className="absolute left-1/2 top-full -mt-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-ink" />
        </span>
      </span>
    </div>
  );
}

function Star({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" />
    </svg>
  );
}

function Words({ text }) {
  const words = text.trim().split(/\s+/);
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
        <span
          data-word
          className="inline-block origin-bottom-left will-change-transform"
        >
          {word}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

/* ---------- phones and tablets ---------- */

function MobilePackages({
  items,
  index,
  onSelect,
  content,
  href,
  locale,
  isBn,
  nf,
  pad,
  ratingFmt,
}) {
  const listRef = useRef(null);
  const prevRef = useRef(index);
  const stopGlideRef = useRef(null);

  useEffect(() => () => stopGlideRef.current?.(), []);

  /* Every opened card gets the same height (the tallest one's). Then the card
     that closes gives back exactly what the card that opens takes, so the page
     height, and with it the scrollbar, stays put during the swap. */
  useIsoLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const bodies = Array.from(list.querySelectorAll("[data-m-body]"));
    const measure = () => {
      const tallest = Math.max(0, ...bodies.map((b) => b.offsetHeight));
      list.style.setProperty("--m-body", `${tallest + 36}px`); // + pt-4 + pb-5
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    bodies.forEach((b) => ro.observe(b));
    return () => ro.disconnect();
  }, [items, locale]);

  const open = (i, e) => {
    if (i === index) return;
    const card = e.currentTarget.closest("[data-m-card]");
    const from = card.getBoundingClientRect().top;
    const to = restingTop(card, from); // measured before anything changes
    stopGlideRef.current?.();
    onSelect(i);
    const ms = reduced() ? 0 : getMotion().slide * 1000 + 100;
    stopGlideRef.current = glideCard(card, from, to, ms);
  };

  /* Animate the contents of one card as it opens. */
  const revealCard = (card, m) => {
    const $ = (s) => gsap.utils.toArray(s, card);
    const tl = gsap.timeline({ defaults: { ease: EASE.out } });

    tl.fromTo(
      $("[data-m-img]"),
      { scale: 1.35 },
      { scale: 1, duration: m.reveal * 1.8, ease: "power3.out" },
      0,
    )
      .fromTo(
        $("[data-m-shine]"),
        { xPercent: -150, autoAlpha: 1 },
        {
          xPercent: 350,
          duration: m.reveal * 1.3,
          ease: "power2.inOut",
          clearProps: "opacity,visibility,transform",
        },
        0.2,
      )
      .fromTo(
        $("[data-m-pop]"),
        { autoAlpha: 0, y: 22, scale: 0.85 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.slide,
          ease: "back.out(1.8)",
          stagger: 0.07,
          clearProps: "opacity,visibility,transform",
        },
        0.15,
      )
      .fromTo(
        $("[data-m-item]"),
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          stagger: 0.09,
          clearProps: "opacity,visibility,transform",
        },
        0.3,
      );

    $("[data-m-count]").forEach((el) => tl.add(countTween(el, locale, 1), 0.2));
    return tl;
  };

  /* Restore final numbers if an animation is interrupted. */
  const settleNumbers = () => {
    listRef.current?.querySelectorAll("[data-m-count]").forEach((el) => {
      el.textContent = el.dataset.final;
    });
  };

  /* Scroll reveal */
  useIsoLayoutEffect(() => {
    const list = listRef.current;
    if (!list || reduced()) return;

    registerGsapPlugins();
    const m = getMotion();
    const mm = gsap.matchMedia();

    mm.add(MOBILE, () => {
      gsap.utils.toArray("[data-m-card]", list).forEach((card) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: card, start: "top 90%", once: true },
        });
        tl.fromTo(
          card,
          {
            autoAlpha: 0,
            y: 48,
            rotationX: -14,
            scale: 0.95,
            transformPerspective: 800,
            transformOrigin: "50% 100%",
          },
          {
            autoAlpha: 1,
            y: 0,
            rotationX: 0,
            scale: 1,
            duration: m.reveal,
            ease: EASE.out,
            clearProps: "opacity,visibility,transform",
          },
        );
        if (card.dataset.open === "true") tl.add(revealCard(card, m), 0.1);
      });
    });

    return () => {
      mm.revert();
      settleNumbers();
    };
  }, [locale]);

  /* Switching packages */
  useIsoLayoutEffect(() => {
    if (prevRef.current === index) return;
    prevRef.current = index;

    const list = listRef.current;
    if (!list || reduced() || !window.matchMedia(MOBILE).matches) return;

    const card = list.querySelectorAll("[data-m-card]")[index];
    const tl = revealCard(card, getMotion());

    return () => {
      tl.progress(1).kill();
      settleNumbers();
    };
  }, [index]);

  return (
    <ul
      ref={listRef}
      className="mx-auto grid w-full max-w-[36rem] gap-3.5 [overflow-anchor:none] lg:hidden"
    >
      {items.map((item, i) => {
        const on = i === index;
        const price = `${content.currency}${nf.format(item.price)}`;

        return (
          <li
            key={item.id}
            data-m-card
            data-open={on}
            className={cx(
              "overflow-hidden rounded-[1.5rem] border bg-surface text-ink transition-[border-color,box-shadow] duration-500",
              on ? "relative z-10 border-transparent shadow-card" : "border-ink/15",
            )}
          >
            <button
              type="button"
              id={`tp-m-btn-${item.id}`}
              aria-expanded={on}
              aria-controls={`tp-m-panel-${item.id}`}
              onClick={(e) => open(i, e)}
              className={cx(
                "relative block w-full rounded-[1.5rem] text-left [transition:height_var(--motion-slide)_var(--ease-smooth-out)] motion-reduce:[transition:none]",
                on ? "h-[clamp(15rem,70vw,21rem)]" : "h-28",
                RING_INSET,
              )}
            >
              {/* Photo: thumbnail when closed, full banner when open */}
              <span
                className={cx(
                  "absolute block overflow-hidden bg-ink/10",
                  MORPH,
                  on
                    ? "left-0 top-0 h-full w-full rounded-[1.5rem]"
                    : "left-3 top-[11px] h-[5.5rem] w-[5.5rem] rounded-2xl",
                )}
              >
                <span data-m-img className="absolute inset-0 block">
                  <Image
                    src={item.coverImage ?? imageFor(item.id)}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 36rem, 100vw"
                    className="object-cover"
                  />
                </span>
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute inset-0 bg-linear-to-t from-scrim/90 via-scrim/30 to-transparent transition-opacity duration-500",
                    on ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  data-m-shine
                  aria-hidden="true"
                  className="invisible absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-on-dark/30 to-transparent"
                />
              </span>

              {/* Number badge */}
              <span
                aria-hidden="true"
                className={cx(
                  "absolute z-10 grid place-items-center rounded-full font-medium tabular-nums",
                  MORPH,
                  on
                    ? "left-4 top-4 h-10 w-10 bg-primary text-xs text-on-primary"
                    : "left-[18px] top-[17px] h-7 w-7 bg-surface text-[11px] text-ink",
                )}
              >
                <svg
                  viewBox="0 0 48 48"
                  className={cx(
                    "absolute -inset-[6px] h-[calc(100%+12px)] w-[calc(100%+12px)] animate-spin fill-none stroke-on-dark transition-opacity duration-500 [animation-duration:14s] motion-reduce:animate-none",
                    on ? "opacity-90" : "opacity-0",
                  )}
                >
                  <circle
                    cx="24"
                    cy="24"
                    r="22.5"
                    strokeWidth="1.5"
                    strokeDasharray="2 6"
                    strokeLinecap="round"
                  />
                </svg>
                {pad.format(i + 1)}
              </span>

              {/* Closed: title beside the thumbnail */}
              <span
                aria-hidden={on || undefined}
                className={cx(
                  "absolute inset-y-0 left-[7.25rem] right-3 flex items-center gap-2 transition-opacity duration-300",
                  on ? "pointer-events-none opacity-0" : "opacity-100 delay-150",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={cx(
                      "line-clamp-2 text-[1.0625rem] font-medium",
                      isBn ? "leading-[1.4]" : "leading-tight tracking-tight",
                    )}
                  >
                    {item.name}
                  </span>
                  <span className="mt-1 line-clamp-1 text-[0.8125rem] leading-normal text-ink/65">
                    {item.short}
                  </span>
                  <span className="mt-1 block text-sm font-semibold tabular-nums text-primary">
                    {price}
                  </span>
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/15">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-none stroke-current"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </span>

              {/* Open: rating and title over the photo */}
              <span
                aria-hidden={!on || undefined}
                className={cx(
                  "pointer-events-none absolute inset-0 transition-opacity duration-300",
                  on ? "opacity-100" : "opacity-0",
                )}
              >
                <span
                  data-m-pop
                  className="absolute right-4 top-5 flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[0.8125rem] font-medium text-ink"
                >
                  <Star className="h-4 w-4 fill-accent" />
                  <span
                    data-m-count
                    data-count={item.rating}
                    data-decimals="1"
                    data-final={ratingFmt.format(item.rating)}
                    className="tabular-nums"
                  >
                    {ratingFmt.format(item.rating)}
                  </span>
                  {content.reviews}
                </span>
                <span className="absolute inset-x-5 bottom-4 block text-on-dark">
                  <span
                    data-m-item
                    className={cx(
                      "block text-[clamp(1.625rem,8vw,2.25rem)] font-light",
                      isBn
                        ? "leading-[1.35]"
                        : "leading-[1.1] tracking-[-0.025em]",
                    )}
                  >
                    {item.name}
                  </span>
                  <span
                    data-m-item
                    className="mt-1.5 block text-sm leading-snug opacity-90"
                  >
                    {item.short}
                  </span>
                </span>
              </span>
            </button>

            <div
              id={`tp-m-panel-${item.id}`}
              role="region"
              aria-labelledby={`tp-m-btn-${item.id}`}
              inert={!on}
              className={cx(
                "grid",
                SLIDE,
                on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                {/* min-height = the tallest card's body, so all cards open to the same height */}
                <div className="min-h-[var(--m-body,0px)] px-4 pb-5 pt-4">
                  <div data-m-body className="flow-root">
                    {/* Price and trip facts */}
                    <dl
                      className="grid gap-2"
                      style={{
                        gridTemplateColumns: `minmax(0,1.3fr) repeat(${item.stats.length}, minmax(0,1fr))`,
                      }}
                    >
                      <div
                        data-m-pop
                        className="rounded-2xl bg-primary px-3 py-3 text-on-primary"
                      >
                        <dt className="text-[11px] font-medium uppercase leading-tight opacity-85">
                          {content.startFrom}
                        </dt>
                        <dd className="mt-1.5 text-[clamp(1.25rem,6.2vw,1.625rem)] font-medium leading-none tabular-nums">
                          <span
                            key={locale}
                            data-m-count
                            data-count={item.price}
                            data-prefix={content.currency}
                            data-final={price}
                          >
                            {price}
                          </span>
                        </dd>
                      </div>
                      {item.stats.map((stat) => (
                        <div
                          key={stat.label}
                          data-m-pop
                          className="rounded-2xl border border-ink/15 px-2.5 py-3"
                        >
                          <dt className="break-words text-[10.5px] font-medium uppercase leading-tight text-ink/65">
                            {stat.label}
                          </dt>
                          <dd className="mt-1.5 flex flex-wrap items-baseline gap-x-1">
                            <span className="text-[1.375rem] font-medium leading-none tabular-nums">
                              {nf.format(stat.value)}
                            </span>
                            <span className="text-xs text-ink/65">
                              {stat.unit}
                            </span>
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <p
                      data-m-item
                      className="mt-4 text-[0.9375rem] leading-relaxed text-ink/75"
                    >
                      {item.description}
                    </p>

                    <div data-m-item className="mt-5 flex justify-center">
                      <BookNowButton text={content.bookNow} href={href} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- component ---------- */

export default function TopPackagesSection({ content, lang }) {
  const rootRef = useRef(null);
  const hoverRef = useRef(null);
  const prevIndexRef = useRef(0);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  const items = content.items;
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const pad = useMemo(
    () => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
    [locale],
  );
  const ratingFmt = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const [view, setView] = useState({ index: 0, prev: -1 });
  const { index, prev } = view;
  const active = items[index];

  const rows = items
    .map((_, i) => (i === index ? "3.1fr" : "1fr"))
    .join(" ");

  /* ---------- interaction ---------- */

  const activate = (i) =>
    setView((v) => (v.index === i ? v : { index: i, prev: v.index }));

  const onRowEnter = (i, e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverRef.current);
    hoverRef.current = setTimeout(() => activate(i), HOVER_DELAY);
  };
  const onRowLeave = () => clearTimeout(hoverRef.current);

  useEffect(() => () => clearTimeout(hoverRef.current), []);

  const onListKeyDown = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const buttons = Array.from(
      e.currentTarget.querySelectorAll("[data-row-btn]"),
    );
    const at = buttons.indexOf(document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    const next =
      (at + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus();
  };

  /* ---------- change of package (desktop): wipe the photo, refill the card ---------- */

  useIsoLayoutEffect(() => {
    const from = prevIndexRef.current;
    if (from === index) return;
    prevIndexRef.current = index;

    const root = rootRef.current;
    if (!root || reduced() || !window.matchMedia(DESKTOP).matches) return;

    const m = getMotion();
    const dir = index > from ? 1 : -1;
    const layer = root.querySelector(`[data-layer="${index}"]`);
    const layerImg = layer?.querySelector("img");
    const tl = gsap.timeline({ defaults: { ease: EASE.out } });

    if (layer) {
      tl.fromTo(
        layer,
        {
          clipPath: dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: m.reveal * 1.1,
          ease: "power4.inOut",
          clearProps: "clipPath",
        },
        0,
      ).fromTo(
        layerImg,
        { scale: 1.3 },
        { scale: 1, duration: m.reveal * 1.8, ease: "power3.out" },
        0,
      );
    }

    tl.fromTo(
      gsap.utils.toArray(
        '[data-row-active="true"] [data-panel-item]',
        root,
      ),
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: m.slide,
        stagger: 0.08,
        clearProps: "opacity,visibility,transform",
      },
      m.enter * 0.5,
    );

    const rating = root.querySelector(
      '[data-row-active="true"] [data-panel-count]',
    );
    if (rating) tl.add(countTween(rating, locale, 1), m.enter * 0.5);

    tl.add(cardContent(root, m, locale), 0.25);

    return () => {
      tl.kill();
      if (layer) gsap.set(layer, { clearProps: "clipPath" });
      if (layerImg) gsap.set(layerImg, { scale: 1 });
    };
  }, [index]);

  /* ---------- scroll reveal + live motion ---------- */

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    registerGsapPlugins();

    const m = getMotion();
    const $ = (selector) => gsap.utils.toArray(selector, root);
    const one = (selector) => root.querySelector(selector);

    const counters = $("[data-count]:not([data-m-count])");
    const finals = counters.map((el) => el.textContent);

    const title = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const rings = $("[data-ring]");

      tl.fromTo(
        $("[data-word]"),
        { yPercent: 125, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: m.reveal,
          stagger: m.stagger * 1.2,
        },
        0,
      )
        .fromTo(
          rings,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 1,
            ease: "power2.inOut",
            stagger: 0.2,
          },
          0.3,
        )
        .fromTo(
          one("[data-tagline]"),
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            clearProps: "opacity,visibility,transform",
          },
          0.5,
        );

      const drift = rings.map((ring, i) =>
        gsap.to(ring, {
          x: i === 0 ? 4 : -4,
          duration: 2.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        }),
      );
      tl.add(() => drift.forEach((d) => d.play()));
      return tl;
    };

    const stage = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const card = one("[data-card]");

      tl.fromTo(
        one("[data-stage]"),
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: m.reveal * 1.4,
          ease: "power4.out",
          clearProps: "clipPath",
        },
        0,
      )
        .fromTo(
          one('[data-layer="0"] img'),
          { scale: 1.4 },
          { scale: 1, duration: m.reveal * 2.2, ease: "power3.out" },
          0,
        )
        .fromTo(
          card,
          { autoAlpha: 0, y: 70, scale: 0.95 },
          { autoAlpha: 1, y: 0, scale: 1, duration: m.reveal },
          0.55,
        )
        .add(cardContent(root, m, locale), 0.8);

      const float = gsap.to(card, {
        y: -8,
        duration: 3.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      tl.add(() => float.play());
      return tl;
    };

    const list = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-row]"),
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
          $("[data-num]"),
          { scale: 0 },
          {
            scale: 1,
            duration: m.slide,
            ease: "back.out(2.4)",
            stagger: 0.1,
          },
          0.15,
        )
        .fromTo(
          $('[data-row-active="true"] [data-panel-item]'),
          { autoAlpha: 0, y: 22 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            stagger: 0.08,
            clearProps: "opacity,visibility,transform",
          },
          0.5,
        );

      const rating = one('[data-row-active="true"] [data-panel-count]');
      if (rating) tl.add(countTween(rating, locale, 1.1), 0.6);
      return tl;
    };

    const ambient = (desktop) => {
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

      if (!desktop) return;
      /* The photo is sticky now, so the parallax follows the whole section
         instead of the photo itself. */
      gsap.fromTo(
        one("[data-parallax]"),
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    };

    const pointerFx = () => {
      const layer = one("[data-parallax]");
      const lx = gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" });
      const ly = gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" });

      const onMove = (e) => {
        const r = root.getBoundingClientRect();
        lx(-((e.clientX - r.left) / r.width - 0.5) * 28);
        ly(-((e.clientY - r.top) / r.height - 0.5) * 28);
      };
      const onLeave = () => {
        lx(0);
        ly(0);
      };

      const card = one("[data-card]");
      gsap.set(card, { transformPerspective: 900 });
      const rx = gsap.quickTo(card, "rotationX", {
        duration: 0.6,
        ease: "power3.out",
      });
      const ry = gsap.quickTo(card, "rotationY", {
        duration: 0.6,
        ease: "power3.out",
      });
      const onTilt = (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      };
      const onTiltLeave = () => {
        rx(0);
        ry(0);
      };

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      card.addEventListener("pointermove", onTilt);
      card.addEventListener("pointerleave", onTiltLeave);

      return () => {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
        card.removeEventListener("pointermove", onTilt);
        card.removeEventListener("pointerleave", onTiltLeave);
      };
    };

    const scrollTl = (trigger, start) =>
      gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 70%")
        .add(title(), 0)
        .add(stage(), 0.2)
        .add(list(), 0.55);
      return deferGsap(() => ambient(true));
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-title]"), "top 88%").add(title());
      return deferGsap(() => ambient(false));
    });

    mm.add(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      pointerFx,
    );

    return () => {
      mm.revert();
      counters.forEach((el, i) => {
        el.textContent = finals[i];
      });
    };
  }, [locale]);

  /* ---------- render ---------- */

  return (
    /* overflow-clip (not overflow-hidden) so the photo can stay sticky */
    <section
      ref={rootRef}
      id="top-packages"
      aria-labelledby="top-packages-heading"
      className="relative overflow-clip bg-bg pb-3 pt-0 lg:pb-2"
      style={{ "--stage-top": `${DESKTOP_TOP_OFFSET}px` }}
    >
      <div className="container-wide w-full">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-6 lg:grid-cols-[501fr_579fr] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-y-[clamp(1.5rem,5svh,3.5rem)]">
          {/* Headline */}
          <div data-title>
            <h2
              id="top-packages-heading"
              className={cx(
                "max-w-[18ch] text-[clamp(2.25rem,min(0.8rem_+_2.9vw,0.5rem_+_6svh),4.5rem)] font-light text-ink",
                isBn ? "leading-[1.35]" : "leading-[1.15] tracking-[-0.025em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} />
              </span>
            </h2>
          </div>

          {/* Mark + tagline */}
          <div className="flex items-start justify-between gap-6 lg:pl-[8%]">
            <svg
              aria-hidden="true"
              viewBox="0 0 48 30"
              className="mt-1 hidden h-10 w-16 shrink-0 text-ink/65 sm:block"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle
                data-ring
                cx="15"
                cy="15"
                r="13.5"
                pathLength="1"
                strokeDasharray="1"
              />
              <circle
                data-ring
                cx="33"
                cy="15"
                r="13.5"
                pathLength="1"
                strokeDasharray="1"
              />
            </svg>
            <p
              data-tagline
              className="max-w-[32ch] text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] font-light leading-relaxed text-ink/75 lg:max-w-[26ch]"
            >
              {content.tagline}
            </p>
          </div>

          {/* Phones and tablets */}
          <MobilePackages
            items={items}
            index={index}
            onSelect={activate}
            content={content}
            href={href}
            locale={locale}
            isBn={isBn}
            nf={nf}
            pad={pad}
            ratingFmt={ratingFmt}
          />

          {/* Left stage: photo + data card (desktop). Sticky, so it stays on
              screen while the list on the right is scrolled. */}
          <div
            data-stage
            className="relative isolate hidden aspect-[4/3] overflow-hidden rounded-card bg-ink/10 lg:sticky lg:top-[var(--stage-top)] lg:block lg:self-start"
          >
            <div data-parallax className="absolute -inset-[8%]">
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
                    src={item.coverImage ?? imageFor(item.id)}
                    alt={i === index ? item.name : ""}
                    fill
                    sizes="(min-width: 1024px) 42vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 bg-linear-to-t from-scrim/30 via-transparent to-transparent"
            />

            <div
              data-card
              className="absolute inset-x-[6%] bottom-[4%] z-40 rounded-card bg-surface p-[clamp(1rem,2.2vw,1.75rem)] text-ink shadow-card"
            >
              <div
                key={active.id}
                className="grid gap-[clamp(1rem,3svh,1.75rem)]"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <div>
                    <p
                      data-card-fade
                      className="text-[11px] font-medium uppercase tracking-[0.06em]"
                    >
                      {content.startFrom}
                    </p>
                    <p
                      data-card-fade
                      className="mt-2 text-[clamp(2rem,min(0.8rem_+_2.4vw,0.4rem_+_5svh),3.75rem)] font-light leading-[1.15] tracking-[-0.01em] tabular-nums"
                    >
                      <span
                        data-count={active.price}
                        data-prefix={content.currency}
                      >
                        {content.currency}
                        {nf.format(active.price)}
                      </span>
                    </p>
                  </div>
                  <Chart chart={active.chart} />
                </div>

                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <p
                    data-card-fade
                    className="max-w-[22ch] text-[clamp(0.8125rem,0.5rem_+_0.4vw,1rem)] leading-normal text-ink/75"
                  >
                    {active.blurb}
                  </p>
                  <div className="flex gap-6">
                    {active.stats.map((stat) => (
                      <div key={stat.label} data-card-fade>
                        <p className="text-[11px] font-medium uppercase tracking-[0.06em]">
                          {stat.label}
                        </p>
                        <p className="mt-1 flex items-baseline gap-1.5">
                          <span
                            data-count={stat.value}
                            className="text-[clamp(1.5rem,min(0.6rem_+_1.6vw,0.3rem_+_3.4svh),2.5rem)] font-light leading-[1.15] tabular-nums"
                          >
                            {nf.format(stat.value)}
                          </span>
                          <span className="text-xs text-ink/65">{stat.unit}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Accordion list (desktop) */}
          <ul
            data-list
            onKeyDown={onListKeyDown}
            style={{ "--rows": rows }}
            className="hidden [--gap:clamp(1rem,2.2vw,2.5rem)] [--num:clamp(2.25rem,5svh,3rem)] lg:grid lg:h-full lg:[grid-template-rows:var(--rows)] lg:[transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out)]"
          >
            {items.map((item, i) => {
              const on = i === index;
              return (
                <li
                  key={item.id}
                  data-row
                  data-row-active={on}
                  onPointerEnter={(e) => onRowEnter(i, e)}
                  onPointerLeave={onRowLeave}
                  className="relative flex min-h-0 flex-col overflow-hidden px-[10px]"
                >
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

                  <button
                    type="button"
                    id={`tp-btn-${item.id}`}
                    data-row-btn
                    aria-expanded={on}
                    aria-controls={`tp-panel-${item.id}`}
                    onClick={() => activate(i)}
                    onFocus={() => activate(i)}
                    className={cx(
                      "group flex w-full items-start gap-[var(--gap)] rounded-lg pt-[clamp(1rem,2.8svh,2rem)] text-left",
                      RING_INSET,
                    )}
                  >
                    <span
                      data-num
                      className={cx(
                        "relative mt-1 grid h-[var(--num)] w-[var(--num)] shrink-0 place-items-center rounded-full border text-[clamp(0.75rem,0.6rem_+_0.2vw,0.875rem)] tabular-nums transition-[background-color,color,border-color] duration-500",
                        on
                          ? "border-primary bg-primary text-on-primary"
                          : "border-ink/30 text-ink/50 group-hover:border-ink/60",
                      )}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 48 48"
                        className={cx(
                          "absolute left-1/2 top-1/2 h-[calc(100%+14px)] w-[calc(100%+14px)] -translate-x-1/2 -translate-y-1/2 animate-spin fill-none stroke-primary transition-opacity duration-500 [animation-duration:14s]",
                          on ? "opacity-100" : "opacity-0",
                        )}
                      >
                        <circle
                          cx="24"
                          cy="24"
                          r="22.5"
                          strokeWidth="1.5"
                          strokeDasharray="2 6"
                          strokeLinecap="round"
                        />
                      </svg>
                      {pad.format(i + 1)}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={cx(
                          "block text-[clamp(1.5rem,min(0.7rem_+_1.9vw,0.4rem_+_4.2svh),3.25rem)] font-light transition-colors duration-500",
                          isBn
                            ? "leading-[1.3]"
                            : "leading-[1.18] tracking-[-0.02em]",
                          on
                            ? "text-ink"
                            : "text-ink/35 group-hover:text-ink/60",
                        )}
                      >
                        {item.name}
                      </span>
                      <span
                        className={cx(
                          "grid",
                          SLIDE,
                          on
                            ? "grid-rows-[0fr] opacity-0"
                            : "grid-rows-[1fr] opacity-100",
                        )}
                      >
                        <span className="min-h-0 overflow-hidden">
                          <span className="mt-2 block text-[clamp(0.875rem,0.55rem_+_0.45vw,1.125rem)] text-ink/35">
                            {item.short}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>

                  <div
                    id={`tp-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`tp-btn-${item.id}`}
                    inert={!on}
                    className={cx(
                      "grid pl-[calc(var(--num)+var(--gap))]",
                      SLIDE,
                      on
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="pb-[clamp(1rem,2.8svh,2rem)] pt-4">
                        <p
                          data-panel-item
                          className="max-w-[46ch] text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] leading-relaxed text-ink/75"
                        >
                          {item.description}
                        </p>

                        <div
                          data-panel-item
                          className="mt-[clamp(1.25rem,3.5svh,2.25rem)] flex flex-wrap items-center justify-between gap-x-6 gap-y-4"
                        >
                          <BookNowButton text={content.bookNow} href={href} />

                          <p className="flex items-center gap-2 text-[clamp(1rem,0.7rem_+_0.5vw,1.375rem)] text-ink">
                            <Star className="h-6 w-6 fill-accent" />
                            <span>
                              <span
                                data-panel-count
                                data-count={item.rating}
                                data-decimals="1"
                                className="tabular-nums"
                              >
                                {ratingFmt.format(item.rating)}
                              </span>{" "}
                              {content.reviews}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

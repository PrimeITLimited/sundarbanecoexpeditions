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
import Link from "next/link";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Swap these paths for your real photos (portrait 4:5 works best). */
const imageFor = (id) => `/images/home/packages/${id}.jpg`;

const HOVER_DELAY = 70;
const SLIDE =
  "[transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out),opacity_var(--motion-enter)_var(--ease-smooth-out)]";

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
        className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle,rgb(0_0_0/0.2)_1px,transparent_1.2px)] [background-size:9px_9px] [mask-image:radial-gradient(closest-side,#000_30%,transparent)]"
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
            <stop offset="0%" style={{ stopColor: "var(--color-sky)" }} />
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

  /* ---------- change of package: wipe the photo, refill the card ---------- */

  useIsoLayoutEffect(() => {
    const from = prevIndexRef.current;
    if (from === index) return;
    prevIndexRef.current = index;

    const root = rootRef.current;
    if (!root || reduced()) return;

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

    const counters = $("[data-count]");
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
      gsap.fromTo(
        one("[data-parallax]"),
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: one("[data-stage]"),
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

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 70%")
        .add(title(), 0)
        .add(stage(), 0.2)
        .add(list(), 0.55);
      ambient(true);
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one("[data-title]"), "top 88%").add(title());
      scrollTl(one("[data-list]"), "top 85%").add(list());
      ambient(false);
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
    <section
      ref={rootRef}
      id="top-packages"
      aria-labelledby="top-packages-heading"
      className="relative flex min-h-svh items-center overflow-hidden bg-surface py-16 md:py-20 lg:h-svh lg:min-h-[44rem] lg:py-[clamp(1.25rem,4.5svh,3.5rem)]"
    >
      <div className="container-wide lg:h-full">
        <div className="grid gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-8 lg:h-full lg:grid-cols-[501fr_579fr] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-y-[clamp(1.25rem,4svh,3rem)]">
          {/* Headline */}
          <div data-title>
            <h2
              id="top-packages-heading"
              className={cx(
                "max-w-[18ch] text-[clamp(2.25rem,min(0.8rem_+_2.9vw,0.5rem_+_6svh),4.5rem)] font-light text-ink",
                isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.035em]",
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
              className="mt-1 hidden h-10 w-16 shrink-0 text-muted sm:block"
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
              className="max-w-[24ch] text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] font-light leading-snug text-body"
            >
              {content.tagline}
            </p>
          </div>

          {/* Left stage: photo + data card (desktop) */}
          <div
            data-stage
            className="relative isolate hidden overflow-hidden rounded-card bg-line lg:block lg:min-h-0"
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
                    src={imageFor(item.id)}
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
                className="grid gap-[clamp(0.75rem,2.4svh,1.5rem)]"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <div>
                    <p
                      data-card-fade
                      className="text-[11px] font-medium uppercase tracking-tight"
                    >
                      {content.startFrom}
                    </p>
                    <p
                      data-card-fade
                      className="mt-2 text-[clamp(2rem,min(0.8rem_+_2.4vw,0.4rem_+_5svh),3.75rem)] font-light leading-none tracking-tight tabular-nums"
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
                    className="max-w-[22ch] text-[clamp(0.8125rem,0.5rem_+_0.4vw,1rem)] leading-snug text-body"
                  >
                    {active.blurb}
                  </p>
                  <div className="flex gap-6">
                    {active.stats.map((stat) => (
                      <div key={stat.label} data-card-fade>
                        <p className="text-[11px] font-medium uppercase tracking-tight">
                          {stat.label}
                        </p>
                        <p className="mt-1 flex items-baseline gap-1.5">
                          <span
                            data-count={stat.value}
                            className="text-[clamp(1.5rem,min(0.6rem_+_1.6vw,0.3rem_+_3.4svh),2.5rem)] font-light leading-none tabular-nums"
                          >
                            {nf.format(stat.value)}
                          </span>
                          <span className="text-xs text-muted">{stat.unit}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Accordion list */}
          <ul
            data-list
            onKeyDown={onListKeyDown}
            style={{ "--rows": rows }}
            className="grid [--gap:clamp(1rem,2.2vw,2.5rem)] [--num:clamp(2.25rem,5svh,3rem)] lg:h-full lg:[grid-template-rows:var(--rows)] lg:[transition:grid-template-rows_var(--motion-slide)_var(--ease-smooth-out)]"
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

                  <button
                    type="button"
                    id={`tp-btn-${item.id}`}
                    data-row-btn
                    aria-expanded={on}
                    aria-controls={`tp-panel-${item.id}`}
                    onClick={() => activate(i)}
                    onFocus={() => activate(i)}
                    className={cx(
                      "group flex w-full items-start gap-[var(--gap)] rounded-lg pt-[clamp(0.75rem,2.2svh,1.75rem)] text-left",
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
                            : "leading-[1.08] tracking-[-0.03em]",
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
                          <span className="mt-1.5 block text-[clamp(0.875rem,0.55rem_+_0.45vw,1.125rem)] text-ink/35">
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
                      <div className="pb-[clamp(0.75rem,2.2svh,1.75rem)] pt-3">
                        {/* Phones and tablets: the photo lives inside the open row */}
                        <div
                          data-panel-item
                          className="relative -ml-[calc(var(--num)+var(--gap))] mb-5 aspect-[16/10] overflow-hidden rounded-card bg-line lg:hidden"
                        >
                          <Image
                            src={imageFor(item.id)}
                            alt={item.name}
                            fill
                            sizes="(min-width: 768px) 90vw, 100vw"
                            className="object-cover"
                          />
                          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-linear-to-t from-scrim/65 to-transparent p-4 text-on-dark">
                            <p>
                              <span className="block text-[11px] font-medium uppercase">
                                {content.startFrom}
                              </span>
                              <span className="text-2xl font-light tabular-nums">
                                {content.currency}
                                {nf.format(item.price)}
                              </span>
                            </p>
                            <p className="text-right text-sm leading-snug">
                              {item.stats.map((s) => (
                                <span key={s.label} className="block">
                                  {nf.format(s.value)} {s.unit}
                                </span>
                              ))}
                            </p>
                          </div>
                        </div>

                        <p
                          data-panel-item
                          className="max-w-[46ch] text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.25rem)] leading-snug text-body"
                        >
                          {item.description}
                        </p>

                        <div
                          data-panel-item
                          className="mt-[clamp(1rem,3svh,1.75rem)] flex flex-wrap items-center justify-between gap-x-6 gap-y-4"
                        >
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
                            <span
                              className="intro-book-button__chip"
                              aria-hidden="true"
                            >
                              <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--out" />
                              <ArrowIcon className="intro-book-button__arrow intro-book-button__arrow--in" />
                            </span>
                          </Link>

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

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
import BookNowButton from "@/components/ui/BookNowButton";
import { Flip } from "gsap/Flip";
import { deferGsap, gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const MAX_SECTION_HEIGHT = 1000;

/* Swap these paths for your real photos (portrait 2:3 works best). */
const imageFor = (id) => `/images/home/packages/${id}.jpg`;

/* Where each card sits. "park" = hidden behind the open card. */
const FEATURED_AREA = "[grid-area:1/1/2/5] lg:[grid-area:1/3/4/4]";
const SMALL = "aspect-square md:aspect-[4/3] lg:aspect-auto";
const SLOT_CLASS = {
  c: cx("z-10 aspect-[4/5] md:aspect-[16/10] lg:aspect-auto", FEATURED_AREA),
  park: cx(
    "pointer-events-none z-0 aspect-[4/5] opacity-0 md:aspect-[16/10] lg:aspect-auto",
    FEATURED_AREA,
  ),
  l2: cx(SMALL, "[grid-area:3/1/4/2] lg:[grid-area:1/1/2/2]"),
  l1: cx(SMALL, "[grid-area:3/2/4/3] lg:[grid-area:1/2/2/3]"),
  r1: cx(SMALL, "[grid-area:3/3/4/4] lg:[grid-area:3/4/4/5]"),
  r2: cx(SMALL, "[grid-area:3/4/4/5] lg:[grid-area:3/5/4/6]"),
};

const NAV_BTN = cx(
  "group grid h-[clamp(3.25rem,7.5svh,4.75rem)] w-[clamp(3.5rem,8svh,5rem)] place-items-center rounded-banner border border-ink/25 bg-surface text-ink transition-ui",
  "hover:border-primary hover:bg-primary hover:text-on-primary active:scale-95",
  "disabled:pointer-events-none disabled:opacity-40",
  focusRing,
);

let flipReady = false;
function ensureFlip() {
  if (flipReady || typeof window === "undefined") return;
  registerGsapPlugins();
  gsap.registerPlugin(Flip);
  flipReady = true;
}

function countTween(el, locale, duration = 1.2) {
  const decimals = Number(el.dataset.decimals || 0);
  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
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

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-none stroke-current"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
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

/*
 * Name, description and rating of one package.
 * `live` is the visible copy. The other copies are invisible and only reserve
 * space, so the panel is always as tall as the longest package.
 */
function PackageInfo({ item, ratingText, ratingLabel, isBn, live = false }) {
  const anim = live ? { "data-info-item": true } : {};

  return (
    <div
      aria-hidden={live ? undefined : true}
      className={cx(
        "flex min-w-0 flex-col justify-between gap-8 [grid-area:1/1]",
        !live && "pointer-events-none invisible",
      )}
    >
      <div>
        <p className="overflow-hidden pb-[0.1em]">
          <span
            {...anim}
            className={cx(
              "block text-[clamp(1.875rem,min(0.8rem_+_2.4vw,0.5rem_+_5.2svh),3.75rem)] font-light text-ink",
              isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.03em]",
            )}
          >
            {item.name}
          </span>
        </p>
        <p
          {...anim}
          className="mt-4 max-w-[34ch] text-[clamp(1rem,0.6rem_+_0.6vw,1.375rem)] font-light leading-relaxed text-body"
        >
          {item.description}
        </p>
      </div>

      <div {...anim}>
        <p className="flex items-center gap-3 text-ink">
          <svg
            data-star={live ? true : undefined}
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-7 w-7 fill-accent"
          >
            <path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" />
          </svg>
          <span
            data-count={live ? item.rating : undefined}
            data-decimals={live ? "1" : undefined}
            className="text-2xl tabular-nums"
          >
            {ratingText}
          </span>
        </p>
        <p className="mt-1 text-sm text-muted">{ratingLabel}</p>
      </div>
    </div>
  );
}

export default function PackagesSection({ content, lang }) {
  const rootRef = useRef(null);
  const flipRef = useRef(null);
  const swipeRef = useRef(null);
  const indicatorFirst = useRef(true);
  const lastActiveRef = useRef(content.items[0]?.id ?? null);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const ratingFmt = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(content.items[0]?.id);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale);
    return content.items.filter(
      (it) =>
        (category === "all" || it.category === category) &&
        (!q ||
          `${it.name} ${it.description}`.toLocaleLowerCase(locale).includes(q)),
    );
  }, [content.items, category, query, locale]);

  const n = filtered.length;
  const activeIndex = Math.max(
    0,
    filtered.findIndex((it) => it.id === activeId),
  );
  const active = filtered[activeIndex];

  /* id -> slot name. Anything not in the map is parked behind the open card. */
  const slots = useMemo(() => {
    const map = {};
    if (!n) return map;
    const left = n >= 5 ? 2 : Math.floor((n - 1) / 2);
    const right = n >= 5 ? 2 : Math.ceil((n - 1) / 2);
    map[filtered[activeIndex].id] = "c";
    for (let k = 1; k <= left; k++) {
      map[filtered[(activeIndex - k + n) % n].id] = k === 1 ? "l1" : "l2";
    }
    for (let k = 1; k <= right; k++) {
      map[filtered[(activeIndex + k) % n].id] = k === 1 ? "r1" : "r2";
    }
    return map;
  }, [filtered, activeIndex, n]);

  /* Slots that need an invisible cell to hold the grid open while cards fly. */
  const cells = ["c", ...Object.values(slots).filter((s) => s !== "c")];

  /* ---------- navigation (records the Flip state, then changes React state) ---------- */

  const capture = () => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    ensureFlip();
    const cards = gsap.utils.toArray("[data-card-item]", root);
    Flip.killFlipsOf(cards, true);
    flipRef.current = Flip.getState(cards, { props: "opacity" });
  };

  const goTo = (id) => {
    if (!id || id === active?.id) return;
    capture();
    setActiveId(id);
  };
  const step = (dir) => {
    if (n < 2) return;
    goTo(filtered[(activeIndex + dir + n) % n].id);
  };
  const pickCategory = (id) => {
    if (id === category) return;
    capture();
    setCategory(id);
  };
  const onQuery = (e) => {
    capture();
    setQuery(e.target.value);
  };
  const resetFilters = () => {
    capture();
    setCategory("all");
    setQuery("");
  };

  const onKeyDown = (e) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const onPointerDown = (e) => {
    swipeRef.current = e.pointerType === "mouse" ? null : e.clientX;
  };
  const onPointerUp = (e) => {
    if (swipeRef.current == null) return;
    const dx = e.clientX - swipeRef.current;
    swipeRef.current = null;
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  };

  /* ---------- the card transition (Flip) ---------- */

  useIsoLayoutEffect(() => {
    const state = flipRef.current;
    const root = rootRef.current;
    if (!state || !root) return;
    flipRef.current = null;

    const m = getMotion();
    const q = (s) => gsap.utils.toArray(s, root);

    Flip.from(state, {
      duration: m.reveal * 1.1,
      ease: "power3.inOut",
      scale: false,
      /* Take flying cards out of the layout, so their size can't stretch the grid. */
      absolute: true,
    });

    const id = active?.id ?? null;
    if (lastActiveRef.current === id) return;
    lastActiveRef.current = id;

    // Details, counter, badge + button and the photo settle in after the cards move.
    gsap.fromTo(
      q("[data-info-item]"),
      { autoAlpha: 0, y: 26 },
      {
        autoAlpha: 1,
        y: 0,
        duration: m.slide,
        ease: EASE.out,
        stagger: 0.07,
        delay: m.enter * 0.9,
        clearProps: "opacity,visibility,transform",
      },
    );
    const num = root.querySelector("[data-counter-num]");
    if (num) {
      gsap.fromTo(
        num,
        { yPercent: 100 },
        { yPercent: 0, duration: m.slide, ease: EASE.out },
      );
    }
    gsap.fromTo(
      q('[data-slot="c"] [data-extra]'),
      { autoAlpha: 0, y: 28 },
      {
        autoAlpha: 1,
        y: 0,
        duration: m.slide,
        ease: EASE.out,
        stagger: 0.08,
        delay: m.reveal * 0.7,
        clearProps: "opacity,visibility,transform",
      },
    );
    gsap.fromTo(
      q('[data-slot="c"] [data-card-img]'),
      { scale: 1.18 },
      { scale: 1, duration: m.reveal * 1.8, ease: "power3.out" },
    );
    const rating = root.querySelector("[data-info] [data-count]");
    if (rating) countTween(rating, locale, 1.1).delay(m.enter);
  }, [activeId, category, query]);

  /* ---------- sliding blue pill behind the active filter ---------- */

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const track = root?.querySelector("[data-pills-track]");
    const indicator = root?.querySelector("[data-pill-indicator]");
    if (!track || !indicator) return;

    const place = (animate) => {
      const current = track.querySelector("[aria-pressed=true]");
      if (!current) return;
      gsap.to(indicator, {
        x: current.offsetLeft,
        width: current.offsetWidth,
        duration: animate && !reduced() ? 0.55 : 0,
        ease: EASE.out,
        overwrite: true,
      });
    };

    place(!indicatorFirst.current);
    indicatorFirst.current = false;
    track.dataset.ready = "true";

    const ro = new ResizeObserver(() => place(false));
    ro.observe(track);
    document.fonts?.ready.then(() => place(false));
    return () => ro.disconnect();
  }, [category, locale]);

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

    const filters = () => {
      const tl = gsap.timeline();
      tl.fromTo(
        $("[data-filter-item]"),
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          ease: EASE.out,
          stagger: 0.06,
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
      );
      return tl;
    };

    const stage = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const cards = $('[data-card-item]:not([data-slot="park"])');
      const from = Math.max(
        0,
        cards.findIndex((c) => c.dataset.slot === "c"),
      );
      tl.fromTo(
        cards,
        { autoAlpha: 0, y: 90, scale: 0.92 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal * 1.1,
          ease: "power4.out",
          stagger: { each: 0.09, from },
          clearProps: "opacity,visibility,transform",
        },
        0,
      )
        .fromTo(
          $('[data-card-item]:not([data-slot="park"]) [data-card-img]'),
          { scale: 1.3 },
          {
            scale: 1,
            duration: m.reveal * 2,
            ease: "power3.out",
            stagger: { each: 0.09, from },
          },
          0,
        )
        .fromTo(
          $('[data-slot="c"] [data-extra]'),
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.slide,
            stagger: 0.1,
            clearProps: "opacity,visibility,transform",
          },
          0.75,
        );
      return tl;
    };

    const info = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-info-item]"),
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          stagger: 0.09,
          clearProps: "opacity,visibility,transform",
        },
        0,
      ).fromTo(
        $("[data-star]"),
        { scale: 0, rotate: -120, transformOrigin: "50% 50%" },
        {
          scale: 1,
          rotate: 0,
          duration: m.slide,
          ease: "back.out(2.2)",
          clearProps: "transform",
        },
        0.25,
      );
      const rating = one("[data-info] [data-count]");
      if (rating) tl.add(countTween(rating, locale, 1.2), 0.2);
      return tl;
    };

    const controls = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        $("[data-counter]"),
        { autoAlpha: 0, x: -24 },
        {
          autoAlpha: 1,
          x: 0,
          duration: m.slide,
          clearProps: "opacity,visibility,transform",
        },
        0,
      ).fromTo(
        $("[data-nav-btn]"),
        { autoAlpha: 0, y: 20, scale: 0.85 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.slide,
          ease: "back.out(1.6)",
          stagger: 0.1,
          clearProps: "opacity,visibility,transform",
        },
        0.1,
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
    };

    const pointerFx = () => {
      const shifts = $("[data-card-shift]").map((el) => ({
        el,
        x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
      }));

      const onMove = (e) => {
        const r = root.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        shifts.forEach((s) => {
          const depth =
            s.el.closest("[data-card-item]")?.dataset.slot === "c" ? 16 : 9;
          s.x(-nx * depth * 2);
          s.y(-ny * depth * 2);
        });
      };
      const onLeave = () =>
        shifts.forEach((s) => {
          s.x(0);
          s.y(0);
        });

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      return () => {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
      };
    };

    const scrollTl = (trigger, start) =>
      gsap.timeline({ scrollTrigger: { trigger, start, once: true } });

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      scrollTl(root, "top 70%")
        .add(filters(), 0)
        .add(title(), 0.1)
        .add(stage(), 0.35)
        .add(info(), 1.0)
        .add(controls(), 1.15);
      return deferGsap(ambient);
    });

    mm.add("(max-width: 1023.98px)", () => {
      scrollTl(one("[data-filter]"), "top 90%").add(filters());
      scrollTl(one("[data-title]"), "top 85%").add(title());
      scrollTl(one("[data-stage]"), "top 85%").add(stage());
      scrollTl(one("[data-info]"), "top 90%").add(info());
      scrollTl(one("[data-controls]"), "top 95%").add(controls());
      return deferGsap(ambient);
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
      id="packages"
      aria-labelledby="packages-heading"
      onKeyDown={onKeyDown}
      className="relative flex min-h-[min(100svh,var(--max-section-height))] items-center overflow-hidden bg-surface pt-0 pb-3 lg:pb-2"
      style={{ "--max-section-height": `${MAX_SECTION_HEIGHT}px` }}
    >
      <div className="container-wide flex w-full flex-col lg:h-full">
        {/* Filter row */}
        <div
          data-filter
          className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:flex-nowrap lg:gap-x-[clamp(1.5rem,3.2vw,3.5rem)]"
        >
          <span
            data-filter-item
            className="text-[15px] font-semibold text-ink"
          >
            {content.filterLabel}
          </span>

          <div className="scroll-thin order-last w-full overflow-x-auto pb-1 sm:order-none sm:w-auto sm:min-w-0 sm:flex-1">
            <div
              data-pills-track
              className="relative inline-flex gap-2 [&:not([data-ready])_[aria-pressed=true]]:bg-primary"
            >
              <span
                data-pill-indicator
                aria-hidden="true"
                className="absolute left-0 top-0 h-full w-0 rounded-banner bg-primary"
              />
              {content.filters.map((f) => {
                const on = category === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    data-filter-item
                    aria-pressed={on}
                    onClick={() => pickCategory(f.id)}
                    className={cx(
                      "relative z-10 whitespace-nowrap rounded-banner px-4 py-2.5 text-[clamp(0.875rem,0.6rem_+_0.4vw,1.0625rem)] transition-colors duration-300 focus-visible:ring-offset-2",
                      on
                        ? "text-on-primary"
                        : "bg-ink/5 text-ink hover:bg-ink/10",
                      focusRing,
                    )}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label
            data-filter-item
            className="ml-auto flex w-full items-center gap-3 rounded-banner bg-ink/5 p-1.5 focus-within:ring-2 focus-within:ring-primary sm:w-72 lg:w-[clamp(15rem,22vw,26rem)]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface text-ink">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={onQuery}
              placeholder={content.searchPlaceholder}
              aria-label={content.searchLabel}
              className="min-w-0 flex-1 bg-transparent pr-3 text-[15px] text-ink placeholder:text-muted focus:outline-none"
            />
          </label>
        </div>

        {/* Headline */}
        <div
          data-title
          className="mt-8 lg:mt-[clamp(0.75rem,3svh,2rem)]"
        >
          <h2
            id="packages-heading"
            className={cx(
              "max-w-[26ch] text-[clamp(2.25rem,min(1rem_+_3.3vw,0.5rem_+_6.5svh),5rem)] font-light text-ink",
              isBn ? "leading-[1.35]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>
        </div>

        {/* Stage */}
        <div
          data-stage
          role="group"
          aria-roledescription="carousel"
          aria-label={content.title}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          className="relative mt-10 grid touch-pan-y grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-4 lg:mt-[clamp(1rem,4svh,2.5rem)] lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,270fr)_minmax(0,270fr)_minmax(0,526fr)_minmax(0,270fr)_minmax(0,270fr)] lg:grid-rows-[minmax(0,352fr)_minmax(0,68fr)_minmax(0,352fr)] lg:gap-x-[clamp(1rem,3.3vw,4rem)] lg:gap-y-0"
        >
          {/* Invisible cells: they keep every row the same size during a transition */}
          {cells.map((slot) => (
            <div
              key={`cell-${slot}`}
              aria-hidden="true"
              className={cx("pointer-events-none invisible", SLOT_CLASS[slot])}
            />
          ))}

          {/* Cards: one flat, keyed list so every card keeps its identity while it moves */}
          {content.items.map((item) => {
            const slot = slots[item.id] ?? "park";
            const featured = slot === "c";
            const parked = slot === "park";
            return (
              <div
                key={item.id}
                data-card-item
                data-slot={slot}
                aria-hidden={parked || undefined}
                className={cx(
                  "group/card relative isolate overflow-hidden rounded-card bg-ink/5",
                  SLOT_CLASS[slot],
                )}
              >
                <div data-card-shift className="absolute -inset-[6%]">
                  <div data-card-img className="absolute inset-0">
                    <Image
                      src={imageFor(item.id)}
                      alt={item.name}
                      fill
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                    />
                  </div>
                </div>

                {!featured && !parked && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-linear-to-t from-scrim/60 to-transparent p-4 pt-10 text-sm font-medium text-on-dark opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 sm:block"
                    >
                      {item.name}
                    </div>
                    <button
                      type="button"
                      onClick={() => goTo(item.id)}
                      aria-label={`${content.show} ${item.name}`}
                      className={cx(
                        "absolute inset-0 z-10 cursor-pointer rounded-card focus-visible:ring-inset",
                        focusRing,
                      )}
                    />
                  </>
                )}

                {featured && item.discount > 0 && (
                  <span
                    data-extra
                    className="absolute left-[5%] top-[3.5%] z-20 rounded-banner bg-danger/10 px-3.5 py-2 text-sm font-medium text-danger backdrop-blur-sm"
                  >
                    {content.badge.replace("{percent}", nf.format(item.discount))}
                  </span>
                )}

                {featured && (
                  <BookNowButton
                    data-extra
                    text={`${content.cta} (${content.currency}${nf.format(item.price)})`}
                    href={href}
                    className={cx(
                      "inset-x-[4%] bottom-[3%] z-20 justify-between",
                      focusRing,
                    )}
                    style={{ position: "absolute", display: "flex" }}
                  />
                )}
              </div>
            );
          })}

          {/* Details of the open package */}
          <div
            data-info
            className="grid min-h-0 [grid-area:2/1/3/5] lg:[grid-area:1/4/3/6]"
          >
            {content.items.map((item) => (
              <PackageInfo
                key={item.id}
                item={item}
                ratingText={ratingFmt.format(item.rating)}
                ratingLabel={content.ratingLabel}
                isBn={isBn}
              />
            ))}
            {active && (
              <PackageInfo
                live
                item={active}
                ratingText={ratingFmt.format(active.rating)}
                ratingLabel={content.ratingLabel}
                isBn={isBn}
              />
            )}
          </div>

          {/* Counter + buttons */}
          <div
            data-controls
            className="flex items-end justify-between gap-6 [grid-area:4/1/5/5] lg:flex-col lg:items-start lg:justify-end lg:gap-[clamp(1rem,3svh,2rem)] lg:self-end lg:[grid-area:3/1/4/3]"
          >
            <p
              data-counter
              aria-live="polite"
              className="flex items-baseline text-[clamp(1.5rem,3.2svh,2.25rem)] font-light leading-none tabular-nums text-ink"
            >
              {n > 0 && (
                <>
                  <span className="inline-block overflow-hidden">
                    <span data-counter-num className="inline-block">
                      {nf.format(activeIndex + 1)}
                    </span>
                  </span>
                  <span className="ml-2 text-muted">{`/ ${nf.format(n)}`}</span>
                </>
              )}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                data-nav-btn
                onClick={() => step(-1)}
                disabled={n < 2}
                aria-label={content.prev}
                className={NAV_BTN}
              >
                <ArrowIcon className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
              </button>
              <button
                type="button"
                data-nav-btn
                onClick={() => step(1)}
                disabled={n < 2}
                aria-label={content.next}
                className={NAV_BTN}
              >
                <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* Nothing matches the search */}
          {n === 0 && (
            <div className="z-20 grid place-items-center gap-4 text-center [grid-area:1/1/4/5] lg:[grid-area:1/1/4/6]">
              <p className="text-xl font-light text-body">
                {content.empty.text}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className={cx(
                  "rounded-banner bg-primary px-5 py-3 text-[15px] font-semibold text-on-primary transition-ui hover:bg-primary-dark",
                  focusRing,
                )}
              >
                {content.empty.reset}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

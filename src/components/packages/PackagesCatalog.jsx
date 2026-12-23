"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiClock, FiUsers } from "react-icons/fi";
import { Flip } from "gsap/Flip";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Star,
  Words,
  countTween,
  dimFill,
  fadeUp,
  tiltCards,
  useIsoLayoutEffect,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { Cta, detailsHref, imageFor } from "@/components/packages/shared";

const SORTERS = {
  recommended: (a, b) => a.order - b.order,
  price: (a, b) => a.it.price - b.it.price || a.order - b.order,
  days: (a, b) => a.it.days - b.it.days || a.order - b.order,
  rating: (a, b) => b.it.rating - a.it.rating || a.order - b.order,
};

let flipReady = false;
function ensureFlip() {
  if (flipReady || typeof window === "undefined") return;
  registerGsapPlugins();
  gsap.registerPlugin(Flip);
  flipReady = true;
}

/* Buttons with a sliding indicator behind the active one. */
function Segmented({ options, value, onChange, label, variant = "pills" }) {
  const trackRef = useRef(null);
  const first = useRef(true);
  const seg = variant === "segment";

  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const indicator = track?.querySelector("[data-ind]");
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

    place(!first.current);
    first.current = false;
    track.dataset.ready = "true";

    const ro = new ResizeObserver(() => place(false));
    ro.observe(track);
    document.fonts?.ready.then(() => place(false));
    return () => ro.disconnect();
  }, [value]);

  return (
    <div className={cx("-mx-1 w-fit max-w-full px-1", seg ? "py-0" : "pb-1")}>
      <div
        ref={trackRef}
        role="group"
        aria-label={label}
        className={cx(
          "relative inline-flex",
          seg
            ? "rounded-banner bg-ink/5 p-1 [&:not([data-ready])_[aria-pressed=true]]:bg-surface"
            : "gap-2 [&:not([data-ready])_[aria-pressed=true]]:bg-primary",
        )}
      >
        <span
          data-ind
          aria-hidden="true"
          className={cx(
            "absolute left-0 w-0 rounded-banner",
            seg ? "top-1 h-[calc(100%-0.5rem)] bg-surface shadow-soft" : "top-0 h-full bg-primary",
          )}
        />
        {options.map((o) => {
          const on = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.id)}
              className={cx(
                "relative z-10 whitespace-nowrap rounded-banner px-4 py-2.5 text-[clamp(0.875rem,0.6rem_+_0.4vw,1.0625rem)] transition-colors duration-300",
                seg
                  ? on
                    ? "text-ink"
                    : "text-ink/60 hover:text-ink"
                  : on
                    ? "text-on-primary"
                    : "bg-ink/5 text-ink hover:bg-ink/10",
                focusRing,
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function PackagesCatalog({ content, items, common, lang }) {
  const rootRef = useRef(null);
  const flipRef = useRef(null);
  const introRef = useRef(() => {});
  const numRef = useRef(null);
  const prevN = useRef(null);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";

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
  const [sort, setSort] = useState("recommended");

  const filterOptions = useMemo(
    () => [
      { id: "all", label: content.all },
      ...Array.from(new Set(items.map((i) => i.category))).map((id) => ({
        id,
        label: content.categories[id] ?? id,
      })),
    ],
    [items, content],
  );

  /* Visible cards first (sorted), hidden ones after, so Flip can animate both. */
  const ordered = useMemo(() => {
    const all = items.map((it, order) => ({ it, order }));
    const match = ({ it }) => category === "all" || it.category === category;
    const visible = all.filter(match).sort(SORTERS[sort] || SORTERS.recommended);
    const hidden = all.filter((x) => !match(x));
    return {
      list: [...visible, ...hidden].map((x) => x.it),
      ids: new Set(visible.map((x) => x.it.id)),
      count: visible.length,
    };
  }, [items, category, sort]);

  const n = ordered.count;
  const [showPre, showPost] = content.showing
    .replace("{total}", nf.format(items.length))
    .split("{count}");

  /* ---------- filtering and sorting (cards glide to new places) ---------- */

  const capture = () => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    ensureFlip();
    introRef.current(); // finish any card that has not revealed yet
    const grid = root.querySelector("[data-pkg-grid]");
    const cards = gsap.utils.toArray("[data-pkg]", root);
    const height = grid?.offsetHeight;
    if (grid && height) grid.style.height = `${height}px`;
    Flip.killFlipsOf(cards, true);
    flipRef.current = {
      state: Flip.getState(cards, { props: "opacity" }),
      height,
    };
  };

  const pickCategory = (id) => {
    if (id === category) return;
    capture();
    setCategory(id);
  };
  const pickSort = (id) => {
    if (id === sort) return;
    capture();
    setSort(id);
  };

  useIsoLayoutEffect(() => {
    const flip = flipRef.current;
    if (!flip) return;
    flipRef.current = null;
    const m = getMotion();
    const grid = rootRef.current?.querySelector("[data-pkg-grid]");
    let finalHeight = flip.height;

    if (grid) {
      grid.style.height = "";
      finalHeight = grid.offsetHeight;
    }

    Flip.from(flip.state, {
      duration: m.reveal * 1.1,
      ease: "power3.inOut",
      scale: false,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { autoAlpha: 0, scale: 0.92 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: m.slide,
            delay: m.enter * 0.6,
            ease: EASE.out,
            clearProps: "opacity,visibility,transform",
          },
        ),
      onLeave: (els) =>
        gsap.to(els, {
          autoAlpha: 0,
          scale: 0.92,
          duration: m.exit * 1.6,
          ease: EASE.in,
        }),
    });

    if (grid && flip.height) {
      grid.style.height = `${flip.height}px`;
      gsap.to(grid, {
        height: finalHeight,
        duration: m.reveal * 1.1,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => {
          grid.style.height = "";
        },
      });
    }
  }, [category, sort]);

  /* The "showing N" number rolls when it changes. */
  useIsoLayoutEffect(() => {
    const el = numRef.current;
    const prev = prevN.current;
    prevN.current = n;
    if (!el || prev == null || prev === n || reduced()) return;
    gsap.fromTo(
      el,
      { yPercent: n > prev ? 100 : -100 },
      { yPercent: 0, duration: 0.4, ease: EASE.out },
    );
  }, [n]);

  /* ---------- scroll reveal + live motion ---------- */

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const idles = new Map(); // tag element -> idle swing tween
    const intros = [];
    const track = (tl) => {
      intros.push(tl);
      return tl;
    };
    introRef.current = () =>
      intros.forEach((t) => {
        t.scrollTrigger?.kill();
        t.progress(1, false);
      });

    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-text]"), m, 0.35);
      fadeUp(tl, $("[data-tool]"), m, 0.5, { stagger: 0.08, y: 20 });
      return tl;
    };

    const cardIn = (el, i) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const tag = el.querySelector("[data-tag]");
      const price = el.querySelector("[data-tag] [data-count]");

      tl.fromTo(
        el,
        { autoAlpha: 0, y: 70 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.reveal,
          ease: "power4.out",
          clearProps: "opacity,visibility,transform",
        },
        0,
      ).fromTo(
        el.querySelector("[data-zoom]"),
        { scale: 1.3 },
        { scale: 1, duration: m.reveal * 2, ease: "power3.out" },
        0,
      );

      fadeUp(tl, el.querySelectorAll("[data-info]"), m, 0.5, {
        stagger: 0.07,
        y: 18,
      });

      tl.fromTo(
        el.querySelectorAll("[data-spark]"),
        { scaleY: 0 },
        { scaleY: 1, duration: m.slide, ease: "power3.out", stagger: 0.05 },
        0.8,
      ).fromTo(
        tag,
        { y: -90, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: m.slide * 1.8, ease: "bounce.out" },
        0.5,
      );
      if (price) tl.add(countTween(price, locale, 1.4), 0.55);

      // The tag keeps swinging gently once it has landed.
      const idle = gsap.fromTo(
        tag,
        { rotation: -4 },
        {
          rotation: 4,
          duration: 2.3 + (i % 3) * 0.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        },
      );
      idle.progress(((i * 37) % 100) / 100);
      idles.set(tag, idle);
      tl.add(() => idle.play());
      return tl;
    };

    mm.add(ALWAYS, () => {
      const wide = window.matchMedia("(min-width: 1280px)").matches;

      track(scrollTl(one("[data-head]"), "top 85%").add(head()));
      $("[data-pkg]").forEach((el, i) =>
        track(
          scrollTl(el, "top 90%").add(cardIn(el, i), wide ? (i % 2) * 0.12 : 0),
        ),
      );

      dimFill(root, one("[data-title]"));
    });

    mm.add(POINTER, () => {
      const cards = $("[data-tilt]");
      const offTilt = tiltCards(cards, 4);

      const offs = cards.map((card) => {
        const tag = card.querySelector("[data-tag]");
        let swing;
        const enter = () => {
          const idle = idles.get(tag);
          if (!idle) return;
          swing?.kill();
          idle.pause();
          swing = gsap.fromTo(
            tag,
            { rotation: Number(gsap.getProperty(tag, "rotation")) + 14 },
            {
              rotation: 0,
              duration: 1.8,
              ease: "elastic.out(1, 0.3)",
              onComplete: () => {
                idle.progress(0.5);
                idle.play();
              },
            },
          );
        };
        card.addEventListener("pointerenter", enter);
        return () => {
          swing?.kill();
          card.removeEventListener("pointerenter", enter);
        };
      });

      return () => {
        offTilt();
        offs.forEach((off) => off());
      };
    });
  });

  /* ---------- render ---------- */

  return (
    <section
      ref={rootRef}
      id="packages-catalog"
      aria-labelledby="packages-catalog-heading"
      className="relative overflow-hidden bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        {/* Header */}
        <div
          data-head
          className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-end"
        >
          <div>
            <p className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary">
              {content.kicker}
            </p>
            <h2
              id="packages-catalog-heading"
              data-title
              className={cx(
                "mt-5 max-w-[18ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
                isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} />
              </span>
            </h2>
          </div>
          <p
            data-text
            className={cx(
              "max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>
        </div>

        {/* Toolbar */}
        <div className="mt-[clamp(2rem,6svh,3.5rem)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <div data-tool>
            <Segmented
              options={filterOptions}
              value={category}
              onChange={pickCategory}
              label={content.filterLabel}
            />
          </div>

          <div data-tool className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-ink/60">{content.sortLabel}</span>
              <Segmented
                variant="segment"
                options={content.sorts}
                value={sort}
                onChange={pickSort}
                label={content.sortLabel}
              />
            </div>
            <p aria-live="polite" className="text-sm text-ink/70">
              {showPre}
              <span className="inline-block overflow-hidden align-bottom">
                <span
                  ref={numRef}
                  className="inline-block font-medium tabular-nums text-ink"
                >
                  {nf.format(n)}
                </span>
              </span>
              {showPost}
            </p>
          </div>
        </div>

        {/* The tickets */}
        <ul data-pkg-grid className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
          {ordered.list.map((item) => {
            const visible = ordered.ids.has(item.id);
            const best = item.chart.tipIndex;
            const href = detailsHref(lang, item.id);

            return (
              <li key={item.id} data-pkg className={cx(!visible && "hidden")}>
                <article
                  data-tilt
                  className="group/card relative flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-soft ring-1 ring-ink/5 transition-shadow duration-500 hover:shadow-card md:flex-row"
                >
                  {/* Whole card is clickable (screen readers use the title and button links) */}
                  <Link
                    href={href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="absolute inset-0 z-10"
                  />

                  {/* Photo */}
                  <div className="relative isolate aspect-[16/10] overflow-hidden bg-ink/10 text-on-dark md:aspect-auto md:min-h-[24rem] md:w-[42%] md:shrink-0">
                    <div data-zoom className="absolute inset-0">
                      <Image
                        src={item.coverImage ?? imageFor(item.id)}
                        alt={item.name}
                        fill
                        sizes="(min-width: 1280px) 22vw, (min-width: 768px) 40vw, 100vw"
                        className="object-cover transition-transform duration-[1400ms] ease-out group-hover/card:scale-[1.06]"
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-scrim/60 via-transparent to-scrim/20"
                    />

                    <div className="absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
                      <span className="rounded-pill bg-on-dark/15 px-3 py-1 text-xs backdrop-blur-md">
                        {content.categories[item.category] ?? item.category}
                      </span>
                      {item.discount > 0 && (
                        <span className="rounded-pill bg-primary px-3 py-1 text-xs font-medium text-on-primary">
                          {common.badge.replace(
                            "{percent}",
                            nf.format(item.discount),
                          )}
                        </span>
                      )}
                    </div>

                    <div
                      data-tag
                      className="absolute right-[clamp(1rem,2vw,1.5rem)] top-0 z-20 origin-top"
                    >
                      <div className="relative min-w-[5.25rem] rounded-b-banner rounded-t-lg bg-accent px-3 pb-3 pt-7 text-center text-ink shadow-card">
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-2.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-ink/70 ring-4 ring-ink/10"
                        />
                        <p className="text-[10px] font-semibold uppercase tracking-wide">
                          {common.from}
                        </p>
                        <p className="mt-0.5 text-lg font-semibold leading-none tabular-nums">
                          <span
                            data-count={item.price}
                            data-prefix={common.currency}
                          >
                            {common.currency}
                            {nf.format(item.price)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Perforation: horizontal when stacked, vertical when side by side */}
                  <div aria-hidden="true" className="relative h-0 md:hidden">
                    <span className="absolute inset-x-5 -top-px border-t-2 border-dashed border-ink/15" />
                    <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-bg" />
                    <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-bg" />
                  </div>
                  <div aria-hidden="true" className="relative hidden w-0 md:block">
                    <span className="absolute inset-y-5 -left-px border-l-2 border-dashed border-ink/15" />
                    <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-bg" />
                    <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-bg" />
                  </div>

                  {/* Stub */}
                  <div className="relative flex min-w-0 flex-1 flex-col justify-between gap-6 p-[clamp(1.25rem,2vw,2rem)]">
                    <div>
                      {item.badge && (
                        <p data-info>
                          <span className="inline-flex rounded-pill bg-accent px-3 py-1 text-xs font-semibold text-ink">
                            {item.badge}
                          </span>
                        </p>
                      )}

                      <h3
                        data-info
                        className={cx(
                          "text-[clamp(1.5rem,0.9rem_+_1.4vw,2.25rem)] font-light text-ink",
                          item.badge && "mt-3",
                          isBn ? "leading-[1.35]" : "leading-[1.08] tracking-[-0.03em]",
                        )}
                      >
                        <Link
                          href={href}
                          className={cx(
                            "relative z-20 underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors duration-300 hover:decoration-primary",
                            focusRing,
                          )}
                        >
                          {item.name}
                        </Link>
                      </h3>

                      <p
                        data-info
                        className={cx(
                          "mt-2 max-w-[40ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.0625rem)] text-ink/70",
                          isBn ? "leading-[1.7]" : "leading-relaxed",
                        )}
                      >
                        {item.short}
                      </p>

                      <ul
                        data-info
                        className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-ink"
                      >
                        <li className="flex items-center gap-2">
                          <FiClock aria-hidden="true" className="h-4 w-4 text-primary" />
                          {nf.format(item.days)} {common.daysLabel}
                        </li>
                        <li className="flex items-center gap-2">
                          <FiUsers aria-hidden="true" className="h-4 w-4 text-primary" />
                          {common.upTo.replace("{count}", nf.format(item.group))}
                        </li>
                        <li className="flex items-center gap-2">
                          <span aria-hidden="true" className="flex gap-1">
                            {[1, 2, 3].map((lv) => (
                              <span
                                key={lv}
                                className={cx(
                                  "h-2 w-2 rounded-full",
                                  lv <= item.difficulty.level
                                    ? "bg-primary"
                                    : "bg-ink/15",
                                )}
                              />
                            ))}
                          </span>
                          {item.difficulty.label}
                        </li>
                        <li className="flex items-center gap-2">
                          <Star className="h-4 w-4 fill-accent" />
                          <span className="tabular-nums">
                            {ratingFmt.format(item.rating)}
                          </span>
                        </li>
                      </ul>

                      <ul data-info className="mt-4 flex flex-wrap gap-2">
                        {item.highlights.map((h) => (
                          <li
                            key={h}
                            className="rounded-pill bg-ink/5 px-3 py-1.5 text-xs text-ink"
                          >
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div
                        data-info
                        className="flex items-end justify-between gap-4 border-t border-ink/10 pt-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-ink/55">{item.chart.label}</p>
                          <p className="mt-1.5 inline-block rounded-pill bg-primary/10 px-2.5 py-1 text-xs font-medium text-ink">
                            {item.chart.tip}
                          </p>
                        </div>
                        <div
                          aria-hidden="true"
                          className="flex h-10 shrink-0 items-end gap-1"
                        >
                          {item.chart.values.map((v, i) => (
                            <span
                              key={i}
                              data-spark
                              className={cx(
                                "w-2 rounded-t-sm",
                                i === best ? "bg-primary" : "bg-ink/15",
                              )}
                              style={{
                                height: `${v}%`,
                                transformOrigin: "50% 100%",
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      <div data-info className="relative z-20 mt-5">
                        <Cta
                          href={href}
                          text={content.viewDetails}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

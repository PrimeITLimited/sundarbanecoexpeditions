"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FiMaximize2, FiX } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  ArrowIcon,
  Words,
  dimFill,
  fadeUp,
  scrollParallax,
  useIsoLayoutEffect,
  useSectionMotion,
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";
import { FOCUS_WHITE } from "@/components/packages/shared";
import { galleryOf } from "@/components/packages/details/helpers";

const RATIO = {
  landscape: "aspect-[4/3]",
  portrait: "aspect-[3/4]",
  square: "aspect-square",
  wide: "aspect-[16/10]",
};
const EDGES = ["bottom", "right", "top", "left"];

const LB_BTN =
  "grid h-11 w-11 place-items-center rounded-full bg-on-dark/10 text-on-dark backdrop-blur-md transition-[background-color,transform] duration-300 hover:bg-on-dark/25 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function DetailGallery({ item, content, lang }) {
  const rootRef = useRef(null);
  const dialogRef = useRef(null);
  const dirRef = useRef(0);
  const swipeRef = useRef(null);
  const closingRef = useRef(false);

  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);

  const gallery = galleryOf(item);
  const n = gallery.length;
  const [open, setOpen] = useState(-1);

  const openAt = (i) => {
    dirRef.current = 0;
    setOpen(i);
  };
  const go = (dir) => {
    if (n < 2) return;
    dirRef.current = dir;
    setOpen((i) => (i + dir + n) % n);
  };
  const close = () => {
    const d = dialogRef.current;
    if (!d || closingRef.current) return;
    if (reduced()) {
      setOpen(-1);
      return;
    }
    closingRef.current = true;
    gsap
      .timeline({
        onComplete: () => {
          closingRef.current = false;
          setOpen(-1);
        },
      })
      .to(d.querySelector("[data-lb-stage]"), { autoAlpha: 0, scale: 0.96, duration: 0.25 })
      .to(d.querySelectorAll("[data-lb-bg],[data-lb-ui]"), { autoAlpha: 0, duration: 0.25 }, 0);
  };

  /* Open, close and slide changes */
  useIsoLayoutEffect(() => {
    const d = dialogRef.current;
    if (!d) return;

    if (open >= 0 && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
      if (!reduced()) {
        gsap.fromTo(d.querySelector("[data-lb-bg]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
        gsap.fromTo(
          d.querySelector("[data-lb-stage]"),
          { autoAlpha: 0, scale: 0.94 },
          { autoAlpha: 1, scale: 1, duration: 0.5, ease: EASE.out },
        );
        gsap.fromTo(
          d.querySelectorAll("[data-lb-ui]"),
          { autoAlpha: 0, y: -12 },
          { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05, delay: 0.15 },
        );
      }
    } else if (open >= 0 && d.open && !reduced()) {
      const dir = dirRef.current || 1;
      gsap.fromTo(
        d.querySelector("[data-lb-img]"),
        { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power4.out", clearProps: "clipPath" },
      );
      gsap.fromTo(
        d.querySelectorAll("[data-lb-cap]"),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.45, delay: 0.2 },
      );
    }

    if (open < 0 && d.open) {
      d.close();
      document.documentElement.style.overflow = "";
    }
  }, [open]);

  useEffect(() => () => {
    document.documentElement.style.overflow = "";
  }, []);

  const onKeyDown = (e) => {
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

  /* Wall intro */
  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const head = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-kicker]"), m, 0, { y: 14 });
      wordsRise(tl, $("[data-word]"), m, 0.1);
      fadeUp(tl, $("[data-head-item]"), m, 0.45, { stagger: 0.08, y: 20 });
      return tl;
    };

    const tileIn = (el, i) => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wipe(tl, el, el.querySelector("[data-zoom]"), EDGES[i % 4], m, 0, 0.85);
      fadeUp(tl, el.querySelectorAll("[data-cap]"), m, 0.5, { y: 12 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(one("[data-head]"), "top 85%").add(head());
      $("[data-tile]").forEach((el, i) =>
        scrollTl(el, "top 92%").add(tileIn(el, i)),
      );
      dimFill(root, one("[data-title]"));
      scrollParallax(root, 3);
    });
  });

  const current = open >= 0 ? gallery[open] : null;

  return (
    <section
      ref={rootRef}
      id="pd-gallery"
      aria-labelledby="pd-gallery-heading"
      className="relative scroll-mt-32 overflow-hidden bg-surface py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide">
        <div
          data-head
          className="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-end"
        >
          <div>
            <p
              data-kicker
              className="inline-flex rounded-pill bg-primary px-4 py-1.5 text-sm font-medium text-on-primary"
            >
              {content.kicker}
            </p>
            <h2
              id="pd-gallery-heading"
              data-title
              className={cx(
                "mt-5 max-w-[16ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
                isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
              )}
            >
              <span className="sr-only">{content.title}</span>
              <span aria-hidden="true">
                <Words text={content.title} />
              </span>
            </h2>
          </div>
          <div>
            <p
              data-head-item
              className={cx(
                "max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
                isBn ? "leading-[1.7]" : "leading-relaxed",
              )}
            >
              {content.text}
            </p>
            <button
              data-head-item
              type="button"
              onClick={() => openAt(0)}
              className={cx(
                "mt-5 inline-flex items-center gap-2 rounded-pill border border-ink/15 px-5 py-3 text-[15px] font-medium text-ink transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-on-primary",
                FOCUS_WHITE,
              )}
            >
              <FiMaximize2 aria-hidden="true" className="h-4 w-4" />
              {content.count.replace("{count}", nf.format(n))}
            </button>
          </div>
        </div>

        <ul className="mt-[clamp(2rem,6svh,4rem)] columns-2 gap-3 lg:columns-3 lg:gap-5">
          {gallery.map((g, i) => (
            <li key={g.src} className="mb-3 break-inside-avoid lg:mb-5">
              <button
                data-tile
                type="button"
                onClick={() => openAt(i)}
                aria-label={`${content.open}: ${g.alt}`}
                className={cx(
                  "group relative isolate block w-full overflow-hidden rounded-card bg-ink/10 text-left text-on-dark",
                  RATIO[g.ratio] ?? RATIO.landscape,
                  FOCUS_WHITE,
                )}
              >
                <div data-parallax className="absolute -inset-[6%]">
                  <div data-zoom className="absolute inset-0">
                    <Image
                      src={g.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 30vw, 50vw"
                      className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-scrim/70 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                />
                <span
                  data-cap
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-on-dark/15 backdrop-blur-md transition-transform duration-500 group-hover:rotate-90"
                >
                  <FiMaximize2 aria-hidden="true" className="h-4 w-4" />
                </span>
                {g.caption && (
                  <span
                    data-cap
                    className="absolute inset-x-0 bottom-0 translate-y-1 p-4 text-sm opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-lg:translate-y-0 max-lg:opacity-100"
                  >
                    {g.caption}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Lightbox */}
      <dialog
        ref={dialogRef}
        aria-label={content.title}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          document.documentElement.style.overflow = "";
          setOpen(-1);
        }}
        onKeyDown={onKeyDown}
        className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-transparent p-0 text-on-dark backdrop:bg-transparent open:flex"
      >
        {current && (
          <>
            <div
              data-lb-bg
              onClick={close}
              className="absolute inset-0 bg-ink/95"
            />

            <div className="pointer-events-none relative flex h-full w-full flex-col">
              <div className="pointer-events-auto flex items-center justify-between gap-4 p-4 sm:p-6">
                <p data-lb-ui className="text-sm tabular-nums text-on-dark/80">
                  {content.counter
                    .replace("{current}", nf.format(open + 1))
                    .replace("{total}", nf.format(n))}
                </p>
                <button
                  data-lb-ui
                  type="button"
                  onClick={close}
                  aria-label={content.close}
                  className={LB_BTN}
                >
                  <FiX aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <div
                data-lb-stage
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                className="pointer-events-auto relative min-h-0 flex-1 touch-pan-y px-4 sm:px-20"
              >
                <div data-lb-img className="relative h-full w-full">
                  <Image
                    key={current.src}
                    src={current.src}
                    alt={current.alt}
                    fill
                    priority
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>

                {n > 1 && (
                  <>
                    <button
                      data-lb-ui
                      type="button"
                      onClick={() => go(-1)}
                      aria-label={content.prev}
                      className={cx(LB_BTN, "absolute left-3 top-1/2 -translate-y-1/2 sm:left-5")}
                    >
                      <ArrowIcon className="rotate-180" />
                    </button>
                    <button
                      data-lb-ui
                      type="button"
                      onClick={() => go(1)}
                      aria-label={content.next}
                      className={cx(LB_BTN, "absolute right-3 top-1/2 -translate-y-1/2 sm:right-5")}
                    >
                      <ArrowIcon />
                    </button>
                  </>
                )}
              </div>

              <div className="pointer-events-auto px-4 pb-4 pt-3 text-center sm:px-6 sm:pb-6">
                {current.caption && (
                  <p
                    data-lb-cap
                    className="text-[clamp(1rem,0.8rem_+_0.5vw,1.25rem)] font-light"
                  >
                    {current.caption}
                  </p>
                )}
                {n > 1 && (
                  <ul
                    data-lb-ui
                    aria-label={content.thumbs}
                    className="mx-auto mt-4 hidden max-w-full justify-center gap-2 overflow-x-auto sm:flex"
                  >
                    {gallery.map((g, i) => (
                      <li key={g.src}>
                        <button
                          type="button"
                          onClick={() => {
                            dirRef.current = i > open ? 1 : -1;
                            setOpen(i);
                          }}
                          aria-label={g.alt}
                          aria-current={i === open ? "true" : undefined}
                          className={cx(
                            "relative block h-14 w-20 overflow-hidden rounded-lg transition-[opacity,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                            i === open
                              ? "opacity-100 ring-2 ring-accent"
                              : "opacity-50 hover:opacity-90",
                          )}
                        >
                          <Image
                            src={g.src}
                            alt=""
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}

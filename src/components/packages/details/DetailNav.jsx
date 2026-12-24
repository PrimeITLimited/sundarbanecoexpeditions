"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, registerGsapPlugins } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";
import { useIsoLayoutEffect } from "@/components/shared/motion-kit";
import { Cta, FOCUS_WHITE } from "@/components/packages/shared";

export default function DetailNav({ nav, name, price, common, lang }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const first = useRef(true);
  const [active, setActive] = useState(nav.items[0].id);

  const locale = lang === "bn" ? "bn-BD" : "en-US";
  const nf = new Intl.NumberFormat(locale);
  const href = `/${lang}/contact`;

  /* Scroll-spy and the reading-progress line */
  useIsoLayoutEffect(() => {
    registerGsapPlugins();
    const ctx = gsap.context(() => {
      nav.items.forEach(({ id }) => {
        const el = document.getElementById(`pd-${id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (self.isActive) setActive(id);
          },
        });
      });

      const last = document.getElementById(`pd-${nav.items[nav.items.length - 1].id}`);
      const bar = rootRef.current?.querySelector("[data-progress]");
      if (last && bar && !reduced()) {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#pd-overview",
              endTrigger: last,
              start: "top 80%",
              end: "bottom 60%",
              scrub: true,
            },
          },
        );
      }
    });
    return () => ctx.revert();
  }, [nav.items]);

  /* Sliding underline under the active tab */
  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const ind = track?.querySelector("[data-ind]");
    if (!track || !ind) return;

    const place = (animate) => {
      const cur = track.querySelector("[aria-current=location]");
      if (!cur) return;
      gsap.to(ind, {
        x: cur.offsetLeft,
        width: cur.offsetWidth,
        duration: animate && !reduced() ? 0.5 : 0,
        ease: EASE.out,
        overwrite: true,
      });
      const scroller = track.parentElement;
      if (animate) {
        scroller.scrollTo({
          left: cur.offsetLeft - scroller.clientWidth / 2 + cur.offsetWidth / 2,
          behavior: reduced() ? "auto" : "smooth",
        });
      }
    };

    place(!first.current);
    first.current = false;

    const ro = new ResizeObserver(() => place(false));
    ro.observe(track);
    return () => ro.disconnect();
  }, [active]);

  return (
    <div
      ref={rootRef}
      id="pd-nav"
      className="sticky top-[var(--subnav-top,4.5rem)] z-30 border-b border-ink/10 bg-surface/85 backdrop-blur-md"
    >
      <div className="container-wide flex items-center justify-between gap-6">
        <nav aria-label={nav.label} className="min-w-0 flex-1 overflow-x-auto">
          <div ref={trackRef} className="relative inline-flex gap-1">
            <span
              data-ind
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[3px] w-0 rounded-full bg-primary"
            />
            {nav.items.map((it) => {
              const on = active === it.id;
              return (
                <a
                  key={it.id}
                  href={`#pd-${it.id}`}
                  aria-current={on ? "location" : undefined}
                  className={cx(
                    "whitespace-nowrap rounded-lg px-4 py-4 text-[clamp(0.875rem,0.6rem_+_0.4vw,1rem)] transition-colors duration-300",
                    on ? "font-medium text-ink" : "text-ink/60 hover:text-ink",
                    FOCUS_WHITE,
                  )}
                >
                  {it.label}
                </a>
              );
            })}
          </div>
        </nav>

        <div className="hidden shrink-0 items-center gap-5 py-2 md:flex">
          <p className="text-right leading-tight">
            <span className="block text-xs text-ink/55">{common.from}</span>
            <span className="text-lg font-medium tabular-nums text-ink">
              {common.currency}
              {nf.format(price)}
            </span>
          </p>
          <div className="w-52">
            <Cta href={href} text={common.bookNow} className="w-full" />
          </div>
        </div>
      </div>

      <span
        data-progress
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-primary"
      />
    </div>
  );
}

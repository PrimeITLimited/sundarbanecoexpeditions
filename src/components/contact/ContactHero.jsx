"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  FiArrowUpRight,
  FiMail,
  FiMessageCircle,
  FiPhone,
} from "react-icons/fi";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  Rings,
  Words,
  drawRings,
  driftBlobs,
  fadeUp,
  tiltCards,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { LiveClock, LiveStatus } from "@/components/contact/live";

const ICONS = { call: FiPhone, whatsapp: FiMessageCircle, email: FiMail };

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

/* A seamless sine wave: whole number of periods across the tile. */
function wavePath({ base, amp, waves, phase }) {
  const W = 1440;
  const H = 200;
  const steps = 96;
  let d = `M0,${H} L0,${base}`;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = base + Math.sin(t * Math.PI * 2 * waves + phase) * amp;
    d += ` L${(t * W).toFixed(1)},${y.toFixed(1)}`;
  }
  return `${d} L${W},${H} Z`;
}

const WAVES = [
  { base: 96, amp: 16, waves: 2, phase: 0, dur: 42, dir: 1, tone: "text-primary/35" },
  { base: 118, amp: 14, waves: 3, phase: 1.6, dur: 30, dir: -1, tone: "text-primary/60" },
  { base: 146, amp: 10, waves: 2, phase: 3.1, dur: 22, dir: 1, tone: "text-bg" },
];

function Waves() {
  return (
    <div
      data-waves
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(5rem,16svh,10rem)] overflow-hidden"
    >
      {WAVES.map((w, i) => (
        <div
          key={i}
          data-wave
          data-dur={w.dur}
          data-dir={w.dir}
          className="absolute inset-y-0 left-0 flex w-[200%]"
        >
          {[0, 1].map((k) => (
            <svg
              key={k}
              viewBox="0 0 1440 200"
              preserveAspectRatio="none"
              className={cx("h-full w-1/2", w.tone)}
            >
              <path d={wavePath(w)} fill="currentColor" />
            </svg>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function ContactHero({ content, live, schedule, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const intro = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      fadeUp(tl, one("[data-crumb]"), m, 0, { y: 16 });
      wordsRise(tl, $("[data-word]"), m, 0.15);
      fadeUp(tl, one("[data-text]"), m, 0.75);
      tl.fromTo(
        $("[data-live]"),
        { autoAlpha: 0, scale: 0.8, y: 16 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: m.slide,
          ease: "back.out(1.8)",
          stagger: 0.1,
          clearProps: "opacity,visibility,transform",
        },
        0.9,
      );
      fadeUp(tl, $("[data-channel]"), m, 1.0, { stagger: 0.1, y: 60 });
      tl.fromTo(
        one("[data-waves]"),
        { yPercent: 100 },
        { yPercent: 0, duration: m.reveal * 1.6, ease: "power3.out" },
        0.2,
      );
      drawRings(tl, $("[data-ring]"), m, 0.5);
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 90%").add(intro());
      driftBlobs(root);

      // Rivers keep flowing, but only while the hero is on screen.
      $("[data-wave]").forEach((el) => {
        const dir = Number(el.dataset.dir);
        const tween = gsap.fromTo(
          el,
          { xPercent: dir > 0 ? 0 : -50 },
          {
            xPercent: dir > 0 ? -50 : 0,
            duration: Number(el.dataset.dur),
            ease: "none",
            repeat: -1,
          },
        );
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => tween.paused(!self.isActive),
        });
      });

      // Content drifts up and fades as you scroll away
      gsap.to(one("[data-hero-content]"), {
        y: -70,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom 35%",
          scrub: true,
        },
      });
    });

    mm.add(POINTER, () => tiltCards($("[data-tilt]"), 5));
  });

  return (
    <section
      ref={rootRef}
      id="contact-hero"
      aria-labelledby="contact-hero-heading"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-on-dark lg:h-svh lg:min-h-[44rem]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          data-blob
          className="absolute -left-[10%] -top-[30%] h-[70%] w-[45%] rounded-full bg-primary/25 blur-3xl"
        />
        <div
          data-blob
          className="absolute -bottom-[35%] -right-[8%] h-[70%] w-[42%] rounded-full bg-primary/20 blur-3xl"
        />
      </div>

      <Rings className="absolute right-[7%] top-[24%] hidden text-on-dark/40 lg:block" />

      <div
        data-hero-content
        className="container-wide flex flex-1 flex-col justify-between gap-10 pb-[clamp(6rem,21svh,12.5rem)] pt-[clamp(6.5rem,16svh,10rem)]"
      >
        <div data-crumb>
          <nav aria-label={content.breadcrumb.label}>
            <ol className="inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm backdrop-blur-md">
              <li>
                <Link
                  href={`/${lang}`}
                  className={cx(
                    "text-on-dark/70 transition-colors hover:text-on-dark",
                    FOCUS,
                  )}
                >
                  {content.breadcrumb.home}
                </Link>
              </li>
              <li aria-hidden="true" className="text-on-dark/40">
                /
              </li>
              <li aria-current="page">{content.breadcrumb.current}</li>
            </ol>
          </nav>
        </div>

        <div>
          <h1
            id="contact-hero-heading"
            className={cx(
              "max-w-[16ch] text-[clamp(2.5rem,min(1rem_+_5vw,0.5rem_+_9svh),7rem)] font-light",
              isBn ? "leading-[1.3]" : "leading-[1.02] tracking-[-0.04em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h1>

          <p
            data-text
            className={cx(
              "mt-6 max-w-[46ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-on-dark/80",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div data-live>
              <LiveStatus schedule={schedule} labels={live} locale={locale} />
            </div>
            <div data-live>
              <LiveClock
                schedule={schedule}
                locale={locale}
                label={live.clockLabel}
              />
            </div>
          </div>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {content.channels.map((c) => {
            const Icon = ICONS[c.id] || FiMail;
            const external = c.href ? /^https?:/.test(c.href) : false;
            return (
              <li key={c.id} data-channel>
                <a
                  data-tilt
                  href={c.href ?? undefined}
                  aria-disabled={!c.href || undefined}
                  {...(external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={cx(
                    "group relative flex items-center gap-4 overflow-hidden rounded-card border border-on-dark/15 bg-on-dark/10 p-5 backdrop-blur-md",
                    FOCUS,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-700 ease-[var(--ease-smooth-out)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
                  />
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-on-dark/15 transition-transform duration-700 ease-[var(--ease-smooth-out)] group-hover:rotate-[360deg]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="block text-sm text-on-dark/65">
                      {c.label}
                    </span>
                    <span className="block truncate text-[clamp(1rem,0.7rem_+_0.5vw,1.25rem)]">
                      {c.value}
                    </span>
                  </span>
                  <FiArrowUpRight className="relative h-5 w-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <Waves />
    </section>
  );
}

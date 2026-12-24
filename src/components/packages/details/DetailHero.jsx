"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiCamera, FiMessageCircle } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  ALWAYS,
  POINTER,
  ArrowIcon,
  Star,
  Words,
  countTween,
  driftBlobs,
  fadeUp,
  floatLoop,
  pointerFx,
  tiltCards,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import { Cta, FOCUS_DARK, FOCUS_WHITE, imageFor } from "@/components/packages/shared";
import { galleryOf, waHref } from "@/components/packages/details/helpers";

export default function DetailHero({ item, content, crumbs, story, common, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const nf = new Intl.NumberFormat(locale);
  const ratingFmt = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const photos = galleryOf(item).length;
  const wa = waHref(
    common.whatsapp,
    common.whatsappText.replace("{name}", item.name),
  );

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const intro = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      const card = one("[data-card]");

      tl.fromTo(
        one("[data-bg-zoom]"),
        { scale: 1.3 },
        { scale: 1, duration: m.reveal * 2.6, ease: "power3.out" },
        0,
      ).fromTo(
        one("[data-shade]"),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: m.reveal * 1.2 },
        0,
      );

      fadeUp(tl, one("[data-crumb]"), m, 0.15, { y: 16 });
      fadeUp(tl, $("[data-kick]"), m, 0.25, { stagger: 0.08, y: 16 });
      wordsRise(tl, $("[data-word]"), m, 0.35);
      fadeUp(tl, one("[data-short]"), m, 0.85);
      fadeUp(tl, $("[data-chip]"), m, 0.95, { stagger: 0.07, y: 16 });

      tl.fromTo(
        $("[data-fact]"),
        { autoAlpha: 0, y: 40 },
        {
          autoAlpha: 1,
          y: 0,
          duration: m.slide,
          stagger: 0.09,
          clearProps: "opacity,visibility,transform",
        },
        1.05,
      );
      $("[data-fact] [data-count]").forEach((el, i) =>
        tl.add(countTween(el, locale, 1.4), 1.1 + i * 0.09),
      );

      tl.fromTo(
        card,
        { autoAlpha: 0, y: 70, scale: 0.95 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal * 1.1,
          ease: "power4.out",
        },
        0.9,
      );
      const price = one("[data-card] [data-count]");
      if (price) tl.add(countTween(price, locale, 1.4), 1.1);

      floatLoop(tl, card);
      fadeUp(tl, one("[data-cue]"), m, 1.5, { y: 12 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 90%").add(intro());
      driftBlobs(root);

      gsap.to(one("[data-bg-drift]"), {
        scale: 1.08,
        duration: 14,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
      gsap.to(one("[data-bg]"), {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(one("[data-hero-content]"), {
        y: -60,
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

    mm.add(POINTER, () => {
      const offA = pointerFx(root, [{ el: one("[data-bg]"), depth: -14 }], false);
      const offB = tiltCards([one("[data-card]")], 5);
      return () => {
        offA();
        offB();
      };
    });
  });

  const tile = "rounded-banner bg-on-dark/10 p-4 backdrop-blur-md";
  const tileLabel = "text-xs font-medium uppercase text-on-dark/65";
  const tileValue =
    "mt-2 text-[clamp(1.5rem,min(0.6rem_+_1.6vw,0.3rem_+_3.4svh),2.25rem)] font-light leading-none tabular-nums";

  return (
    <section
      ref={rootRef}
      id="pd-hero"
      aria-labelledby="pd-hero-heading"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-on-dark lg:h-svh lg:min-h-[48rem]"
    >
      <div data-bg className="absolute -inset-[12%] -z-10">
        <div data-bg-zoom className="absolute inset-0">
          <div data-bg-drift className="absolute inset-0">
            <Image
              src={item.coverImage ?? imageFor(item.id)}
              alt={item.name}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
      <div
        data-shade
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-scrim/85 via-scrim/35 to-scrim/60"
      />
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

      <div
        data-hero-content
        className="container-wide flex flex-1 flex-col justify-between gap-8 pb-[clamp(1.5rem,5svh,3rem)] pt-[clamp(6.5rem,15svh,9rem)]"
      >
        <div data-crumb>
          <nav aria-label={crumbs.label}>
            <ol className="inline-flex flex-wrap items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm backdrop-blur-md">
              <li>
                <Link
                  href={`/${lang}`}
                  className={cx("text-on-dark/70 transition-colors hover:text-on-dark", FOCUS_DARK)}
                >
                  {crumbs.home}
                </Link>
              </li>
              <li aria-hidden="true" className="text-on-dark/40">/</li>
              <li>
                <Link
                  href={`/${lang}/packages`}
                  className={cx("text-on-dark/70 transition-colors hover:text-on-dark", FOCUS_DARK)}
                >
                  {crumbs.packages}
                </Link>
              </li>
              <li aria-hidden="true" className="text-on-dark/40">/</li>
              <li aria-current="page">{item.name}</li>
            </ol>
          </nav>
        </div>

        <div className="grid items-end gap-x-[clamp(2rem,5vw,6rem)] gap-y-8 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <span
                data-kick
                className="rounded-pill bg-on-dark/15 px-3 py-1 backdrop-blur-md"
              >
                {story.categories[item.category] ?? item.category}
              </span>
              {item.badge && (
                <span
                  data-kick
                  className="rounded-pill bg-accent px-3 py-1 text-xs font-semibold text-ink"
                >
                  {item.badge}
                </span>
              )}
              {item.discount > 0 && (
                <span
                  data-kick
                  className="rounded-pill bg-primary px-3 py-1 text-xs font-medium text-on-primary"
                >
                  {common.badge.replace("{percent}", nf.format(item.discount))}
                </span>
              )}
            </p>

            <h1
              id="pd-hero-heading"
              className={cx(
                "mt-5 max-w-[16ch] text-[clamp(2.5rem,min(1rem_+_5vw,0.5rem_+_9svh),7rem)] font-light",
                isBn ? "leading-[1.3]" : "leading-[1.02] tracking-[-0.04em]",
              )}
            >
              <span className="sr-only">{item.name}</span>
              <span aria-hidden="true">
                <Words text={item.name} />
              </span>
            </h1>

            <p
              data-short
              className={cx(
                "mt-5 max-w-[46ch] text-[clamp(1.0625rem,0.75rem_+_0.7vw,1.5rem)] font-light text-on-dark/85",
                isBn ? "leading-[1.6]" : "leading-snug",
              )}
            >
              {item.short}
            </p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {item.highlights.map((h) => (
                <li
                  key={h}
                  data-chip
                  className="inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm backdrop-blur-md"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {h}
                </li>
              ))}
            </ul>

            <ul className="mt-7 grid max-w-[44rem] grid-cols-2 gap-3 sm:grid-cols-4">
              <li data-fact className={tile}>
                <p className={tileLabel}>{story.glance.duration}</p>
                <p className={tileValue}>
                  <span data-count={item.days}>{nf.format(item.days)}</span>
                  <span className="ml-1.5 text-sm text-on-dark/65">{common.daysLabel}</span>
                </p>
              </li>
              <li data-fact className={tile}>
                <p className={tileLabel}>{story.glance.group}</p>
                <p className={tileValue}>
                  <span data-count={item.group}>{nf.format(item.group)}</span>
                  <span className="ml-1.5 text-sm text-on-dark/65">{common.guestsLabel}</span>
                </p>
              </li>
              <li data-fact className={tile}>
                <p className={tileLabel}>{story.glance.difficulty}</p>
                <p className={cx(tileValue, "leading-tight")}>{item.difficulty.label}</p>
              </li>
              <li data-fact className={tile}>
                <p className={tileLabel}>{story.glance.rating}</p>
                <p className={cx(tileValue, "flex items-center gap-2")}>
                  <Star className="h-6 w-6 fill-accent" />
                  <span data-count={item.rating} data-decimals="1">
                    {ratingFmt.format(item.rating)}
                  </span>
                </p>
              </li>
            </ul>
          </div>

          {/* Booking card */}
          <div
            data-card
            className="w-full rounded-card bg-surface p-[clamp(1.25rem,2vw,1.75rem)] text-ink shadow-card lg:w-[clamp(20rem,26vw,26rem)]"
          >
            <p className="text-sm font-medium text-ink/60">{content.cardTitle}</p>
            <p className="mt-3 text-sm text-ink/60">{common.from}</p>
            <p className="flex flex-wrap items-baseline gap-x-2 text-[clamp(2.25rem,min(1rem_+_2.4vw,0.5rem_+_5svh),3.5rem)] font-light leading-none tabular-nums">
              <span data-count={item.price} data-prefix={common.currency}>
                {common.currency}
                {nf.format(item.price)}
              </span>
              <span className="text-base text-ink/60">{common.perPerson}</span>
            </p>

            <p className="mt-4 inline-flex items-center gap-2 rounded-pill bg-primary/10 px-3 py-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-primary" />
              {content.bestTime}: {item.chart.tip}
            </p>

            <div className="mt-5">
              <Cta href={href} text={common.bookNow} className="w-full" />
            </div>
            <a
              href={wa ?? undefined}
              target={wa ? "_blank" : undefined}
              rel={wa ? "noopener noreferrer" : undefined}
              aria-disabled={!wa || undefined}
              className={cx(
                "mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-primary decoration-2 underline-offset-4",
                FOCUS_WHITE,
              )}
            >
              <FiMessageCircle aria-hidden="true" className="h-4 w-4" />
              {common.askWhatsapp}
            </a>
            <p className="mt-3 text-xs text-ink/55">{content.note}</p>
          </div>
        </div>

        <div
          data-cue
          className="flex flex-wrap items-center justify-between gap-4 text-sm"
        >
          <a
            href="#pd-gallery"
            className={cx(
              "inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 backdrop-blur-md transition-colors hover:bg-on-dark/20",
              FOCUS_DARK,
            )}
          >
            <FiCamera aria-hidden="true" className="h-4 w-4" />
            {content.photos.replace("{count}", nf.format(photos))}
          </a>
          <a
            href="#pd-overview"
            className={cx(
              "inline-flex items-center gap-2 text-on-dark/80 transition-colors hover:text-on-dark",
              FOCUS_DARK,
            )}
          >
            {content.scroll}
            <ArrowIcon className="h-4 w-4 rotate-90 animate-bounce" />
          </a>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";
import BookNowButton from "@/components/ui/BookNowButton";
import {
  ALWAYS,
  POINTER,
  ArrowIcon,
  Roll,
  Words,
  fadeUp,
  pointerFx,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";

export default function AboutHero({ content, lang }) {
  const rootRef = useRef(null);
  const ringId = useId().replace(/:/g, "");
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const intro = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });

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

      fadeUp(tl, one("[data-crumb]"), m, 0.2, { y: 16 });
      wordsRise(tl, $("[data-word]"), m, 0.35);
      fadeUp(tl, one("[data-text]"), m, 0.95);
      fadeUp(tl, $("[data-cta]"), m, 1.05, { stagger: 0.1 });

      tl.fromTo(
        one("[data-badge]"),
        { scale: 0, rotate: -120 },
        { scale: 1, rotate: 0, duration: m.slide * 1.6, ease: "back.out(1.7)" },
        1.1,
      ).fromTo(
        one("[data-divider]"),
        { scaleX: 0 },
        { scaleX: 1, duration: m.reveal * 1.6, ease: "power3.inOut" },
        1.2,
      );

      fadeUp(tl, $("[data-fact]"), m, 1.35, { stagger: 0.1, y: 20 });
      return tl;
    };

    mm.add(ALWAYS, () => {
      scrollTl(root, "top 90%").add(intro());

      // slow zoom, parallax while leaving, content fades as you scroll away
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
        y: -80,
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

    mm.add(POINTER, () =>
      pointerFx(root, [{ el: one("[data-bg]"), depth: -14 }]),
    );
  });

  return (
    <section
      ref={rootRef}
      id="about-hero"
      aria-labelledby="about-hero-heading"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-on-dark lg:h-svh lg:min-h-[44rem]"
    >
      {/* Background */}
      <div data-bg className="absolute -inset-[12%] -z-10">
        <div data-bg-zoom className="absolute inset-0">
          <div data-bg-drift className="absolute inset-0">
            <Image
              src="/images/about/hero.jpg"
              alt={content.imageAlt}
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
        className="absolute inset-0 -z-10 bg-linear-to-t from-ink/90 via-ink/40 to-ink/65"
      />

      <div
        data-hero-content
        className="container-wide flex flex-1 flex-col justify-between gap-12 pb-[clamp(1.5rem,5svh,3rem)] pt-[clamp(6.5rem,16svh,10rem)]"
      >
        {/* Breadcrumb */}
        <div data-crumb>
          <nav aria-label={content.breadcrumb.label}>
            <ol className="inline-flex items-center gap-2 rounded-pill bg-on-dark/10 px-4 py-2 text-sm backdrop-blur-md">
              <li>
                <Link
                  href={`/${lang}`}
                  className={cx(
                    "text-on-dark/70 transition-colors hover:text-on-dark",
                    focusRing,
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

        {/* Headline + badge */}
        <div className="grid items-end gap-x-[clamp(2rem,5vw,6rem)] gap-y-8 lg:grid-cols-[1fr_auto]">
          <div>
            <h1
              id="about-hero-heading"
              className={cx(
                "max-w-[20ch] text-[clamp(2.5rem,min(1rem_+_5vw,0.5rem_+_9svh),7rem)] font-light",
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
              className="mt-6 max-w-[48ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light leading-relaxed text-on-dark/80"
            >
              {content.text}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
              <div data-cta>
                <div className="inline-block">
                  <BookNowButton
                    text={content.bookNow}
                    href={href}
                    variant="footer"
                    className="focus-visible:ring-offset-ink"
                  />
                </div>
              </div>
              <a
                data-cta
                href="#about-story"
                className={cx(
                  "footer-link inline-flex items-center gap-2 text-[15px] font-medium text-on-dark/80 transition-colors hover:text-on-dark",
                  focusRing,
                )}
              >
                <Roll>{content.scrollLabel}</Roll>
                <ArrowIcon className="h-4 w-4 rotate-90" />
              </a>
            </div>
          </div>

          <a
            data-badge
            href="#about-story"
            aria-label={content.scrollLabel}
            className="group relative hidden h-[clamp(7.5rem,11vw,10.5rem)] w-[clamp(7.5rem,11vw,10.5rem)] shrink-0 place-items-center rounded-full bg-on-dark/10 backdrop-blur-md lg:grid"
          >
            <svg
              viewBox="0 0 200 200"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full animate-spin [animation-duration:24s] group-hover:[animation-play-state:paused]"
            >
              <defs>
                <path
                  id={ringId}
                  d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"
                />
              </defs>
              <text className="fill-on-dark text-[15px] font-medium uppercase">
                <textPath
                  href={`#${ringId}`}
                  textLength="470"
                  lengthAdjust="spacing"
                >
                  {content.badge}
                </textPath>
              </text>
            </svg>
            <span className="grid h-[34%] w-[34%] place-items-center rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:scale-110">
              <ArrowIcon className="rotate-90" />
            </span>
          </a>
        </div>

        {/* Quick facts */}
        <div className="hidden md:block">
          <span
            data-divider
            aria-hidden="true"
            className="block h-px origin-left bg-on-dark/20"
          />
          <ul className="mt-5 grid gap-6 md:grid-cols-3">
            {content.facts.map((fact) => (
              <li key={fact.title} data-fact>
                <p className="text-[clamp(0.9375rem,0.7rem_+_0.4vw,1.125rem)] font-medium">
                  {fact.title}
                </p>
                <p
                  className={cx(
                    "mt-1 max-w-[34ch] text-sm text-on-dark/60",
                    isBn && "leading-[1.7]",
                  )}
                >
                  {fact.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

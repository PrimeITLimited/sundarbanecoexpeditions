"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { EASE, getMotion, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";
import AwardHeader from "@/components/home/AwardHeader";
import BookingCard from "@/components/home/BookingCard";

const MAX_SECTION_HEIGHT = 1000;

// Keeps hyphenated words like "ALL-in-one" on one line when the title wraps.
function Title({ text }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      {word.includes("-") ? (
        <span className="whitespace-nowrap">{word}</span>
      ) : (
        word
      )}
    </Fragment>
  ));
}

export default function HeroSlider({ content, bookingOptions, lang }) {
  const { heroIntlLocale, heroSlides, heroVideo } = bookingOptions;
  const rootRef = useRef(null);
  const slideRefs = useRef([]);
  const bgRefs = useRef([]);
  const prevRef = useRef(null);
  const [active, setActive] = useState(0);

  const count = content.slides.length;
  const numberFormat = new Intl.NumberFormat(
    heroIntlLocale[lang] ?? heroIntlLocale.en,
  );

  // Slide change: same feel as the navbar dropdown. The old slide fades out
  // quickly, the new one fades in slower with a small stagger.
  useGSAP(
    () => {
      const m = getMotion();
      const slides = slideRefs.current;
      const incoming = slides[active];
      const prev = prevRef.current;
      prevRef.current = active;
      if (!incoming) return;

      const itemsOf = (slide) => slide.querySelectorAll("[data-hero-item]");

      slides.forEach((slide, index) => {
        if (!slide) return;
        gsap.killTweensOf([slide, itemsOf(slide)]);
        if (index !== active && index !== prev)
          gsap.set(slide, { autoAlpha: 0 });
      });

      if (reduced()) {
        slides.forEach((slide, index) =>
          gsap.set(slide, { autoAlpha: index === active ? 1 : 0 }),
        );
        gsap.set(rootRef.current.querySelectorAll("[data-hero-item]"), {
          autoAlpha: 1,
          y: 0,
        });
        bgRefs.current.forEach((layer, index) =>
          layer?.style.setProperty("opacity", index === active ? "1" : "0"),
        );
        return;
      }

      if (prev === null) {
        // First load: award, title, subtitle, dots and booking card stagger in.
        const intro = [
          ...rootRef.current.querySelectorAll("[data-hero-item]"),
        ].filter((el) => {
          const slide = el.closest("[data-hero-slide]");
          return !slide || slide === incoming;
        });
        gsap.fromTo(
          intro,
          { autoAlpha: 0, y: m.distance },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.reveal,
            ease: EASE.out,
            stagger: m.stagger,
          },
        );
        return;
      }

      bgRefs.current.forEach((layer, index) => {
        if (!layer) return;
        gsap.to(layer, {
          autoAlpha: index === active ? 1 : 0,
          duration: m.reveal,
          ease: EASE.inOut,
          overwrite: true,
        });
      });

      const outgoing = slides[prev];
      gsap
        .timeline()
        .to(outgoing && itemsOf(outgoing), {
          autoAlpha: 0,
          y: -m.distance,
          duration: m.exit,
          ease: EASE.in,
        })
        .set(outgoing, { autoAlpha: 0 })
        .set(incoming, { autoAlpha: 1 })
        .fromTo(
          itemsOf(incoming),
          { autoAlpha: 0, y: m.distance },
          {
            autoAlpha: 1,
            y: 0,
            duration: m.enter,
            ease: EASE.out,
            stagger: m.stagger,
          },
        );
    },
    { dependencies: [active], scope: rootRef },
  );

  // Autoplay. A timeout (not an interval) so picking a dot restarts the wait.
  useEffect(() => {
    if (reduced() || count < 2) return;
    const timer = window.setTimeout(
      () => setActive((current) => (current + 1) % count),
      getMotion().heroSlide * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [active, count]);

  return (
    <section ref={rootRef}>
      <div
        className="relative h-[clamp(560px,59svh,640px)] overflow-hidden bg-ink lg:h-[clamp(640px,82svh,var(--max-section-height))]"
        style={{ "--max-section-height": `${MAX_SECTION_HEIGHT}px` }}
      >
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={heroVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
        />

        {heroSlides.map(
          (slide, index) =>
            slide.image && (
              <div
                key={slide.image}
                ref={(node) => {
                  bgRefs.current[index] = node;
                }}
                aria-hidden="true"
                className={cx(
                  "absolute inset-0",
                  index === 0 ? "opacity-100" : "opacity-0",
                )}
              >
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  sizes="100vw"
                  priority={index === 0}
                  className="object-cover"
                />
              </div>
            ),
        )}

        <div className="absolute inset-0 bg-scrim/10" />
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-scrim/35 to-transparent" />

        <div className="relative z-10 mx-auto flex h-full max-w-300 flex-col items-center justify-center px-3 pt-5 text-center text-on-dark lg:px-6 lg:pt-6">
          <AwardHeader award={content.award} starsLabel={content.starsLabel} />

          <div className="mt-4 grid w-full lg:mt-9">
            {content.slides.map((slide, index) => (
              <div
                key={slide.title}
                ref={(node) => {
                  slideRefs.current[index] = node;
                }}
                data-hero-slide
                aria-hidden={active !== index}
                className={cx(
                  "col-start-1 row-start-1",
                  index !== 0 && "invisible",
                )}
              >
                <h1
                  data-hero-item
                  className="mx-auto max-w-250 text-[28px] leading-[1.3] font-bold text-balance md:text-5xl lg:text-[60px] lg:leading-[1.2]"
                >
                  <Title text={slide.title} />
                </h1>
                <p
                  data-hero-item
                  className="mx-auto mt-2 max-w-160 text-[13px] leading-5.5 font-medium text-balance md:text-base lg:mt-4 lg:max-w-none lg:text-lg lg:leading-7"
                >
                  {slide.subtitle}
                </p>
              </div>
            ))}
          </div>

          <div
            data-hero-item
            role="tablist"
            aria-label={content.slidesLabel}
            className="mt-7 flex items-center lg:mt-8"
          >
            {content.slides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                role="tab"
                aria-selected={active === index}
                aria-label={content.slideLabel.replace(
                  "{n}",
                  numberFormat.format(index + 1),
                )}
                onClick={() => setActive(index)}
                className={cx(
                  "-mx-1.75 grid size-10 place-items-center rounded-full",
                  focusRing,
                )}
              >
                <span
                  className={cx(
                    "transition-ui block size-2.5 rounded-full",
                    active === index ? "scale-[1.6] bg-primary" : "bg-on-dark",
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-20 -mt-20.5 px-3 md:px-6 lg:-mt-24 mb-8 md:mb-12 lg:mb-16">
        <BookingCard
          content={content.booking}
          bookingOptions={bookingOptions}
          lang={lang}
        />
      </div>
    </section>
  );
}

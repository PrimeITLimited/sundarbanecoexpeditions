"use client";

import { useRef } from "react";
import Image from "next/image";
import { deferGsap, gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import BookNowButton from "@/components/ui/BookNowButton";
import {
  DESKTOP,
  MOBILE,
  POINTER,
  Rings,
  Star,
  Words,
  countTween,
  dimFill,
  drawRings,
  fadeUp,
  floatLoop,
  pointerFx,
  scrollParallax,
  useSectionMotion,
  wipe,
  wordsRise,
} from "@/components/shared/motion-kit";

export default function AboutStory({ content, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const href = `/${lang}/contact`;
  const ratingText = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(content.rating.value);

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const title = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wordsRise(tl, $("[data-word]"), m, 0);
      return tl;
    };

    const cta = () => {
      const tl = gsap.timeline();
      fadeUp(tl, one("[data-cta]"), m, 0);
      return tl;
    };

    const media = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wipe(
        tl,
        one("[data-img-main]"),
        one("[data-img-main] img"),
        "bottom",
        m,
        0,
      );
      wipe(
        tl,
        one("[data-img-side]"),
        one("[data-img-side] img"),
        "top",
        m,
        0.2,
      );
      drawRings(tl, $("[data-ring]"), m, 0.5);
      tl.fromTo(
        one("[data-story-card]"),
        { autoAlpha: 0, y: 56, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: m.reveal },
        0.6,
      )
        .fromTo(
          one("[data-star]"),
          { scale: 0, rotate: -140 },
          { scale: 1, rotate: 0, duration: m.slide * 1.4, ease: "back.out(2)" },
          0.8,
        )
        .add(
          countTween(one("[data-story-card] [data-count]"), locale, 1.2),
          0.8,
        );
      floatLoop(tl, one("[data-story-card]"));
      return tl;
    };

    const ambient = () => {
      dimFill(root, one("[data-title]"));
      dimFill(root, one("[data-statement]"), {
        start: "top 80%",
        end: "bottom 55%",
        selector: "[data-s-word]",
      });
      scrollParallax(root);
    };

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 65%")
        .add(title(), 0)
        .add(media(), 0.1)
        .add(cta(), 0.6);
      return deferGsap(ambient, root);
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-title]"), "top 85%").add(title());
      scrollTl(one("[data-collage]"), "top 80%").add(media());
      scrollTl(one("[data-cta]"), "top 92%").add(cta());
      return deferGsap(ambient, root);
    });

    mm.add(POINTER, () => {
      const layers = $("[data-parallax]");
      return pointerFx(root, [
        { el: layers[0], depth: 12 },
        { el: layers[1], depth: -16 },
      ]);
    });
  });

  return (
    <section
      ref={rootRef}
      id="about-story"
      aria-labelledby="about-story-heading"
      className="relative overflow-hidden bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-14 lg:grid-cols-[55fr_45fr] lg:items-center">
        {/* Text */}
        <div className="max-w-[48rem]">
          <h2
            id="about-story-heading"
            data-title
            className={cx(
              "text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.75rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>

          <p
            data-statement
            className={cx(
              "mt-[clamp(1.5rem,4svh,2.5rem)] text-[clamp(1.25rem,0.8rem_+_1.1vw,2rem)] font-light text-ink",
              isBn ? "leading-[1.6]" : "leading-[1.35]",
            )}
          >
            <span className="sr-only">{content.statement}</span>
            <span aria-hidden="true">
              <Words text={content.statement} attr="data-s-word" />
            </span>
          </p>

          <div data-cta className="mt-10">
            <div className="inline-block">
              <BookNowButton text={content.bookNow} href={href} />
            </div>
          </div>
        </div>

        {/* Collage */}
        <div
          data-collage
          className="relative mx-auto aspect-[5/6] w-full max-w-[40rem] lg:mx-0 lg:aspect-auto lg:h-[min(46rem,80svh)] lg:max-w-none"
        >
          <div
            data-img-main
            className="absolute left-0 top-0 isolate h-[82%] w-[70%] overflow-hidden rounded-card bg-ink/10"
          >
            <div data-parallax className="absolute -inset-[10%]">
              <Image
                src="/images/about/story-main.jpg"
                alt={content.images.main.alt}
                fill
                sizes="(min-width: 1024px) 30vw, 70vw"
                className="object-cover"
              />
            </div>
          </div>

          <div
            data-img-side
            className="absolute bottom-0 right-0 isolate h-[46%] w-[52%] overflow-hidden rounded-card border-[10px] border-bg bg-ink/10"
          >
            <div data-parallax className="absolute -inset-[10%]">
              <Image
                src="/images/about/story-side.jpg"
                alt={content.images.side.alt}
                fill
                sizes="(min-width: 1024px) 22vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div
            data-story-card
            className="absolute bottom-[7%] left-[3%] z-10 rounded-card bg-surface p-[clamp(1rem,1.6vw,1.5rem)] shadow-card"
          >
            <p className="flex items-center gap-3 text-ink">
              <span data-star className="inline-block">
                <Star className="h-7 w-7 fill-accent" />
              </span>
              <span
                data-count={content.rating.value}
                data-decimals="1"
                className="text-3xl tabular-nums"
              >
                {ratingText}
              </span>
            </p>
            <p className="mt-1 text-sm text-ink/65">{content.rating.label}</p>
          </div>

          <Rings className="absolute right-[2%] top-[1%] text-ink/65" />
        </div>
      </div>
    </section>
  );
}

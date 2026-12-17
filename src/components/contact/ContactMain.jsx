"use client";

import { useRef } from "react";
import { FiClock, FiFacebook, FiInstagram, FiYoutube } from "react-icons/fi";
import { gsap } from "@/lib/gsap";
import { EASE } from "@/lib/motion";
import { cx } from "@/lib/ui";
import {
  DESKTOP,
  MOBILE,
  POINTER,
  Words,
  dimFill,
  fadeUp,
  pointerFx,
  useSectionMotion,
  wordsRise,
} from "@/components/shared/motion-kit";
import ContactForm from "@/components/contact/ContactForm";

const SOCIAL_ICONS = {
  facebook: FiFacebook,
  instagram: FiInstagram,
  youtube: FiYoutube,
};

export default function ContactMain({ content, form, whatsapp, lang }) {
  const rootRef = useRef(null);
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  useSectionMotion(rootRef, locale, ({ root, m, $, one, mm, scrollTl }) => {
    const left = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      wordsRise(tl, $("[data-word]"), m, 0);
      fadeUp(tl, one("[data-text]"), m, 0.4);
      tl.fromTo(
        one("[data-vline]"),
        { scaleY: 0 },
        { scaleY: 1, duration: m.reveal * 1.6, ease: "power3.inOut" },
        0.5,
      ).fromTo(
        $("[data-node]"),
        { scale: 0 },
        { scale: 1, duration: m.slide, ease: "back.out(2.4)", stagger: 0.18 },
        0.55,
      );
      fadeUp(tl, $("[data-step-copy]"), m, 0.6, { stagger: 0.18, y: 20 });
      fadeUp(tl, one("[data-promise]"), m, 1.0, { y: 18 });
      tl.fromTo(
        $("[data-social]"),
        { autoAlpha: 0, scale: 0.6 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: m.slide,
          ease: "back.out(2)",
          stagger: 0.08,
          clearProps: "opacity,visibility,transform",
        },
        1.1,
      );
      return tl;
    };

    const formIn = () => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        one("[data-form-card]"),
        { autoAlpha: 0, y: 70, scale: 0.97 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: m.reveal * 1.1,
          ease: "power4.out",
          clearProps: "opacity,visibility,transform",
        },
        0,
      );
      fadeUp(tl, $("[data-field]"), m, 0.35, { stagger: 0.06, y: 22 });
      tl.fromTo(
        $("[data-chip]"),
        { autoAlpha: 0, scale: 0.85, y: 16 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: m.slide,
          ease: "back.out(1.6)",
          stagger: 0.05,
          clearProps: "opacity,visibility,transform",
        },
        0.6,
      );
      fadeUp(tl, $("[data-submit]"), m, 0.8, { y: 20 });
      return tl;
    };

    mm.add(DESKTOP, () => {
      scrollTl(root, "top 70%").add(left(), 0).add(formIn(), 0.25);
      dimFill(root, one("[data-title]"));
    });

    mm.add(MOBILE, () => {
      scrollTl(one("[data-left]"), "top 85%").add(left());
      scrollTl(one("[data-form-card]"), "top 88%").add(formIn());
      dimFill(root, one("[data-title]"));
    });

    mm.add(POINTER, () => pointerFx(root, [], true));
  });

  return (
    <section
      ref={rootRef}
      id="contact-main"
      aria-labelledby="contact-main-heading"
      className="relative overflow-x-clip bg-bg py-[clamp(4rem,12svh,9rem)]"
    >
      <div className="container-wide grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-14 lg:grid-cols-[5fr_7fr]">
        {/* Left: what happens next */}
        <div data-left className="lg:sticky lg:top-[14svh] lg:self-start">
          <h2
            id="contact-main-heading"
            data-title
            className={cx(
              "max-w-[14ch] text-[clamp(2rem,min(0.8rem_+_3vw,0.5rem_+_6.5svh),4.5rem)] font-light text-ink",
              isBn ? "leading-[1.3]" : "leading-[1.05] tracking-[-0.035em]",
            )}
          >
            <span className="sr-only">{content.title}</span>
            <span aria-hidden="true">
              <Words text={content.title} />
            </span>
          </h2>

          <p
            data-text
            className={cx(
              "mt-6 max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.6vw,1.375rem)] font-light text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>

          <ol className="relative mt-10 space-y-8 [--n:2.5rem]">
            <span
              data-vline
              aria-hidden="true"
              className="absolute left-[calc(var(--n)/2)] top-2 h-[calc(100%-1rem)] w-px origin-top bg-ink/15"
            />
            {content.steps.map((step, i) => (
              <li
                key={step.title}
                className="relative grid grid-cols-[var(--n)_minmax(0,1fr)] gap-x-5"
              >
                <span
                  data-node
                  className="relative z-10 grid h-[var(--n)] w-[var(--n)] place-items-center rounded-full bg-primary text-sm tabular-nums text-on-primary"
                >
                  {pad.format(i + 1)}
                </span>
                <div data-step-copy>
                  <h3
                    className={cx(
                      "text-[clamp(1.125rem,0.8rem_+_0.6vw,1.5rem)] font-medium text-ink",
                      isBn && "leading-[1.5]",
                    )}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={cx(
                      "mt-1 max-w-[38ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.0625rem)] text-ink/65",
                      isBn ? "leading-[1.7]" : "leading-relaxed",
                    )}
                  >
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <p
            data-promise
            className="mt-10 inline-flex items-center gap-3 rounded-pill bg-surface px-5 py-3 text-sm text-ink shadow-soft"
          >
            <FiClock aria-hidden="true" className="h-4 w-4 text-primary" />
            {content.promise}
          </p>

          <div className="mt-8 flex items-center gap-4">
            <p className="text-sm font-medium text-ink">{content.socialLabel}</p>
            <ul className="flex gap-2">
              {content.social.map((s) => {
                const Icon = SOCIAL_ICONS[s.id] || FiFacebook;
                return (
                  <li key={s.id} data-social>
                    <div data-magnet>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-surface text-ink transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      >
                        <Icon className="h-5 w-5" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Right: the form */}
        <ContactForm content={form} whatsapp={whatsapp} lang={lang} />
      </div>
    </section>
  );
}

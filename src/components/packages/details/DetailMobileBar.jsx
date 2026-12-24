"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, registerGsapPlugins } from "@/lib/gsap";
import { cx } from "@/lib/ui";
import { useIsoLayoutEffect } from "@/components/shared/motion-kit";
import { Cta } from "@/components/packages/shared";

/* Phones and tablets only: price and Book now once you scroll past the hero. */
export default function DetailMobileBar({ item, common, lang }) {
  const [show, setShow] = useState(false);
  const flags = useRef({ hero: true, booking: false, footer: false });
  const nf = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US");

  useIsoLayoutEffect(() => {
    registerGsapPlugins();
    const f = flags.current;
    const sync = () => setShow(!f.hero && !f.booking && !f.footer);

    const ctx = gsap.context(() => {
      const watch = (selector, key, start, end) => {
        const el = document.querySelector(selector);
        if (!el) {
          f[key] = false;
          return;
        }
        ScrollTrigger.create({
          trigger: el,
          start,
          end,
          onToggle: (self) => {
            f[key] = self.isActive;
            sync();
          },
        });
      };
      watch("#pd-hero", "hero", "top 100%", "bottom 40%");
      watch("#pd-booking", "booking", "top 85%", "bottom top");
      watch("#site-footer", "footer", "top 95%", "bottom top");
    });
    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cx(
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-card backdrop-blur-md transition-transform duration-500 ease-[var(--ease-smooth-out)] lg:hidden",
        show ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <p className="min-w-0 leading-tight">
          <span className="block text-xs text-ink/55">{common.from}</span>
          <span className="text-lg font-medium tabular-nums text-ink">
            {common.currency}
            {nf.format(item.price)}
          </span>
        </p>
        <div className="w-[min(60%,15rem)]">
          <Cta href={`/${lang}/contact`} text={common.bookNow} className="w-full" />
        </div>
      </div>
    </div>
  );
}

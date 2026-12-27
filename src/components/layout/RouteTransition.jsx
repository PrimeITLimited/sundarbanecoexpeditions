"use client";

import { useEffect, useLayoutEffect, useRef, useTransition } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const LOGO = "/brand/logo-emblem.webp";
const COVER_SEC = 0.5;
const LAG_SEC = 0.07;
const REVEAL_SEC = 0.55;
const PUSH_EARLY = 0.08;
const MIN_HOLD = 200;
const MAX_WAIT = 8000;

const TEXT = {
  en: {
    start: "Loading page",
    done: "Page loaded",
    wait1: "Loading\u2026",
    wait2: "Still working on it\u2026",
  },
  bn: {
    start: "পেজ লোড হচ্ছে",
    done: "পেজ লোড হয়েছে",
    wait1: "লোড হচ্ছে\u2026",
    wait2: "আরেকটু সময় লাগছে\u2026",
  },
};

export function navigateWithTransition(href) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("route:go", { detail: { href } }));
}

function edgePath({ base, amp, waves, phase }) {
  const W = 1440;
  const H = 120;
  const steps = 72;
  let d = `M0,${H} L0,${base}`;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    d += ` L${(t * W).toFixed(1)},${(base + Math.sin(t * Math.PI * 2 * waves + phase) * amp).toFixed(1)}`;
  }
  return `${d} L${W},${H} Z`;
}

function WaveEdge({ d, flip, dur, dir }) {
  return (
    <div
      data-edge
      data-dur={dur}
      data-dir={dir}
      className="relative h-[var(--rt-wave)] shrink-0 overflow-hidden"
    >
      <div data-flow className="absolute inset-y-0 left-0 flex w-[200%]">
        {[0, 1].map((k) => (
          <svg
            key={k}
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className={cx("h-full w-1/2", flip && "-scale-y-100")}
          >
            <path d={d} fill="currentColor" />
          </svg>
        ))}
      </div>
    </div>
  );
}

function Layer({ id, tone, top, bottom }) {
  return (
    <div
      data-layer={id}
      className={cx("absolute inset-x-0 top-0 flex flex-col will-change-transform", tone)}
      style={{ height: "calc(100svh + var(--rt-wave) * 2)", transform: "translateY(100svh)" }}
    >
      <WaveEdge {...top} />
      <div className="min-h-0 flex-1 bg-current" />
      <WaveEdge {...bottom} flip />
    </div>
  );
}

const A_TOP = { d: edgePath({ base: 54, amp: 15, waves: 3, phase: 0 }), dur: 3.4, dir: 1 };
const A_BOT = { d: edgePath({ base: 54, amp: 13, waves: 2, phase: 1.4 }), dur: 3.8, dir: -1 };
const B_TOP = { d: edgePath({ base: 58, amp: 12, waves: 4, phase: 2.2 }), dur: 2.8, dir: -1 };
const B_BOT = { d: edgePath({ base: 58, amp: 14, waves: 3, phase: 0.6 }), dur: 3.1, dir: 1 };

export default function RouteTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const rootRef = useRef(null);
  const api = useRef({});
  const busyRef = useRef(false);
  const waitRef = useRef(null);
  const sawPending = useRef(false);
  const pathRef = useRef(pathname);

  const resumed = useRef(
    typeof window !== "undefined" && window.__routeCoverActive === true,
  );

  useEffect(() => {
    if (isPending) {
      sawPending.current = true;
      return;
    }
    if (sawPending.current && waitRef.current) {
      sawPending.current = false;
      waitRef.current();
    }
  }, [isPending]);

  useEffect(() => {
    const prev = pathRef.current;
    pathRef.current = pathname;
    if (prev === pathname) return;
    if (waitRef.current) {
      waitRef.current();
      return;
    }
    if (!busyRef.current) api.current.flash?.();
  }, [pathname]);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = (s) => root.querySelector(s);
    const qa = (s) => gsap.utils.toArray(s, root);

    const layerA = q('[data-layer="a"]');
    const layerB = q('[data-layer="b"]');
    const fade = q("[data-fade]");
    const center = q("[data-center]");
    const arc = q("[data-arc]");
    const lbl = q("[data-lbl]");
    const bar = q("[data-bar]");
    const edges = qa("[data-edge]");
    const flows = qa("[data-flow]");
    const sr = document.getElementById("route-transition-status");

    let alive = true;
    let barTl = null;
    const timers = [];

    const text = () => TEXT[document.documentElement.lang === "bn" ? "bn" : "en"];
    const say = (msg) => {
      if (sr) sr.textContent = msg;
    };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const finished = (t) =>
      new Promise((resolve) => t.eventCallback("onComplete", resolve));
    const geo = () => {
      const vh = window.innerHeight;
      const W = edges[0].offsetHeight;
      return { vh, W, covered: -W, gone: -(vh + 2 * W) };
    };

    gsap.set(root, { autoAlpha: 0, pointerEvents: "none" });
    gsap.set([layerA, layerB], { y: window.innerHeight });
    gsap.set([center, fade, lbl], { opacity: 0 });
    gsap.set(bar, { scaleX: 0, autoAlpha: 0 });

    const flowTweens = flows.map((el) => {
      const edge = el.parentElement;
      const dir = Number(edge.dataset.dir);
      return gsap.fromTo(
        el,
        { xPercent: dir > 0 ? 0 : -50 },
        {
          xPercent: dir > 0 ? -50 : 0,
          duration: Number(edge.dataset.dur),
          ease: "none",
          repeat: -1,
          paused: true,
        },
      );
    });
    const spin = gsap.to(arc, {
      rotation: 360,
      svgOrigin: "50 50",
      duration: 1.1,
      ease: "none",
      repeat: -1,
      paused: true,
    });

    const stop = (e) => e.preventDefault();
    const stopKeys = (e) => {
      if (e.target?.closest?.("input,textarea,select")) return;
      if ([" ", "PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
      }
    };
    let locked = false;
    const lock = () => {
      if (locked) return;
      locked = true;
      window.addEventListener("wheel", stop, { passive: false });
      window.addEventListener("touchmove", stop, { passive: false });
      window.addEventListener("keydown", stopKeys);
    };
    const unlock = () => {
      if (!locked) return;
      locked = false;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stopKeys);
    };

    const barStart = () => {
      barTl?.kill();
      gsap.killTweensOf(bar);
      gsap.set(bar, { scaleX: 0, autoAlpha: 1 });
      barTl = gsap
        .timeline()
        .to(bar, { scaleX: 0.35, duration: 0.6, ease: "power2.out" })
        .to(bar, { scaleX: 0.92, duration: 7, ease: "power1.out" });
    };
    const barDone = () => {
      barTl?.kill();
      barTl = null;
      gsap.to(bar, { scaleX: 1, duration: 0.25, ease: "power2.out" });
      gsap.to(bar, { autoAlpha: 0, duration: 0.35, delay: 0.3 });
    };

    const release = () => {
      unlock();
      window.__siteLoading = false;
      window.dispatchEvent(new Event("site:ready"));
    };

    const showLabel = (msg) => {
      lbl.textContent = msg;
      gsap.fromTo(lbl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 });
    };

    const backToIdle = () => {
      gsap.set(root, { autoAlpha: 0, pointerEvents: "none" });
      flowTweens.forEach((t) => t.pause());
      spin.pause();
      gsap.set([layerA, layerB], { y: window.innerHeight });
      gsap.set([center, fade, lbl], { opacity: 0 });
      window.__routeCoverActive = false;
      busyRef.current = false;
      say(text().done);
    };

    const reveal = () =>
      new Promise((resolve) => {
        const g = geo();
        spin.pause();
        barDone();
        const tl = gsap.timeline({ onComplete: resolve });
        if (reduced()) {
          tl.add(release, 0).to(fade, { opacity: 0, duration: 0.3 }, 0);
        } else {
          tl.to(center, { opacity: 0, scale: 1.2, duration: 0.25, ease: "power2.in" }, 0)
            .add(release, 0.12)
            .to(layerB, { y: g.gone, duration: REVEAL_SEC, ease: "power3.inOut" }, 0.05)
            .to(layerA, { y: g.gone, duration: REVEAL_SEC, ease: "power3.inOut" }, 0.05 + LAG_SEC + 0.03);
        }
      });

    const begin = async (target) => {
      busyRef.current = true;
      window.__siteLoading = true;
      lock();
      router.prefetch?.(target);
      say(text().start);

      const g = geo();
      gsap.set(root, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set([layerA, layerB], { y: g.vh });
      barStart();

      let waitPromise = null;
      const push = () => {
        window.__routeCoverActive = true;
        sawPending.current = false;
        waitPromise = new Promise((res) => {
          waitRef.current = () => {
            waitRef.current = null;
            res();
          };
        });
        startTransition(() => router.push(target));
      };

      const cover = gsap.timeline();
      if (reduced()) {
        cover.to(fade, { opacity: 1, duration: 0.2, ease: "power1.out" }, 0).add(push, 0.12);
      } else {
        flowTweens.forEach((t) => t.play());
        cover
          .to(layerA, { y: g.covered, duration: COVER_SEC, ease: "power3.inOut" }, 0)
          .to(layerB, { y: g.covered, duration: COVER_SEC, ease: "power3.inOut" }, LAG_SEC)
          .fromTo(
            center,
            { opacity: 0, scale: 0.7 },
            { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)" },
            COVER_SEC - 0.1,
          )
          .add(push, COVER_SEC + LAG_SEC - PUSH_EARLY);
      }

      await finished(cover);
      if (!alive) return;
      const t0 = performance.now();
      spin.play();
      timers.push(gsap.delayedCall(0.7, () => showLabel(text().wait1)));
      timers.push(gsap.delayedCall(4, () => showLabel(text().wait2)));

      await Promise.race([waitPromise, sleep(MAX_WAIT)]);
      timers.forEach((t) => t.kill());
      if (!alive) return;
      await sleep(Math.max(0, MIN_HOLD - (performance.now() - t0)));
      if (!alive) return;

      await reveal();
      if (!alive) return;
      backToIdle();
    };

    api.current.flash = () => {
      gsap.set(root, { autoAlpha: 1, pointerEvents: "none" });
      barStart();
      gsap.delayedCall(0.25, () => {
        barDone();
        gsap.delayedCall(0.7, () => {
          if (!busyRef.current) gsap.set(root, { autoAlpha: 0 });
        });
      });
    };

    const targetOf = (href) => {
      let url;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return null;
      }
      if (url.origin !== window.location.origin) return null;
      if (url.pathname === window.location.pathname) return null;
      if (/^\/(api|_next)\b/.test(url.pathname)) return null;
      if (/\.[a-z0-9]{2,6}$/i.test(url.pathname)) return null;
      return url.pathname + url.search + url.hash;
    };

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target?.closest?.("a[href]");
      if (!a) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download") || a.hasAttribute("data-no-transition")) return;
      if ((a.getAttribute("rel") || "").includes("external")) return;

      const target = targetOf(a.getAttribute("href"));
      if (!target) return;
      if (window.__siteLoading === true && !busyRef.current) return;

      e.preventDefault();
      if (busyRef.current) return;
      begin(target);
    };

    const onGo = (e) => {
      const target = targetOf(e.detail?.href || "");
      if (!target || busyRef.current) return;
      begin(target);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("route:go", onGo);

    if (resumed.current) {
      resumed.current = false;
      busyRef.current = true;
      const g = geo();
      lock();
      gsap.set(root, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set([layerA, layerB], { y: g.covered });
      gsap.set(center, { opacity: 1, scale: 1 });
      gsap.set(bar, { scaleX: 0.9, autoAlpha: 1 });
      flowTweens.forEach((t) => t.play());
      spin.play();
      (async () => {
        await sleep(MIN_HOLD);
        if (!alive) return;
        await reveal();
        if (!alive) return;
        backToIdle();
      })();
    }

    return () => {
      alive = false;
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("route:go", onGo);
      timers.forEach((t) => t.kill());
      flowTweens.forEach((t) => t.kill());
      spin.kill();
      barTl?.kill();
      unlock();
    };
  }, []);

  return (
    <>
      <p id="route-transition-status" role="status" aria-live="polite" className="sr-only" />

      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[900] overflow-hidden"
        style={{ "--rt-wave": "clamp(3.5rem, 11svh, 7.5rem)", visibility: "hidden", opacity: 0 }}
      >
        <Layer id="a" tone="text-primary" top={A_TOP} bottom={A_BOT} />
        <Layer id="b" tone="text-ink" top={B_TOP} bottom={B_BOT} />

        <div data-fade className="absolute inset-0 bg-ink" style={{ opacity: 0 }} />

        <div data-center className="absolute inset-0 grid place-items-center" style={{ opacity: 0 }}>
          <div className="flex flex-col items-center gap-[clamp(1rem,3svh,1.75rem)]">
            <div className="relative size-[clamp(5.5rem,15svh,7.5rem)]">
              <svg
                viewBox="0 0 100 100"
                className="absolute -inset-[16%] h-[132%] w-[132%] overflow-visible"
                fill="none"
              >
                <circle cx="50" cy="50" r="48" className="stroke-on-dark/20" strokeWidth="1" />
                <circle
                  data-arc
                  cx="50"
                  cy="50"
                  r="48"
                  className="stroke-accent"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="0.28 0.72"
                />
              </svg>
              <div className="size-full rounded-full bg-surface p-[3%] shadow-card">
                <Image
                  src={LOGO}
                  alt=""
                  width={800}
                  height={800}
                  className="size-full object-contain"
                />
              </div>
            </div>
            <p
              data-lbl
              className="h-6 text-sm uppercase tracking-[0.14em] text-on-dark/80 [&:lang(bn)]:tracking-normal"
              style={{ opacity: 0 }}
            />
          </div>
        </div>

        <div
          data-bar
          className="absolute inset-x-0 top-0 z-30 h-[3px] origin-left bg-accent"
          style={{ transform: "scaleX(0)", opacity: 0 }}
        />
      </div>
    </>
  );
}

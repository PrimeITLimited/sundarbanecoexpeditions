"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { cx } from "@/lib/ui";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ---------------- tuning ---------------- */
const LOGO = "/brand/logo-emblem.webp";
const MIN_FILL = 2.3; // seconds for the water to reach 90%
const MAX_WAIT = 8000; // never wait longer than this for the page (ms)
const HARD_STOP = 13000; // last-resort release (ms)

const TEXT = {
  en: {
    loading: "Preparing your journey",
    ready: "Welcome aboard",
    sr: "Loading Sundarbans Eco Expeditions",
    done: "Ready",
  },
  bn: {
    loading: "আপনার যাত্রা প্রস্তুত হচ্ছে",
    ready: "স্বাগতম",
    sr: "Sundarbans Eco Expeditions লোড হচ্ছে",
    done: "প্রস্তুত",
  },
};

/* ---------------- geometry (SVG units; the emblem is 640 wide) ---------------- */
const C = 320; // centre
const R_DISC = 318;
const RING_R = 338;
const TICK_R = 358;
const ORBIT_R = 398;
const VIEW = "-100 -100 840 840";
const VIEW_W = 840;
const START_Y = 670; // water level when empty (below the disc)
const TRAVEL = 690; // distance to the top (above the disc)

function wave({ amp, period, from, to, phase = 0, step = 10 }) {
  let d = "";
  for (let x = from; x <= to; x += step) {
    const y = Math.sin(((x - from) / period) * Math.PI * 2 + phase) * amp;
    d += `${d ? "L" : "M"}${x},${y.toFixed(2)}`;
  }
  return d;
}

/* Whole periods wide, so shifting by 640 (two periods) loops without a seam. */
const X0 = -160;
const X1 = 1440;
const LINE_A = wave({ amp: 12, period: 320, from: X0, to: X1 });
const LINE_B = wave({ amp: 9, period: 320, from: X0, to: X1, phase: 1.7 });
const FILL_A = `${LINE_A}L${X1},900L${X0},900Z`;
const SHEEN_A = `${LINE_A}L${X1},70L${X0},70Z`;

function bgWave({ base, amp, waves, phase }) {
  const W = 1440;
  const H = 200;
  const steps = 96;
  let d = `M0,${H} L0,${base}`;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    d += ` L${(t * W).toFixed(1)},${(base + Math.sin(t * Math.PI * 2 * waves + phase) * amp).toFixed(1)}`;
  }
  return `${d} L${W},${H} Z`;
}

const BG = [
  { d: bgWave({ base: 80, amp: 14, waves: 2, phase: 0 }), tone: "text-primary/25", dur: 38, dir: 1 },
  { d: bgWave({ base: 108, amp: 12, waves: 3, phase: 1.6 }), tone: "text-primary/45", dur: 27, dir: -1 },
  { d: bgWave({ base: 140, amp: 9, waves: 2, phase: 3.1 }), tone: "text-primary/70", dur: 19, dir: 1 },
];

/* ---------------- component ---------------- */
export default function SiteLoader() {
  preload(LOGO, { as: "image", fetchPriority: "high" });

  const uid = useId().replace(/:/g, "");
  const ids = {
    disc: `${uid}d`,
    water: `${uid}w`,
    tick: `${uid}t`,
    sheen: `${uid}s`,
    ghost: `${uid}g`,
  };

  const rootRef = useRef(null);

  /* Only the very first document load plays this. Client-side remounts
     (for example switching language) skip it. */
  const [done, setDone] = useState(
    () => typeof window !== "undefined" && window.__siteBooted === true,
  );

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (done || !root) return;

    window.__siteBooted = true;
    window.__siteLoading = true;

    const q = (s) => root.querySelector(s);
    const qa = (s) => gsap.utils.toArray(s, root);

    const veil = q("[data-veil]");
    const glow = q("[data-glow]");
    const bgStack = q("[data-bgstack]");
    const bgWaves = qa("[data-bgwave]");
    const medal = q("[data-medal]");
    const disc = q("[data-disc]");
    const ghost = q("[data-ghost]");
    const levels = qa("[data-level]");
    const flowsA = qa("[data-flow-a]");
    const flowsB = qa("[data-flow-b]");
    const ringA = q("[data-ring-a]");
    const ringB = q("[data-ring-b]");
    const ticks = q("[data-ticks]");
    const prog = q("[data-prog]");
    const spark = q("[data-spark]");
    const dots = qa("[data-dot]");
    const orbit = q("[data-orbit]");
    const wings = qa("[data-wing]");
    const pulse = q("[data-pulse]");
    const pctWrap = q("[data-pct-wrap]");
    const pctLine = q("[data-pct-line]");
    const pctEl = q("[data-pct]");
    const lblLoading = q("[data-lbl-loading]");
    const lblReady = q("[data-lbl-ready]");
    const irisRing = q("[data-iris-ring]");
    const sr = q("[data-sr]");

    let cancelled = false;
    let released = false;
    let lastN = -1;
    let fmt = new Intl.NumberFormat("en-US");
    let setLevel = () => {};
    let setSpark = () => {};
    const state = { p: 0 };

    const ctx = gsap.context(() => {}, root);
    const add = (fn) => ctx.add(fn);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const finished = (t) =>
      new Promise((resolve) => t.eventCallback("onComplete", resolve));
    const text = () => TEXT[document.documentElement.lang === "bn" ? "bn" : "en"];

    /* ---- keep the page from scrolling while it loads ---- */
    const stop = (e) => e.preventDefault();
    const stopKeys = (e) => {
      if (e.target?.closest?.("input,textarea,select")) return;
      if ([" ", "PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    window.addEventListener("keydown", stopKeys);
    let locked = true;
    const unlock = () => {
      if (!locked) return;
      locked = false;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stopKeys);
    };

    /* ---- release the page (its own intros start now) ---- */
    const release = () => {
      if (released) return;
      released = true;
      window.__siteLoading = false;
      window.dispatchEvent(new Event("site:ready"));
    };
    const finish = () => {
      unlock();
      root.style.display = "none";
      setDone(true);
    };
    const hard = setTimeout(() => {
      cancelled = true;
      release();
      finish();
    }, HARD_STOP);
    const end = () => {
      clearTimeout(hard);
      release();
      finish();
    };

    /* ---- readiness: logo decoded, window loaded, fonts ready ---- */
    const logoReady = new Promise((resolve) => {
      const img = new Image();
      img.onerror = resolve;
      img.src = LOGO;
      img.decode ? img.decode().then(resolve, resolve) : (img.onload = resolve);
    });
    const ready = (() => {
      const loaded =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise((r) => window.addEventListener("load", r, { once: true }));
      const fonts = document.fonts?.ready ?? Promise.resolve();
      return Promise.race([Promise.all([loaded, fonts]), sleep(MAX_WAIT)]);
    })();

    /* ---- text (language is read late, once <html lang> is set) ---- */
    const prepareText = () => {
      const bn = document.documentElement.lang === "bn";
      const t = text();
      fmt = new Intl.NumberFormat(bn ? "bn-BD" : "en-US");
      lblLoading.textContent = t.loading;
      lblReady.textContent = t.ready;
      sr.textContent = t.sr;
      pctEl.textContent = fmt.format(Math.round(state.p * 100));
    };

    /* ---- one frame of progress ---- */
    const apply = () => {
      const p = state.p;
      setLevel(START_Y - p * TRAVEL);
      setSpark(p * 360);
      prog.setAttribute("stroke-dashoffset", String(1 - p));
      const n = Math.round(p * 100);
      if (n !== lastN) {
        lastN = n;
        pctEl.textContent = fmt.format(n);
      }
    };

    /* ---- starting positions (identical to the server HTML) ---- */
    const init = () => {
      gsap.set(levels, { y: START_Y });
      gsap.set([spark, orbit], { rotation: 0, svgOrigin: `${C} ${C}` });
      gsap.set(disc, { scale: 0.82, svgOrigin: `${C} ${C}` });
      gsap.set(dots, { scale: 0 });
      gsap.set(bgStack, { yPercent: 40 });
      gsap.set(pctWrap, { y: 18 });
      gsap.set(flowsA, { x: 0 });
      gsap.set(flowsB, { x: -640 });
      setLevel = gsap.quickSetter(levels, "y", "px");
      setSpark = gsap.quickSetter(spark, "rotation", "deg");
      prog.setAttribute("stroke-dashoffset", "1");
    };

    /* ================= reduced motion: calm, static, short ================= */
    if (reduced()) {
      add(() => {
        init();
        gsap.set(levels, { y: START_Y - TRAVEL });
        gsap.set([ringA, ringB], { strokeDashoffset: 0 });
        gsap.set([disc, ticks, glow, bgStack], { opacity: 1 });
        gsap.set(disc, { scale: 1 });
        gsap.set(bgStack, { yPercent: 0 });
        gsap.set(ghost, { opacity: 0 });
        gsap.set(pctWrap, { opacity: 1, y: 0 });
        gsap.set(pctLine, { display: "none" });
      });
      prepareText();
      prog.setAttribute("stroke-dashoffset", "0");
      (async () => {
        await Promise.race([ready, sleep(1600)]);
        if (cancelled) return;
        await finished(
          add(() => gsap.to(root, { opacity: 0, duration: 0.45, ease: "power1.out" })),
        );
        if (cancelled) return;
        sr.textContent = text().done;
        end();
      })();
      return () => {
        cancelled = true;
        clearTimeout(hard);
        unlock();
        ctx.revert();
        setTimeout(() => {
          if (!rootRef.current) release();
        }, 60);
      };
    }

    /* ================= the full sequence ================= */
    add(init);

    // Things that keep moving the whole time
    add(() => {
      gsap.to(medal, { y: -7, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(glow, { scale: 1.12, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(flowsA, { x: -640, duration: 3.4, ease: "none", repeat: -1 });
      gsap.fromTo(flowsB, { x: -640 }, { x: 0, duration: 4.6, ease: "none", repeat: -1 });
      gsap.to(orbit, { rotation: 360, duration: 18, ease: "none", repeat: -1 });
      gsap.to(wings, {
        scaleY: 0.3,
        duration: 0.32,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        transformOrigin: "50% 100%",
        stagger: 0.12,
      });
      bgWaves.forEach((el) => {
        const dir = Number(el.dataset.dir);
        gsap.fromTo(
          el,
          { xPercent: dir > 0 ? 0 : -50 },
          {
            xPercent: dir > 0 ? -50 : 0,
            duration: Number(el.dataset.dur),
            ease: "none",
            repeat: -1,
          },
        );
      });
    });

    const exit = () => {
      const r = medal.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const startR = ((r.width * R_DISC) / VIEW_W) * 0.985;
      const maxR =
        Math.hypot(
          Math.max(cx, window.innerWidth - cx),
          Math.max(cy, window.innerHeight - cy),
        ) + 60;

      veil.style.setProperty("--cx", `${cx}px`);
      veil.style.setProperty("--cy", `${cy}px`);
      veil.style.setProperty("--r", `${startR}px`);
      irisRing.style.left = `${cx}px`;
      irisRing.style.top = `${cy}px`;

      const R = { r: startR };
      const tl = gsap.timeline();

      tl.to(lblLoading, { yPercent: -110, opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
        .fromTo(
          lblReady,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.45, ease: EASE.out },
          0.1,
        )
        .fromTo(
          pulse,
          { opacity: 0.8, scale: 1, svgOrigin: `${C} ${C}` },
          { opacity: 0, scale: 1.4, duration: 1, ease: "power2.out" },
          0,
        )
        .to(medal, { scale: 1.05, duration: 0.45, ease: "back.out(2)" }, 0.05)
        .to(pctWrap, { opacity: 0, y: 24, duration: 0.45, ease: "power2.in" }, 0.85)
        .add(() => {
          unlock();
          requestAnimationFrame(release); // the page's own intros start as the hole opens
        }, 0.9)
        .to(irisRing, { opacity: 1, duration: 0.15 }, 0.9)
        .to(
          R,
          {
            r: maxR,
            duration: 1.2,
            ease: "power3.inOut",
            onUpdate: () => {
              veil.style.setProperty("--r", `${R.r}px`);
              const d = `${R.r * 2}px`;
              irisRing.style.width = d;
              irisRing.style.height = d;
            },
          },
          0.9,
        )
        .to(medal, { scale: 1.55, opacity: 0, duration: 1, ease: "power2.in" }, 0.95)
        .to(glow, { opacity: 0, duration: 0.6 }, 0.9)
        .to(irisRing, { opacity: 0, duration: 0.5 }, 1.6);
      return tl;
    };

    (async () => {
      /* 1. the seal appears */
      const intro = add(() => {
        const tl = gsap.timeline({ defaults: { ease: EASE.out } });
        tl.to(glow, { opacity: 1, duration: 1.4, ease: "power2.out" }, 0)
          .to(bgStack, { opacity: 1, yPercent: 0, duration: 1.4, ease: "power3.out" }, 0.1)
          .to(ringA, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" }, 0.1)
          .to(ringB, { strokeDashoffset: 0, duration: 1.7, ease: "power2.inOut" }, 0.2)
          .to(disc, { opacity: 1, scale: 1, duration: 0.9, ease: "back.out(1.3)" }, 0.25)
          .to(ghost, { opacity: 0.1, duration: 0.8 }, 0.5)
          .to(ticks, { opacity: 1, duration: 0.8 }, 0.5)
          .add(prepareText, 0.6)
          .to(dots, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.4)", stagger: 0.1 }, 0.7)
          .to(pctWrap, { opacity: 1, y: 0, duration: 0.6 }, 0.8)
          .to(spark, { opacity: 1, duration: 0.4 }, 0.9)
          .to(orbit, { opacity: 1, duration: 0.8 }, 1.0);
        return tl;
      });
      await finished(intro);
      await Promise.race([logoReady, sleep(2500)]);
      if (cancelled) return;

      /* 2. the water rises to 90% */
      await finished(
        add(() =>
          gsap.to(state, { p: 0.9, duration: MIN_FILL, ease: "power1.inOut", onUpdate: apply }),
        ),
      );
      if (cancelled) return;

      /* 3. creep slowly while the page finishes loading */
      const creep = add(() =>
        gsap.to(state, { p: 0.97, duration: 9, ease: "sine.out", onUpdate: apply }),
      );
      await ready;
      creep.kill();
      if (cancelled) return;

      /* 4. fill to the brim */
      await finished(
        add(() =>
          gsap.to(state, { p: 1, duration: 0.8, ease: "power2.inOut", onUpdate: apply }),
        ),
      );
      if (cancelled) return;

      /* 5. welcome aboard, the opening grows, the page appears */
      await finished(add(exit));
      if (cancelled) return;
      sr.textContent = text().done;
      end();
    })();

    return () => {
      cancelled = true;
      clearTimeout(hard);
      unlock();
      ctx.revert();
      // If this really unmounted (not a StrictMode re-run), never leave the page gated.
      setTimeout(() => {
        if (!rootRef.current) release();
      }, 60);
    };
  }, [done]);

  if (done) return null;

  const dotAt = [
    [C, C - RING_R],
    [C + RING_R, C],
    [C, C + RING_R],
    [C - RING_R, C],
  ];

  return (
    <>
      {/* Runs before anything hydrates, so the page knows to wait. */}
      <script dangerouslySetInnerHTML={{ __html: "window.__siteLoading=true;" }} />
      <noscript>
        <style>{".site-loader{display:none!important}"}</style>
      </noscript>

      <div
        ref={rootRef}
        className="site-loader fixed inset-0 z-[1000] overflow-hidden text-on-dark"
        aria-busy="true"
      >
        <p data-sr role="status" className="sr-only" />

        {/* Dark screen: the exit opens a round hole in it */}
        <div data-veil className="site-loader__veil absolute inset-0 overflow-hidden bg-ink">
          <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
            <div
              data-glow
              className="h-[70svh] w-[70svh] rounded-full bg-primary/25 blur-3xl"
              style={{ opacity: 0 }}
            />
          </div>

          <div
            data-bgstack
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(7rem,24svh,15rem)] overflow-hidden"
            style={{ opacity: 0 }}
          >
            {BG.map((w, i) => (
              <div
                key={i}
                data-bgwave
                data-dir={w.dir}
                data-dur={w.dur}
                className="absolute inset-y-0 left-0 flex w-[200%]"
              >
                {[0, 1].map((k) => (
                  <svg
                    key={k}
                    viewBox="0 0 1440 200"
                    preserveAspectRatio="none"
                    className={cx("h-full w-1/2", w.tone)}
                  >
                    <path d={w.d} fill="currentColor" />
                  </svg>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Medallion + progress */}
        <div className="relative flex h-full flex-col items-center justify-center px-4">
          <div data-medal className="relative w-[min(70svh,94vw,42rem)]">
            <svg viewBox={VIEW} className="block h-auto w-full overflow-visible" aria-hidden="true">
              <defs>
                <clipPath id={ids.disc}>
                  <circle cx={C} cy={C} r={R_DISC} />
                </clipPath>

                {/* The rising water: this shape decides how much of the emblem is in colour */}
                <mask id={ids.water} maskUnits="userSpaceOnUse" x="-100" y="-100" width="840" height="840">
                  <g data-level transform={`translate(0 ${START_Y})`}>
                    <g data-flow-a>
                      <path d={FILL_A} fill="#fff" />
                    </g>
                  </g>
                </mask>

                {/* Lights the tick marks up to the current progress */}
                <mask id={ids.tick} maskUnits="userSpaceOnUse" x="-100" y="-100" width="840" height="840">
                  <circle
                    data-prog
                    cx={C}
                    cy={C}
                    r={TICK_R}
                    fill="none"
                    stroke="#fff"
                    strokeWidth="40"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />
                </mask>

                <linearGradient id={ids.sheen} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="70">
                  <stop offset="0" style={{ stopColor: "var(--color-accent)", stopOpacity: 0.45 }} />
                  <stop offset="1" style={{ stopColor: "var(--color-accent)", stopOpacity: 0 }} />
                </linearGradient>

                <filter id={ids.ghost}>
                  <feColorMatrix type="saturate" values="0" />
                </filter>
              </defs>

              {/* Rings and ticks, drawn from 12 o'clock */}
              <g transform={`rotate(-90 ${C} ${C})`}>
                <circle
                  data-ring-a
                  cx={C}
                  cy={C}
                  r={RING_R}
                  fill="none"
                  className="stroke-accent"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
                <circle
                  data-ring-b
                  cx={C}
                  cy={C}
                  r={RING_R + 9}
                  fill="none"
                  className="stroke-on-dark/30"
                  strokeWidth="1"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="-1"
                />
                <g data-ticks style={{ opacity: 0 }}>
                  <circle
                    cx={C}
                    cy={C}
                    r={TICK_R}
                    fill="none"
                    className="stroke-on-dark/25"
                    strokeWidth="12"
                    pathLength="240"
                    strokeDasharray="0.22 1.78"
                  />
                  <circle
                    cx={C}
                    cy={C}
                    r={TICK_R}
                    fill="none"
                    className="stroke-accent"
                    strokeWidth="12"
                    pathLength="240"
                    strokeDasharray="0.22 1.78"
                    mask={`url(#${ids.tick})`}
                  />
                </g>
              </g>

              {/* The pulse that fires when loading completes */}
              <circle
                data-pulse
                cx={C}
                cy={C}
                r={RING_R}
                fill="none"
                className="stroke-accent"
                strokeWidth="2"
                style={{ opacity: 0 }}
              />

              {/* Compass dots */}
              {dotAt.map(([x, y], i) => (
                <circle
                  key={i}
                  data-dot
                  cx={x}
                  cy={y}
                  r="6"
                  className="fill-accent"
                  style={{ opacity: 0 }}
                />
              ))}

              {/* Disc, ghost emblem, and the coloured emblem revealed by the water */}
              <circle data-disc cx={C} cy={C} r={R_DISC} className="fill-surface" style={{ opacity: 0 }} />
              <image
                data-ghost
                href={LOGO}
                x="0"
                y="0"
                width="640"
                height="640"
                filter={`url(#${ids.ghost})`}
                style={{ opacity: 0 }}
              />
              <image
                href={LOGO}
                x="0"
                y="0"
                width="640"
                height="640"
                mask={`url(#${ids.water})`}
              />

              {/* Water surface: gold wave line and a soft sheen under it */}
              <g clipPath={`url(#${ids.disc})`}>
                <g data-level transform={`translate(0 ${START_Y})`}>
                  <g data-flow-b>
                    <path
                      d={LINE_B}
                      fill="none"
                      className="stroke-accent"
                      strokeWidth="2"
                      opacity="0.35"
                      transform="translate(0 10)"
                    />
                  </g>
                  <g data-flow-a>
                    <path d={SHEEN_A} fill={`url(#${ids.sheen})`} />
                    <path
                      d={LINE_A}
                      fill="none"
                      className="stroke-accent"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                  </g>
                </g>
              </g>

              {/* Spark that leads the progress around the ticks */}
              <g data-spark style={{ opacity: 0 }}>
                <circle cx={C} cy={C - TICK_R} r="11" className="fill-accent/30" />
                <circle cx={C} cy={C - TICK_R} r="5" className="fill-accent" />
              </g>

              {/* Two birds circling the seal */}
              <g data-orbit style={{ opacity: 0 }}>
                {[0, 160].map((deg) => (
                  <g key={deg} transform={`rotate(${deg} ${C} ${C})`}>
                    <g transform={`translate(${C} ${C - ORBIT_R})`}>
                      <path
                        data-wing
                        d="M-13 3Q-6.5 -8 0 0Q6.5 -8 13 3"
                        fill="none"
                        className="stroke-accent"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                ))}
              </g>
            </svg>
          </div>

          <div
            data-pct-wrap
            className="mt-[clamp(0.75rem,2.6svh,1.75rem)] flex flex-col items-center gap-2"
            style={{ opacity: 0 }}
          >
            <p
              data-pct-line
              aria-hidden="true"
              className="flex items-baseline gap-1 text-[clamp(2.25rem,6.2svh,4rem)] font-light leading-none tabular-nums"
            >
              <span data-pct>0</span>
              <span className="text-[0.45em] text-accent">%</span>
            </p>
            <p
              aria-hidden="true"
              className="grid h-6 place-items-center overflow-hidden text-sm uppercase tracking-[0.14em] text-on-dark/70 [&:lang(bn)]:tracking-normal"
            >
              <span data-lbl-loading className="col-start-1 row-start-1" />
              <span
                data-lbl-ready
                className="col-start-1 row-start-1 text-accent"
                style={{ opacity: 0 }}
              />
            </p>
          </div>
        </div>

        {/* Thin gold edge that rides the opening */}
        <div
          data-iris-ring
          aria-hidden="true"
          className="pointer-events-none fixed rounded-full border-2 border-accent"
          style={{
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            opacity: 0,
            transform: "translate(-50%, -50%)",
          }}
        />
      </div>
    </>
  );
}

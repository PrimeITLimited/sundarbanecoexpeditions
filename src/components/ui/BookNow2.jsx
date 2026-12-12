// this one is not used, but it contains a good animation in the button. 

"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FiArrowRight } from "react-icons/fi";

gsap.registerPlugin(useGSAP);

// Your theme tokens. The hex values are only used if a token is missing.
const PRIMARY = "var(--color-primary, #1677ff)";
const INK = "var(--color-ink, #0b0b0b)";

// Liquid blobs: x/y offset from the cursor, size, how fast it follows,
// and how far and fast it drifts on its own
const BLOBS = [
  { x: 0, y: 0, r: 26, pull: 0.1, drift: 3, speed: 1.3 },
  { x: 27, y: 9, r: 18, pull: 0.065, drift: 8, speed: -1.7 },
  { x: -25, y: -7, r: 19, pull: 0.05, drift: 9, speed: 1.1 },
  { x: 46, y: -12, r: 10, pull: 0.035, drift: 11, speed: 2.1 },
  { x: -45, y: 13, r: 11, pull: 0.028, drift: 11, speed: -1.4 },
  { x: 6, y: -22, r: 8, pull: 0.055, drift: 13, speed: 2.6 },
];
const EDGE = 0.421875; // field strength at the surface of a blob

// Draws merging, glossy blobs. It only runs while there is ink to show.
function createInk(canvas, host) {
  const ctx = canvas.getContext("2d");
  const drops = BLOBS.map((b) => ({ ...b, px: 0, py: 0, vx: 0, vy: 0, s: 0, vs: 0 }));
  const target = { x: 0, y: 0 };
  let on = false;
  let running = false;
  let burst = 0;
  let image = null;
  let color = [11, 11, 11];

  // Turns the ink token (hex, rgb, oklch...) into plain RGB numbers
  const readColor = () => {
    const probe = document.createElement("canvas").getContext("2d");
    probe.fillStyle = getComputedStyle(canvas).color;
    probe.fillRect(0, 0, 1, 1);
    color = probe.getImageData(0, 0, 1, 1).data;
  };

  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(host.offsetWidth * dpr);
    const h = Math.round(host.offsetHeight * dpr);
    if (!image || image.width !== w || image.height !== h) {
      canvas.width = w;
      canvas.height = h;
      image = ctx.createImageData(w, h);
    }
    const data = image.data;
    data.fill(0);

    const live = drops.filter((d) => d.s > 0.5);
    let left = w, top = h, right = 0, bottom = 0;
    for (const d of live) {
      left = Math.min(left, Math.floor((d.px - d.s * 2) * dpr));
      top = Math.min(top, Math.floor((d.py - d.s * 2) * dpr));
      right = Math.max(right, Math.ceil((d.px + d.s * 2) * dpr));
      bottom = Math.max(bottom, Math.ceil((d.py + d.s * 2) * dpr));
    }

    for (let j = Math.max(0, top); j < Math.min(h, bottom); j++) {
      for (let i = Math.max(0, left); i < Math.min(w, right); i++) {
        let f = 0, gx = 0, gy = 0;
        for (const d of live) {
          const dx = i / dpr - d.px;
          const dy = j / dpr - d.py;
          const reach = d.s * d.s * 4;
          const q = 1 - (dx * dx + dy * dy) / reach;
          if (q <= 0) continue;
          f += q * q * q;
          gx -= (6 * q * q * dx) / reach;
          gy -= (6 * q * q * dy) / reach;
        }

        const slope = Math.hypot(gx, gy) || 1e-6;
        const alpha = ((f - EDGE) / slope) * dpr + 0.5; // smooth edge
        if (alpha <= 0) continue;

        // Fake a rounded surface: steep at the rim, flat in the middle
        const rim = 1 - Math.min(1, Math.max(0, (f - EDGE) / 0.55));
        const ox = -gx / slope;
        const oy = -gy / slope;
        const tilt = rim * 0.92;
        const nz = Math.sqrt(1 - tilt * tilt);
        const light = ox * tilt * -0.4 + oy * tilt * -0.56 + nz * 0.73;
        const gloss = Math.pow(Math.max(0, light), 30) * 190;
        const back = Math.pow(Math.max(0, ox * 0.5 + oy * 0.86), 3) * rim * 70;

        // Thin oil-film colours that shift around the rim
        const hue = Math.atan2(oy, ox) * 1.5 + (i + j) / (34 * dpr);
        const film = rim * rim * rim * 85;

        const p = (j * w + i) * 4;
        data[p] = color[0] + gloss + back * 0.6 + film * (0.5 + 0.5 * Math.cos(hue));
        data[p + 1] = color[1] + gloss + back * 0.8 + film * (0.5 + 0.5 * Math.cos(hue - 2.1));
        data[p + 2] = color[2] + gloss + back + film * (0.5 + 0.5 * Math.cos(hue - 4.2));
        data[p + 3] = Math.min(1, alpha) * 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  };

  const tick = (time, delta) => {
    const steps = Math.min(4, Math.max(1, Math.round(delta / 16.7)));
    let visible = on;

    for (let n = 0; n < steps; n++) {
      burst *= 0.93;
      drops.forEach((d, i) => {
        const angle = time * d.speed + i * 2;
        const tx = target.x + d.x * (1 + burst) + Math.cos(angle) * d.drift;
        const ty = target.y + d.y * (1 + burst) + Math.sin(angle * 1.3) * d.drift * 0.6;
        // Springs, so the liquid overshoots and wobbles
        d.vx = (d.vx + (tx - d.px) * d.pull) * 0.76;
        d.vy = (d.vy + (ty - d.py) * d.pull) * 0.76;
        d.px += d.vx;
        d.py += d.vy;
        d.vs = (d.vs + ((on ? d.r : 0) - d.s) * (on ? d.pull + 0.03 : 0.07)) * (on ? 0.78 : 0.6);
        d.s = Math.max(0, d.s + d.vs);
      });
    }

    visible = visible || drops.some((d) => d.s > 0.5);
    draw();
    if (!visible) stop();
  };

  const stop = () => {
    gsap.ticker.remove(tick);
    running = false;
  };

  return {
    move: (x, y) => Object.assign(target, { x, y }),
    show(x, y) {
      Object.assign(target, { x, y });
      if (!running) {
        readColor();
        drops.forEach((d) => Object.assign(d, { px: x, py: y, vx: 0, vy: 0, s: 0, vs: 0 }));
        gsap.ticker.add(tick);
        running = true;
      }
      on = true;
    },
    hide: () => (on = false),
    splash: () => (burst = 1.1),
    destroy: stop,
  };
}

// Splits by visible character, so emoji and scripts like Bangla stay intact
const splitText = (text) =>
  Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (part) => part.segment
  );

export default function BookNowButton({
  text = "Book now",
  href,
  className = "",
  duration = 0.8,
  ease = "expo.inOut",
  icon: Icon = FiArrowRight,
  type = "button",
  ...props
}) {
  const root = useRef(null);
  const box = useRef(null);
  const label = useRef(null);
  const canvas = useRef(null);

  useGSAP(
    () => {
      const el = root.current;
      const select = gsap.utils.selector(root);
      // Box moves right by the label's full width
      const boxX = () => label.current.offsetWidth;

      // Label moves left so its spacing ends up mirrored
      const labelX = () => {
        const s = getComputedStyle(label.current);
        return -(
          box.current.offsetWidth +
          parseFloat(s.paddingLeft) -
          parseFloat(s.paddingRight)
        );
      };

      // ---- Slide, stretch, arrow and letters ---------------------------
      const tl = gsap
        .timeline({ paused: true, defaults: { duration, ease } })
        .to(box.current, { x: boxX, force3D: true }, 0)
        .to(label.current, { x: labelX, force3D: true }, 0)
        .to(
          box.current,
          {
            keyframes: { scaleX: [1, 1.3, 1], easeEach: "sine.inOut" },
            duration,
            ease: "none",
          },
          0
        )
        .to(
          select("[data-arrow]"),
          { xPercent: 250, duration: duration * 0.8, ease: "back.inOut(1.6)" },
          duration * 0.15
        )
        .to(
          select("[data-letter]"),
          {
            yPercent: -100,
            duration: duration * 0.6,
            ease: "power4.inOut",
            stagger: { amount: duration * 0.35 },
          },
          duration * 0.1
        );

      const ink = createInk(canvas.current, el);

      const point = (event) => {
        const rect = el.getBoundingClientRect();
        return [event.clientX - rect.left, event.clientY - rect.top];
      };

      // ---- Events -------------------------------------------------------
      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let hover = false;
      let focus = false;

      const update = () => {
        const active = hover || focus;
        if (motion.matches) tl.pause().progress(active ? 1 : 0);
        else if (active) tl.play();
        else tl.reverse();
      };

      const listeners = {
        pointerenter: (e) => {
          hover = true;
          update();
          if (!motion.matches) ink.show(...point(e));
        },
        pointermove: (e) => ink.move(...point(e)),
        pointerdown: () => ink.splash(),
        pointerleave: () => {
          hover = false;
          update();
          ink.hide();
        },
        pointercancel: () => {
          hover = false;
          update();
          ink.hide();
        },
        focus: () => {
          focus = el.matches(":focus-visible");
          update();
          if (focus && !hover && !motion.matches) {
            ink.show(el.offsetWidth / 2, el.offsetHeight / 2);
          }
        },
        blur: () => {
          focus = false;
          update();
          if (!hover) ink.hide();
        },
      };

      Object.entries(listeners).forEach(([name, fn]) =>
        el.addEventListener(name, fn)
      );

      // Re-measure when the size changes (web fonts, breakpoints, new text)
      const observer = new ResizeObserver(() => {
        const progress = tl.progress();
        tl.progress(0).invalidate().progress(progress);
      });
      observer.observe(label.current);
      observer.observe(box.current);

      return () => {
        observer.disconnect();
        ink.destroy();
        Object.entries(listeners).forEach(([name, fn]) =>
          el.removeEventListener(name, fn)
        );
      };
    },
    {
      scope: root,
      dependencies: [duration, ease, text, Boolean(href)],
      revertOnUpdate: true,
    }
  );

  const Component = href ? Link : "button";

  return (
    <Component
      {...props}
      {...(href ? { href } : { type })}
      ref={root}
      style={{ backgroundColor: PRIMARY, ...props.style }}
      className={`relative isolate inline-flex cursor-pointer select-none rounded-[18px] p-1.5 text-white outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#1677ff)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 ${className}`}
    >
      {/* Ink layer: above the blue, below the content */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
      >
        <canvas
          ref={canvas}
          className="absolute inset-0 size-full"
          style={{ color: INK }}
        />
      </span>

      <span className="flex items-center">
        <span
          ref={box}
          aria-hidden="true"
          className="relative z-10 flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-white text-[var(--color-ink,#0b0b0b)]"
        >
          <span data-arrow className="relative block">
            <Icon className="block size-6" />
            {/* Second arrow waits outside the box, on the left */}
            <Icon className="absolute right-[250%] top-0 size-6" />
          </span>
        </span>
        <span
          ref={label}
          className="whitespace-nowrap pl-14 pr-5 text-lg font-semibold"
        >
          <span className="sr-only">{text}</span>
          <span aria-hidden="true" className="flex">
            {splitText(text).map((letter, i) => (
              <span
                key={i}
                className="relative block h-[1.4em] overflow-hidden whitespace-pre leading-[1.4]"
              >
                <span data-letter className="relative block">
                  {letter}
                  <span className="absolute left-0 top-full">{letter}</span>
                </span>
              </span>
            ))}
          </span>
        </span>
      </span>
    </Component>
  );
}

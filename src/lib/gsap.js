import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function registerGsapPlugins() {
  if (typeof window === "undefined" || registered) return gsap;

  gsap.registerPlugin(ScrollTrigger);
  registered = true;
  return gsap;
}

export function deferGsap(callback) {
  let animations = [];
  let triggers = [];
  let cancelled = false;
  const timer = window.setTimeout(() => {
    if (cancelled) return;

    const existingAnimations = new Set(
      gsap.globalTimeline.getChildren(true, true, true),
    );
    const existingTriggers = new Set(ScrollTrigger.getAll());

    callback();

    animations = gsap.globalTimeline
      .getChildren(true, true, true)
      .filter((animation) => !existingAnimations.has(animation));
    triggers = ScrollTrigger.getAll().filter(
      (trigger) => !existingTriggers.has(trigger),
    );
  }, 0);

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    triggers.forEach((trigger) => trigger.kill());
    animations.forEach((animation) => animation.revert());
  };
}

export { gsap, ScrollTrigger };

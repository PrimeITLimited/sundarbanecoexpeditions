import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function registerGsapPlugins() {
  if (typeof window === "undefined" || registered) return gsap;

  gsap.registerPlugin(ScrollTrigger);
  registered = true;
  return gsap;
}

/**
 * Defers GSAP setup by one macrotask inside an isolated, scoped gsap.context().
 *
 * Unlike diffing global ScrollTrigger.getAll() / globalTimeline, this guarantees
 * every tween, delayedCall, and ScrollTrigger created inside `callback` (even
 * nested gsap.delayedCall callbacks such as dimFill) is owned by this context
 * and reverted cleanly on unmount without ever touching other routes' triggers.
 */
export function deferGsap(callback, scope) {
  let innerCtx = null;
  let cancelled = false;

  const timer = window.setTimeout(() => {
    if (cancelled) return;
    if (scope && !scope.isConnected) return;

    innerCtx = gsap.context(() => {
      callback();
    }, scope);
  }, 0);

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    innerCtx?.revert();
    innerCtx = null;
  };
}

/**
 * Creates a one-shot ScrollTrigger timeline without GSAP's synchronous
 * `once: true` self-kill inside `ScrollTrigger.refresh()`.
 *
 * In GSAP 3.15.1, `self.refresh()` iterates backwards over earlier unrefreshed
 * triggers (`while (i-- > 0)`) and only decrements `i` by 1 if a trigger is
 * spliced out. When multiple unrefreshed `once: true` timeline triggers sit
 * above the current scroll position (e.g. during client-side navigation or
 * back/forward scroll restore), nested `refresh(0, 1)` calls kill several
 * triggers synchronously, leaving `_triggers[i]` undefined and crashing with:
 * `TypeError: Cannot read properties of undefined (reading 'end')`.
 *
 * Deferring `self.kill(false, true)` to a macrotask preserves exact one-shot
 * behavior while keeping `_triggers` intact throughout every refresh loop.
 */
export function createOnceScrollTimeline(trigger, start = "top 80%") {
  let killTimer = null;
  let killed = false;

  const clearKillTimer = () => {
    if (killTimer !== null) {
      window.clearTimeout(killTimer);
      killTimer = null;
    }
  };

  const scheduleKill = (self) => {
    if (killed || killTimer !== null) return;
    killTimer = window.setTimeout(() => {
      killTimer = null;
      if (!killed) {
        self.kill(false, true);
      }
    }, 0);
  };

  return gsap.timeline({
    scrollTrigger: {
      trigger,
      start,
      toggleActions: "play none none none",
      onEnter: scheduleKill,
      onLeave: scheduleKill,
      onKill: () => {
        killed = true;
        clearKillTimer();
      },
    },
  });
}

export { gsap, ScrollTrigger };

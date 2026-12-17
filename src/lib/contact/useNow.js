"use client";

import { useMemo, useSyncExternalStore } from "react";

function createNowStore(intervalMs) {
  let now = null;
  const listeners = new Set();

  const update = () => {
    now = new Date();
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    update();

    const id = setInterval(update, intervalMs);
    const onVisible = () => {
      if (!document.hidden) update();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      listeners.delete(listener);
    };
  };

  return {
    subscribe,
    getSnapshot: () => now,
  };
}

const getServerSnapshot = () => null;

/* null on the server and first render (no hydration mismatch), then ticks. */
export function useNow(intervalMs = 1000) {
  const store = useMemo(() => createNowStore(intervalMs), [intervalMs]);
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );
}

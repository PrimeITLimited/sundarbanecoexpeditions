/* The loader sets window.__siteLoading = true in the very first HTML,
   and releases it (event "site:ready") when the page is revealed. */

export function isSiteLoading() {
  return typeof window !== "undefined" && window.__siteLoading === true;
}

/* Runs fn now, or when the loader has finished. Returns an unsubscribe function. */
export function whenSiteReady(fn) {
  if (!isSiteLoading()) {
    fn();
    return () => {};
  }
  const handler = () => fn();
  window.addEventListener("site:ready", handler, { once: true });
  return () => window.removeEventListener("site:ready", handler);
}

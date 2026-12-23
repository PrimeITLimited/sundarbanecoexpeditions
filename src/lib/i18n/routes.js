export function localizeHref(lang, href) {
  if (!href) return href;
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("//") ||
    href.startsWith("#")
  ) {
    return href;
  }

  if (href === "/") return `/${lang}`;
  return `/${lang}${href.startsWith("/") ? href : `/${href}`}`;
}

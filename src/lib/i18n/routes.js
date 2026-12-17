import { getDictionary } from "./get-dictionary";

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

export async function getNavbarData(lang) {
  const dictionary = await getDictionary(lang);
  if (!dictionary) return null;

  const navbar = dictionary.navbar;
  return {
    logo: {
      ...navbar.logo,
      href: localizeHref(lang, "/"),
    },
    menu: navbar.menu.map((item) => ({
      ...item,
      href: localizeHref(lang, item.href),
      ...(item.children
        ? {
            children: item.children.map((child) => ({
              ...child,
              href: localizeHref(lang, child.href),
            })),
          }
        : {}),
    })),
    help: {
      ...navbar.help,
      href: localizeHref(lang, navbar.help.href),
    },
    login: {
      ...navbar.login,
      href: localizeHref(lang, navbar.login.href),
    },
  };
}

import { getDictionary } from "@/lib/i18n/get-dictionary";
import { localizeHref } from "@/lib/i18n/routes";
import { getSiteSettings } from "./get-site-settings";

export async function getNavbarData(lang) {
  const [dictionary, settings] = await Promise.all([
    getDictionary(lang),
    getSiteSettings(lang),
  ]);
  if (!dictionary) return null;

  const navbar = dictionary.navbar;
  return {
    logo: {
      name: settings.brand.name,
      tagline: settings.brand.tagline,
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
      label: navbar.help.label,
      phone: settings.contact.phone.display,
      href: settings.contact.phone.href,
    },
    login: {
      ...navbar.login,
      href: localizeHref(lang, navbar.login.href),
    },
  };
}

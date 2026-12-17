import { locales } from "@/lib/i18n/config";

export default function sitemap() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/about",
    "/services",
    "/destinations",
    "/packages",
    "/visa",
    "/pages",
    "/contact",
    "/login",
  ];

  return locales.flatMap((lang) =>
    routes.map((route) => ({
      url: `${siteUrl}/${lang}${route}`,
      alternates: {
        languages: {
          en: `${siteUrl}/en${route}`,
          bn: `${siteUrl}/bn${route}`,
        },
      },
    })),
  );
}

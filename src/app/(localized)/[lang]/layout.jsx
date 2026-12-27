import "../../globals.css";
import "lenis/dist/lenis.css";
import { Anton, Playfair_Display, Poppins } from "next/font/google";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import SmoothScroll from "@/components/layout/SmoothScroll";
import BackToTop from "@/components/layout/BackToTop";
import FloatingContactButtons from "@/components/layout/FloatingContactButtons";
import SiteLoader from "@/components/layout/SiteLoader";
import RouteTransition from "@/components/layout/RouteTransition";
import { isSupportedLocale, locales } from "@/lib/i18n/config";
import Footer from "@/components/layout/Footer";
import { getNavbarData, getSiteSettings } from "@/lib/api";
import { getDictionary } from "@/lib/i18n/get-dictionary";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-playfair",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};

  return {
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    title: "Sundarban Tour & Travels",
    description:
      "Explore the beauty of Sundarban with our guided tours and travel packages.",
    alternates: {
      canonical: `/${lang}`,
      languages: {
        en: "/en",
        bn: "/bn",
      },
    },
  };
}

async function LocaleLayoutContent({ children, lang }) {
  const [navbarData, dictionary, settings] = await Promise.all([
    getNavbarData(lang),
    getDictionary(lang),
    getSiteSettings(lang),
  ]);

  const footerLabels = dictionary.footer.infoLabels;
  const footerContent = {
    ...dictionary.footer,
    info: [
      { label: footerLabels.openDaily, lines: [{ text: settings.schedule.hours }] },
      { label: footerLabels.openDays, lines: [{ text: settings.schedule.days }] },
      {
        label: footerLabels.callUs,
        lines: [{ text: settings.contact.phone.display, href: settings.contact.phone.href }],
      },
      {
        label: footerLabels.email,
        lines: [{ text: settings.contact.email.address, href: settings.contact.email.href }],
      },
    ],
    places: {
      label: dictionary.footer.places.label,
      items: [settings.office.addressLines],
    },
    social: settings.social.map((s) => ({
      id: s.id,
      label: s.label,
      href: s.href,
    })),
  };

  const whatsappChannel = {
    id: "whatsapp",
    label: dictionary.contact.hero.channelLabels.whatsapp,
    value: dictionary.contact.hero.channelLabels.whatsappValue,
    href: settings.contact.whatsapp.href,
  };

  return (
    <>
      <Navbar navbarData={navbarData} />
      {children}
      <Footer content={footerContent} lang={lang} />
      <BackToTop whatsapp={whatsappChannel} />
      {/* <FloatingContactButtons
        call={{
          id: "call",
          label: dictionary.contact.hero.channelLabels.call,
          value: settings.contact.phone.display,
          href: settings.contact.phone.href,
        }}
        whatsapp={whatsappChannel}
      /> */}
    </>
  );
}

export default async function LocaleLayout({ children, params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${poppins.variable} ${playfair.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteLoader />
        <Suspense fallback={null}>
          <RouteTransition />
        </Suspense>
        <SmoothScroll>
          <Suspense fallback={null}>
            <LocaleLayoutContent lang={lang}>{children}</LocaleLayoutContent>
          </Suspense>
        </SmoothScroll>
      </body>
    </html>
  );
}

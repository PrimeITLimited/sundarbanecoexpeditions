import "../../globals.css";
import "lenis/dist/lenis.css";
import { Anton, Playfair_Display, Poppins } from "next/font/google";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import SmoothScroll from "@/components/layout/SmoothScroll";
import BackToTop from "@/components/layout/BackToTop";
import FloatingContactButtons from "@/components/layout/FloatingContactButtons";
import { isSupportedLocale, locales } from "@/lib/i18n/config";
import { getNavbarData } from "@/lib/i18n/routes";
import Footer from "@/components/layout/Footer";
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
  const navbarData = await getNavbarData(lang);
  const dictionary = await getDictionary(lang);

  return (
    <>
      <Navbar navbarData={navbarData} />
      {children}
      <Footer content={dictionary.footer} lang={lang} />
      <BackToTop whatsapp={dictionary.contact.hero.channels.find((channel) => channel.id === "whatsapp")}/>
      {/* <FloatingContactButtons
        call={dictionary.contact.hero.channels.find(
          (channel) => channel.id === "call",
        )}
        whatsapp={dictionary.contact.hero.channels.find(
          (channel) => channel.id === "whatsapp",
        )}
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
        <SmoothScroll>
          <Suspense fallback={null}>
            <LocaleLayoutContent lang={lang}>{children}</LocaleLayoutContent>
          </Suspense>
        </SmoothScroll>
      </body>
    </html>
  );
}

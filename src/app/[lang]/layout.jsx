import "../globals.css";
import { Anton, Playfair_Display, Poppins } from "next/font/google";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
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
    alternates: {
      canonical: `/${lang}`,
      languages: {
        en: "/en",
        bn: "/bn",
      },
    },
  };
}

async function LocaleLayoutContent({ children, params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const navbarData = await getNavbarData(lang);
  const dictionary = await getDictionary(lang);

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(lang)};`,
        }}
      />
      <Navbar navbarData={navbarData} />
      {children}
      <Footer content={dictionary.footer} lang={lang} />
    </>
  );
}

export default function LocaleLayout({ children, params }) {
  return (
    <Suspense fallback={null}>
      <LocaleLayoutContent params={params}>{children}</LocaleLayoutContent>
    </Suspense>
  );
}

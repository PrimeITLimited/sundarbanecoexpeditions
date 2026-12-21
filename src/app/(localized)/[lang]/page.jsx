import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { Suspense } from "react";
import HeroSlider from "@/components/home/HeroSlider";
import IntroSection from "@/components/home/IntroSection";
import JourneySection from "@/components/home/JourneySection";
import PackagesSection from "@/components/home/PackagesSection";
import ReviewsSection from "@/components/home/ReviewsSection";
import TopPackagesSection from "@/components/home/TopPackagesSection";
import FaqSection from "@/components/shared/FaqSection";
import SectionDivider from "@/components/home/SectionDivider";

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "সুন্দরবনস হোম" : "Sundarbans Home",
    description:
      lang === "bn"
        ? "সুন্দরবন ভ্রমণ ও ভ্রমণ প্যাকেজ"
        : "Sundarban tours and travel packages",
  };
}

async function LocaleHomeContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  if (!dictionary) notFound();

  return (
    <main>
      <HeroSlider content={dictionary.hero} lang={lang} />
      <div className="h-5"></div>
      <SectionDivider
        label={dictionary.homeSections.intro}
        number={2}
        lang={lang}
      />
      <IntroSection content={dictionary.intro} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.journey}
        number={3}
        lang={lang}
      />
      <JourneySection content={dictionary.journey} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.topPackages}
        number={4}
        lang={lang}
      />
      <TopPackagesSection content={dictionary.topPackages} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.packages}
        number={5}
        lang={lang}
      />
      <PackagesSection content={dictionary.packages} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.reviews}
        number={6}
        lang={lang}
      />
      <ReviewsSection content={dictionary.reviews} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.faq}
        number={7}
        lang={lang}
      />
      <FaqSection content={dictionary.faq} lang={lang} />
    </main>
  );
}

export default function LocaleHome({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-ink" aria-label="Loading home page" />
      }
    >
      <LocaleHomeContent params={params} />
    </Suspense>
  );
}

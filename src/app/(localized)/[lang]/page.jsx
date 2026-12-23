import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/i18n/config";
import {
  getBookingOptions,
  getFAQs,
  getFeaturedGuide,
  getFeaturedPackages,
  getPackages,
  getReviews,
  getSiteSettings,
  getStatistics,
} from "@/lib/api";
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

  const [
    dictionary,
    allPackages,
    featuredPackages,
    reviews,
    homeFaqs,
    featuredGuide,
    statistics,
    bookingOptions,
    settings,
  ] = await Promise.all([
    getDictionary(lang),
    getPackages(lang),
    getFeaturedPackages(lang),
    getReviews(lang),
    getFAQs("home", lang),
    getFeaturedGuide(lang),
    getStatistics(lang),
    getBookingOptions(),
    getSiteSettings(lang),
  ]);
  if (!dictionary) notFound();

  const introContent = {
    ...dictionary.intro,
    rating: {
      value: statistics.intro.rating,
      label: dictionary.intro.rating.label,
    },
    stats: {
      title: dictionary.intro.stats.title,
      items: statistics.intro.tripsPlanned,
    },
  };

  const journeyContent = {
    ...dictionary.journey,
    guide: {
      name: featuredGuide.name,
      role: featuredGuide.role,
      rating: featuredGuide.rating,
      slots: dictionary.journey.guide.slots,
      slotsLeft: featuredGuide.slotsLeft,
      progress: featuredGuide.progress,
      image: featuredGuide.image,
    },
    card: {
      stats: statistics.journey.stats,
      tracking: statistics.journey.tracking,
    },
  };

  const topPackagesContent = {
    ...dictionary.topPackages,
    currency: settings.currency.symbol,
    items: featuredPackages.map((pkg) => ({
      ...pkg,
      stats: [
        {
          label: dictionary.topPackages.statsLabels.duration.label,
          value: pkg.days,
          unit: dictionary.topPackages.statsLabels.duration.unit,
        },
        {
          label: dictionary.topPackages.statsLabels.group.label,
          value: pkg.group,
          unit: dictionary.topPackages.statsLabels.group.unit,
        },
      ],
    })),
  };

  const packagesContent = {
    ...dictionary.packages,
    currency: settings.currency.symbol,
    items: allPackages.map((pkg) => ({
      ...pkg,
      category: pkg.homeCategory,
      description: pkg.homeDescription,
    })),
  };

  const reviewsContent = {
    ...dictionary.reviews,
    items: reviews,
  };

  const faqContent = {
    ...dictionary.faq,
    slotsLeft: statistics.availability.slotsLeft,
    progress: statistics.availability.progress,
    items: homeFaqs,
  };

  return (
    <main>
      <HeroSlider
        content={dictionary.hero}
        bookingOptions={bookingOptions}
        lang={lang}
      />
      <div className="h-5"></div>
      <SectionDivider
        label={dictionary.homeSections.intro}
        number={2}
        lang={lang}
      />
      <IntroSection content={introContent} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.journey}
        number={3}
        lang={lang}
      />
      <JourneySection content={journeyContent} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.topPackages}
        number={4}
        lang={lang}
      />
      <TopPackagesSection content={topPackagesContent} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.packages}
        number={5}
        lang={lang}
      />
      <PackagesSection content={packagesContent} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.reviews}
        number={6}
        lang={lang}
      />
      <ReviewsSection content={reviewsContent} lang={lang} />
      <SectionDivider
        label={dictionary.homeSections.faq}
        number={7}
        lang={lang}
      />
      <FaqSection content={faqContent} lang={lang} />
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

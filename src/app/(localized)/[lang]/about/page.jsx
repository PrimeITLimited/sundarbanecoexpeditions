import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import {
  getReviews,
  getSiteSettings,
  getStatistics,
  getTeamGuides,
} from "@/lib/api";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import AboutHero from "@/components/about/AboutHero";
import AboutStory from "@/components/about/AboutStory";
import AboutStats from "@/components/about/AboutStats";
import AboutValues from "@/components/about/AboutValues";
import AboutTeam from "@/components/about/AboutTeam";
import AboutProcess from "@/components/about/AboutProcess";
import AboutCta from "@/components/about/AboutCta";
import ReviewsSection from "@/components/home/ReviewsSection";

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "আমাদের সম্পর্কে | সুন্দরবনস" : "About us | Sundarbans",
    description:
      lang === "bn"
        ? "স্থানীয় গাইড আর ছোট দলের সঙ্গে সুন্দরবন ভ্রমণ, এবং আমাদের গল্প।"
        : "Small-group Sundarban journeys with local guides, and the story behind them.",
    alternates: {
      canonical: `/${lang}/about`,
      languages: { en: "/en/about", bn: "/bn/about" },
    },
  };
}

async function AboutPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const [dictionary, reviews, team, statistics, settings] = await Promise.all([
    getDictionary(lang),
    getReviews(lang),
    getTeamGuides(lang),
    getStatistics(lang),
    getSiteSettings(lang),
  ]);
  const about = dictionary?.about;
  if (!about) notFound();

  const storyContent = {
    ...about.story,
    rating: {
      value: statistics.intro.rating,
      label: about.story.rating.label,
    },
  };

  const statsContent = {
    ...about.stats,
    items: statistics.about.items,
  };

  const teamContent = {
    ...about.team,
    items: team,
  };

  const reviewsContent = {
    ...dictionary.reviews,
    items: reviews,
  };

  const ctaContent = {
    ...about.cta,
    phone: {
      text: settings.contact.phone.display,
      href: settings.contact.phone.href,
    },
  };

  return (
    <main>
      <AboutHero content={about.hero} lang={lang} />
      <AboutStory content={storyContent} lang={lang} />
      <AboutStats content={statsContent} lang={lang} />
      <AboutValues content={about.values} lang={lang} />
      <AboutTeam content={teamContent} lang={lang} />
      <AboutProcess content={about.process} lang={lang} />
      <ReviewsSection content={reviewsContent} lang={lang} />
      <AboutCta content={ctaContent} lang={lang} />
    </main>
  );
}

export default function AboutPage({ params }) {
  return (
    <Suspense fallback={null}>
      <AboutPageContent params={params} />
    </Suspense>
  );
}

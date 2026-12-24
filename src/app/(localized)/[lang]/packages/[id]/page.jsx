import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale, locales } from "@/lib/i18n/config";
import {
  getAllPackageIds,
  getFAQs,
  getPackageById,
  getRelatedPackages,
  getSiteSettings,
} from "@/lib/api";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { imageFor } from "@/components/packages/shared";
import { galleryOf } from "@/components/packages/details/helpers";
import DetailHero from "@/components/packages/details/DetailHero";
import DetailNav from "@/components/packages/details/DetailNav";
import DetailMobileBar from "@/components/packages/details/DetailMobileBar";
import DetailOverview from "@/components/packages/details/DetailOverview";
import DetailGallery from "@/components/packages/details/DetailGallery";
import DetailIncluded from "@/components/packages/details/DetailIncluded";
import DetailItinerary from "@/components/packages/details/DetailItinerary";
import DetailBestTime from "@/components/packages/details/DetailBestTime";
import DetailEssentials from "@/components/packages/details/DetailEssentials";
import DetailBooking from "@/components/packages/details/DetailBooking";
import DetailRelated from "@/components/packages/details/DetailRelated";
import FaqSection from "@/components/shared/FaqSection";

export const instant = false;

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

const clip = (text, max) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

const safeJson = (data) =>
  JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, "");

/* Every package in every language is built ahead of time. */
export async function generateStaticParams() {
  const ids = await getAllPackageIds();
  return locales.flatMap((lang) => ids.map((id) => ({ lang, id })));
}

export async function generateMetadata({ params }) {
  "use cache";
  const { lang, id } = await params;
  if (!isSupportedLocale(lang)) return {};

  const [item, settings] = await Promise.all([
    getPackageById(id, lang),
    getSiteSettings(lang),
  ]);
  if (!item) return {};

  const brand = settings.siteName;
  const title = item.seo?.title ?? `${item.name} | ${brand}`;
  const description = clip(
    item.seo?.description ?? `${item.short} ${item.description}`,
    158,
  );
  const path = `/${lang}/packages/${id}`;
  const cover = item.coverImage ?? imageFor(id);

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: `/en/packages/${id}`,
        bn: `/bn/packages/${id}`,
        "x-default": `/en/packages/${id}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: brand,
      title,
      description,
      url: path,
      locale: lang === "bn" ? "bn_BD" : "en_US",
      alternateLocale: [lang === "bn" ? "en_US" : "bn_BD"],
      images: [{ url: cover, alt: item.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [cover],
    },
  };
}

async function PackageDetailsPageContent({ params }) {
  const { lang, id } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const [dictionary, item, related, generalFaqs, settings] = await Promise.all([
    getDictionary(lang),
    getPackageById(id, lang),
    getRelatedPackages(id, lang, 3),
    getFAQs("details", lang),
    getSiteSettings(lang),
  ]);
  const p = dictionary?.packagesPage;
  if (!p || !item) notFound();

  const d = dictionary.details;
  const common = {
    ...p.common,
    currency: settings.currency.symbol,
    whatsapp: settings.contact.whatsapp.number,
  };

  const faq = {
    title: d.faq.title,
    text: d.faq.text,
    items: [
      ...(item.faq ?? []).map((f, i) => ({
        id: `${item.id}-${i}`,
        q: f.q,
        a: f.a,
      })),
      ...generalFaqs,
    ],
  };

  const url = `${SITE}/${lang}/packages/${item.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: d.breadcrumb.home, item: `${SITE}/${lang}` },
          { "@type": "ListItem", position: 2, name: d.breadcrumb.packages, item: `${SITE}/${lang}/packages` },
          { "@type": "ListItem", position: 3, name: item.name, item: url },
        ],
      },
      {
        "@type": "TouristTrip",
        name: item.name,
        description: item.description,
        url,
        inLanguage: lang,
        image: galleryOf(item).map((g) => `${SITE}${g.src}`),
        itinerary: {
          "@type": "ItemList",
          itemListElement: item.itinerary.map((day, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: day.title,
            description: day.text,
          })),
        },
        offers: {
          "@type": "Offer",
          price: String(item.price),
          priceCurrency: settings.currency.code,
          url,
        },
        provider: { "@type": "Organization", name: settings.siteName },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJson(jsonLd) }}
      />
      <main>
        <DetailHero
          item={item}
          content={d.hero}
          crumbs={d.breadcrumb}
          story={p.story}
          common={common}
          lang={lang}
        />
        {/* <DetailNav
          nav={d.nav}
          name={item.name}
          price={item.price}
          common={common}
          lang={lang}
        /> */}
        <DetailOverview
          item={item}
          content={d.overview}
          story={p.story}
          common={common}
          lang={lang}
        />
        <DetailGallery item={item} content={d.gallery} lang={lang} />
        <DetailIncluded
          item={item}
          content={d.included}
          story={p.story}
          lang={lang}
        />
        <DetailItinerary
          item={item}
          content={d.itinerary}
          story={p.story}
          lang={lang}
        />
        <DetailBestTime
          item={item}
          content={d.bestTime}
          story={p.story}
          lang={lang}
        />
        <DetailEssentials
          item={item}
          content={d.essentials}
          story={p.story}
          lang={lang}
        />
        <DetailBooking
          item={item}
          content={d.booking}
          common={common}
          lang={lang}
        />
        <DetailRelated
          items={related}
          content={d.related}
          common={common}
          story={p.story}
          lang={lang}
        />
        <FaqSection content={faq} lang={lang} id="packages-details-faq" />
      </main>
      <DetailMobileBar item={item} common={common} lang={lang} />
    </>
  );
}

export default function PackageDetailsPage({ params }) {
  return (
    <Suspense fallback={null}>
      <PackageDetailsPageContent params={params} />
    </Suspense>
  );
}

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getFAQs, getPackages, getSiteSettings } from "@/lib/api";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import PackagesHero from "@/components/packages/PackagesHero";
import PackagesCatalog from "@/components/packages/PackagesCatalog";
import PackagesFinder from "@/components/packages/PackagesFinder";
import PackagesCompare from "@/components/packages/PackagesCompare";
import PackagesPromise from "@/components/packages/PackagesPromise";
import PackagesCta from "@/components/packages/PackagesCta";
import FaqSection from "@/components/shared/FaqSection";

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "প্যাকেজ | গোফ্লাই" : "Packages | GoFly",
    description:
      lang === "bn"
        ? "সুন্দরবন, নদীপথ আর বিদেশ ভ্রমণের সব প্যাকেজ এক জায়গায়।"
        : "All our Sundarban, river and international packages in one place.",
    alternates: {
      canonical: `/${lang}/packages`,
      languages: { en: "/en/packages", bn: "/bn/packages" },
    },
  };
}

async function PackagesPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const [dictionary, items, packagesFaqs, settings] = await Promise.all([
    getDictionary(lang),
    getPackages(lang),
    getFAQs("packages", lang),
    getSiteSettings(lang),
  ]);
  const p = dictionary?.packagesPage;
  if (!p) notFound();

  const common = {
    ...p.common,
    currency: settings.currency.symbol,
    whatsapp: settings.contact.whatsapp.number,
  };

  const faqContent = {
    ...p.faq,
    items: packagesFaqs,
  };

  const ctaContent = {
    title: p.cta.title,
    text: p.cta.text,
    bigText: p.cta.bigText,
    cardTitle: p.cta.cardTitle,
    channels: [
      {
        id: "call",
        label: p.cta.channelLabels.call,
        value: settings.contact.phone.display,
        href: settings.contact.phone.href,
      },
      {
        id: "whatsapp",
        label: p.cta.channelLabels.whatsapp,
        value: p.cta.channelLabels.whatsappValue,
        href: settings.contact.whatsapp.href,
      },
      {
        id: "email",
        label: p.cta.channelLabels.email,
        value: settings.contact.email.address,
        href: settings.contact.email.href,
      },
    ],
  };

  return (
    <main>
      <PackagesHero content={p.hero} items={items} common={common} lang={lang} />
      <PackagesCatalog content={p.catalog} items={items} common={common} lang={lang} />
      <PackagesFinder content={p.finder} items={items} common={common} lang={lang} />
      <PackagesCompare content={p.compare} items={items} common={common} lang={lang} />
      <PackagesPromise content={p.promise} lang={lang} />
      <FaqSection content={faqContent} lang={lang} id="packages-faq" />
      <PackagesCta content={ctaContent} common={common} lang={lang} />
    </main>
  );
}

export default function PackagesPage({ params }) {
  return (
    <Suspense fallback={null}>
      <PackagesPageContent params={params} />
    </Suspense>
  );
}

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import PackagesHero from "@/components/packages/PackagesHero";
import PackagesFinder from "@/components/packages/PackagesFinder";
import PackageStory from "@/components/packages/PackageStory";
import PackagesCompare from "@/components/packages/PackagesCompare";
import PackagesPromise from "@/components/packages/PackagesPromise";
import PackagesCta from "@/components/packages/PackagesCta";
import ContactFaq from "@/components/contact/ContactFaq";

/* Background rhythm of the four stories; repeats if you add more packages. */
const TONES = ["light", "dark", "white", "light"];

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "প্যাকেজ | গোফ্লাই" : "Packages | GoFly",
    description:
      lang === "bn"
        ? "সুন্দরবন, নদীপথ আর বিদেশ ভ্রমণের প্যাকেজ, কী কী পাবেন তার পুরো বিবরণসহ।"
        : "Sundarban, river and international packages, with everything you get laid out day by day.",
    alternates: {
      canonical: `/${lang}/packages`,
      languages: { en: "/en/packages", bn: "/bn/packages" },
    },
  };
}

async function PackagesPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  const p = dictionary?.packagesPage;
  if (!p) notFound();

  return (
    <main>
      <PackagesHero content={p.hero} items={p.items} common={p.common} lang={lang} />
      <PackagesFinder content={p.finder} items={p.items} common={p.common} lang={lang} />
      {p.items.map((item, i) => (
        <PackageStory
          key={item.id}
          item={item}
          index={i}
          total={p.items.length}
          labels={p.story}
          common={p.common}
          tone={TONES[i % TONES.length]}
          flip={i % 2 === 1}
          lang={lang}
        />
      ))}
      <PackagesCompare content={p.compare} items={p.items} common={p.common} lang={lang} />
      <PackagesPromise content={p.promise} lang={lang} />
      <ContactFaq content={p.faq} lang={lang} />
      <PackagesCta content={p.cta} common={p.common} lang={lang} />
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

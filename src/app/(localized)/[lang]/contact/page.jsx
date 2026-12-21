import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import ContactHero from "@/components/contact/ContactHero";
import ContactMain from "@/components/contact/ContactMain";
import ContactLocation from "@/components/contact/ContactLocation";
import FaqSection from "@/components/shared/FaqSection";

export async function generateMetadata({ params }) {
  "use cache";
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "যোগাযোগ | গোফ্লাই" : "Contact | GoFly",
    description:
      lang === "bn"
        ? "আপনার সুন্দরবন ভ্রমণ নিয়ে আমাদের সঙ্গে কথা বলুন।"
        : "Tell us about your Sundarban trip and we will plan the rest.",
    alternates: {
      canonical: `/${lang}/contact`,
      languages: { en: "/en/contact", bn: "/bn/contact" },
    },
  };
}

async function ContactPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  const c = dictionary?.contact;
  if (!c) notFound();

  return (
    <main>
      <ContactHero
        content={c.hero}
        live={c.live}
        schedule={c.schedule}
        lang={lang}
      />
      <ContactMain
        content={c.main}
        form={c.form}
        whatsapp={c.whatsapp}
        lang={lang}
      />
      <ContactLocation
        content={c.location}
        live={c.live}
        schedule={c.schedule}
        lang={lang}
      />
      <FaqSection content={c.faq} lang={lang} id="contact-faq" />
    </main>
  );
}

export default function ContactPage({ params }) {
  return (
    <Suspense fallback={null}>
      <ContactPageContent params={params} />
    </Suspense>
  );
}

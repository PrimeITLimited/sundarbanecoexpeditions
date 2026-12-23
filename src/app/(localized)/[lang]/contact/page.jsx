import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getFAQs, getSiteSettings } from "@/lib/api";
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

  const [dictionary, contactFaqs, settings] = await Promise.all([
    getDictionary(lang),
    getFAQs("contact", lang),
    getSiteSettings(lang),
  ]);
  const c = dictionary?.contact;
  if (!c) notFound();

  const schedule = {
    timeZone: settings.schedule.timeZone,
    open: settings.schedule.open,
    close: settings.schedule.close,
    closedDays: settings.schedule.closedDays,
  };

  const heroContent = {
    breadcrumb: c.hero.breadcrumb,
    title: c.hero.title,
    text: c.hero.text,
    channels: [
      {
        id: "call",
        label: c.hero.channelLabels.call,
        value: settings.contact.phone.display,
        href: settings.contact.phone.href,
      },
      {
        id: "whatsapp",
        label: c.hero.channelLabels.whatsapp,
        value: c.hero.channelLabels.whatsappValue,
        href: settings.contact.whatsapp.href,
      },
      {
        id: "email",
        label: c.hero.channelLabels.email,
        value: settings.contact.email.address,
        href: settings.contact.email.href,
      },
    ],
  };

  const mainContent = {
    ...c.main,
    social: settings.social.filter((s) => s.id !== "whatsapp"),
  };

  const formContent = {
    ...c.form,
    error: {
      ...c.form.error,
      email: {
        text: settings.contact.email.address,
        href: settings.contact.email.href,
      },
    },
  };

  const locationContent = {
    ...c.location,
    address: {
      lines: settings.office.addressLines,
      mapQuery: settings.office.mapQuery,
    },
  };

  const faqContent = {
    ...c.faq,
    items: contactFaqs,
  };

  return (
    <main>
      <ContactHero
        content={heroContent}
        live={c.live}
        schedule={schedule}
        lang={lang}
      />
      <ContactMain
        content={mainContent}
        form={formContent}
        whatsapp={settings.contact.whatsapp.number}
        lang={lang}
      />
      <ContactLocation
        content={locationContent}
        live={c.live}
        schedule={schedule}
        lang={lang}
      />
      <FaqSection content={faqContent} lang={lang} id="contact-faq" />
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

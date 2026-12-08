import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/i18n/config";
import { Suspense } from "react";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) return {};
  return {
    title: lang === "bn" ? "গোফ্লাই হোম" : "GoFly Home",
    description:
      lang === "bn"
        ? "সুন্দরবন ভ্রমণ ও ভ্রমণ প্যাকেজ"
        : "Sundarban tours and travel packages",
  };
}

async function LocaleHomeContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Home
    </main>
  );
}

export default function LocaleHome({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen pt-32 text-center text-3xl font-bold">
          Loading...
        </main>
      }
    >
      <LocaleHomeContent params={params} />
    </Suspense>
  );
}

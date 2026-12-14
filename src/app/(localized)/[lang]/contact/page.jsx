import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";

async function ContactPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Contact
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

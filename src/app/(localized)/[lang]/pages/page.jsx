import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";

async function PagesPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Pages
    </main>
  );
}

export default function PagesPage({ params }) {
  return (
    <Suspense fallback={null}>
      <PagesPageContent params={params} />
    </Suspense>
  );
}

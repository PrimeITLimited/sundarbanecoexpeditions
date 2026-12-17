import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";

async function PackagesPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Packages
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

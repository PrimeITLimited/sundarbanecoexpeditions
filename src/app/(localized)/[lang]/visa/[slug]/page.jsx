import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";

export const instant = false;

async function VisaDetailsPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Visa Details
    </main>
  );
}

export default function VisaDetailsPage({ params }) {
  return (
    <Suspense fallback={null}>
      <VisaDetailsPageContent params={params} />
    </Suspense>
  );
}

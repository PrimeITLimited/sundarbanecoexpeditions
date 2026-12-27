import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";

export const instant = false;

async function DestinationDetailsPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Destination Details!
    </main>
  );
}

export default function DestinationDetailsPage({ params }) {
  return (
    <Suspense fallback={null}>
      <DestinationDetailsPageContent params={params} />
    </Suspense>
  );
}

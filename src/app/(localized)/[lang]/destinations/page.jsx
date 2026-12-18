"use client";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import BookNowButton from "@/components/ui/BookNowButton";

async function DestinationsPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Destinations <BookNowButton text="Book now" href="/book" /> 
    </main>
  );
}

export default function DestinationsPage({ params }) {
  return (
    <Suspense fallback={null}>
      <DestinationsPageContent params={params} />
    </Suspense>
  );
}

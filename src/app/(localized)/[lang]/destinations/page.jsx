"use client";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSupportedLocale } from "@/lib/i18n/config";
import BookNowButton from "@/components/ui/BookNowButton";
import ArrowButton, { ArrowControls } from "@/components/ui/ArrowControls";

async function DestinationsPageContent({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Destinations <BookNowButton text="Book now" href="/book" />
 
    <ArrowControls onPrev={() => console.log('clicked')} onNext={() => console.log('clicked')} prevLabel="Previous" nextLabel="Next" />
    <ArrowButton direction="next" label="Next" onClick={() => console.log('clicked')} />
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

import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/i18n/config";
import BookNowButton from "@/components/ui/BookNowButton";

export default async function DestinationsPage({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Destinations <BookNowButton text="Book now" href="/book" />
    </main>
  );
}

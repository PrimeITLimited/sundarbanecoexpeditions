import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/i18n/config";

export default async function ServicesPage({ params }) {
  const { lang } = await params;
  if (!isSupportedLocale(lang)) notFound();
  const language = lang === "bn" ? "Bangla" : "English";
  return (
    <main className="min-h-screen pt-32 text-center text-3xl font-bold">
      Hello from {language} Services
    </main>
  );
}

import { buildTelHref, buildWhatsAppHref, isValidPhoneNumber } from "@/lib/contact/links";
import { loadCollection } from "./client";
import { InvalidDataError } from "./errors";
import { pickTranslation, resolveLocale } from "./localization";

const RESOURCE = "site-settings";

export async function getSiteSettings(locale) {
  const lang = resolveLocale(locale);
  const data = await loadCollection(RESOURCE);
  if (!data?.contact || !data?.currency || !data?.office || !data?.schedule) {
    throw new InvalidDataError(RESOURCE, "Missing required site settings sections");
  }

  const brand = pickTranslation(data.brand, lang, RESOURCE);
  const office = pickTranslation(data.office, lang, RESOURCE);
  const scheduleCopy = pickTranslation(data.schedule, lang, RESOURCE);

  const phoneNumber = data.contact.phone.number;
  const phoneHref = buildTelHref(phoneNumber);
  const whatsappNumber = data.contact.whatsapp.number;
  const whatsappConfigured = isValidPhoneNumber(whatsappNumber);
  const whatsappHref = buildWhatsAppHref(whatsappNumber);

  const social = (data.social ?? []).map((item) => {
    const t = pickTranslation(item, lang, RESOURCE);
    const href = item.id === "whatsapp" ? whatsappHref : item.href;
    return {
      id: item.id,
      label: t.label,
      href,
    };
  });

  return {
    siteName: brand.siteName ?? data.siteName,
    brand: {
      name: brand.name,
      tagline: brand.tagline,
    },
    currency: {
      code: data.currency.code,
      symbol: data.currency.symbol,
    },
    contact: {
      phone: {
        display: data.contact.phone.display,
        number: phoneNumber,
        href: phoneHref,
        isConfigured: phoneHref !== null,
      },
      whatsapp: {
        display: data.contact.whatsapp.display,
        number: whatsappNumber,
        href: whatsappHref,
        isConfigured: whatsappConfigured,
      },
      email: {
        address: data.contact.email.address,
        href: data.contact.email.href,
      },
    },
    office: {
      addressLines: office.addressLines,
      mapQuery: data.office.mapQuery,
    },
    schedule: {
      timeZone: data.schedule.timeZone,
      open: data.schedule.open,
      close: data.schedule.close,
      closedDays: data.schedule.closedDays,
      hours: scheduleCopy.hours,
      days: scheduleCopy.days,
    },
    social,
  };
}

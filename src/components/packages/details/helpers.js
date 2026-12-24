import { imageFor } from "@/components/packages/shared";
import { buildWhatsAppHref } from "@/lib/contact/links";

export const waHref = (number, text) => buildWhatsAppHref(number, text);

/* The gallery slot, falling back to the cover photo so nothing breaks. */
export const galleryOf = (item) =>
  item.gallery?.length
    ? item.gallery
    : [
        {
          src: imageFor(item.id),
          alt: item.name,
          caption: "",
          ratio: "landscape",
        },
      ];

/* Photo for a given day: dayImages[i] if set, otherwise cycle the gallery. */
export const dayImageOf = (item, i) => {
  const g = galleryOf(item);
  const idx = item.dayImages?.[i];
  return g[typeof idx === "number" && g[idx] ? idx : i % g.length];
};

export const levelFor = (levels, value) =>
  levels.find((l) => value >= l.min) ?? levels[levels.length - 1];

export function monthLabels(locale, startMonth, count, style = "short") {
  const f = new Intl.DateTimeFormat(locale, { month: style, timeZone: "UTC" });
  return Array.from({ length: count }, (_, i) =>
    f.format(new Date(Date.UTC(2026, (startMonth - 1 + i) % 12, 1))),
  );
}

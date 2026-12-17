export const DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/* Bangladesh week order: Saturday first */
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

/* Day, hour, minute and second in a given time zone. */
export function zonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return {
    day: DAY_INDEX[get("weekday")],
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
  };
}

export function isOpenAt(parts, { open, close, closedDays }) {
  if (closedDays.includes(parts.day)) return false;
  const minutes = parts.hour * 60 + parts.minute;
  return minutes >= open * 60 && minutes < close * 60;
}

/* 9 -> "9:00 AM" / "সকাল ৯:০০" */
export function formatHour(hour, locale) {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(Date.UTC(2026, 0, 1, hour, 0)));
}

/* Names for Sunday..Saturday in the page language (2026-01-04 is a Sunday). */
export function weekdayNames(locale) {
  const format = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    timeZone: "UTC",
  });
  return Array.from({ length: 7 }, (_, i) =>
    format.format(new Date(Date.UTC(2026, 0, 4 + i))),
  );
}

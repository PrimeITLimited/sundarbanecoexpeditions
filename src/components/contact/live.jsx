"use client";

import { useMemo } from "react";
import { cx } from "@/lib/ui";
import { useNow } from "@/lib/contact/useNow";
import {
  WEEK_ORDER,
  formatHour,
  isOpenAt,
  weekdayNames,
  zonedParts,
} from "@/lib/contact/hours";

/* "Open now · closes 8:00 PM" with a pulsing dot. Updates by itself. */
export function LiveStatus({ schedule, labels, locale, className }) {
  const now = useNow(15000);
  const state = useMemo(() => {
    if (!now) return null;
    return isOpenAt(zonedParts(now, schedule.timeZone), schedule)
      ? "open"
      : "closed";
  }, [now, schedule]);

  const text =
    state === "open"
      ? labels.open.replace("{time}", formatHour(schedule.close, locale))
      : state === "closed"
        ? labels.closed.replace("{time}", formatHour(schedule.open, locale))
        : labels.loading;

  return (
    <p
      role="status"
      className={cx(
        "inline-flex items-center gap-3 rounded-pill bg-on-dark/10 px-4 py-2 text-sm text-on-dark backdrop-blur-md",
        className,
      )}
    >
      <span className="relative grid h-2.5 w-2.5 place-items-center">
        {state === "open" && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/70" />
        )}
        <span
          className={cx(
            "relative h-2.5 w-2.5 rounded-full",
            state === "open" ? "bg-accent" : "bg-on-dark/40",
          )}
        />
      </span>
      {text}
    </p>
  );
}

/* Ticking clock in the office time zone. */
export function LiveClock({ schedule, locale, label, className }) {
  const now = useNow(1000);
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        timeZone: schedule.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [locale, schedule.timeZone],
  );

  return (
    <p
      className={cx(
        "flex items-center gap-3 text-sm tabular-nums text-on-dark",
        className,
      )}
    >
      <span className="text-on-dark/60">{label}</span>
      <time suppressHydrationWarning>{now ? format.format(now) : "--:--:--"}</time>
    </p>
  );
}

/* Seven days, today highlighted live. */
export function HoursTable({ schedule, labels, locale }) {
  const now = useNow(30000);
  const names = useMemo(() => weekdayNames(locale), [locale]);
  const today = now ? zonedParts(now, schedule.timeZone).day : -1;
  const range = `${formatHour(schedule.open, locale)} – ${formatHour(schedule.close, locale)}`;

  return (
    <ul className="divide-y divide-on-dark/10 text-[clamp(0.9375rem,0.6rem_+_0.5vw,1.125rem)]">
      {WEEK_ORDER.map((d) => {
        const closed = schedule.closedDays.includes(d);
        const on = d === today;
        return (
          <li
            key={d}
            data-hours-row
            className={cx(
              "relative isolate flex items-center justify-between gap-4 py-3.5",
              on ? "text-on-dark" : "text-on-dark/60",
            )}
          >
            {on && (
              <span
                aria-hidden="true"
                className="absolute -inset-x-3 inset-y-1 -z-10 rounded-banner bg-on-dark/10"
              />
            )}
            <span className="flex items-center gap-3">
              <span
                className={cx(
                  "h-2 w-2 rounded-full",
                  on ? "bg-accent" : "bg-transparent",
                )}
              />
              {names[d]}
              {on && (
                <span className="rounded-pill bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase text-ink">
                  {labels.today}
                </span>
              )}
            </span>
            <span className="tabular-nums">{closed ? labels.closedAll : range}</span>
          </li>
        );
      })}
    </ul>
  );
}

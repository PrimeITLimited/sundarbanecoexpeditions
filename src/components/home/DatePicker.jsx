"use client";

import { useEffect, useMemo, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { cx, focusRing } from "@/lib/ui";

export const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const monthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

const sameDay = (a, b) =>
  !!a && !!b && a.getTime() === b.getTime();

const navButton =
  "transition-ui grid size-10 place-items-center rounded-full text-ink hover:bg-primary/10 hover:text-primary disabled:pointer-events-none disabled:text-muted/40";

/**
 * Month calendar for the booking card. Past days are disabled.
 * Month, weekday names and digits come from Intl, so it follows `locale`.
 */
export default function DatePicker({
  value,
  onSelect,
  locale,
  prevLabel,
  nextLabel,
}) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [view, setView] = useState(() => monthStart(value ?? today));

  // Re-open on the month of the chosen date.
  useEffect(() => {
    if (value) setView(monthStart(value));
  }, [value]);

  const fmt = useMemo(
    () => ({
      title: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      day: new Intl.NumberFormat(locale),
    }),
    [locale],
  );

  // 2026-01-04 is a Sunday, so the week starts on Sunday.
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => fmt.weekday.format(new Date(2026, 0, 4 + i))),
    [fmt],
  );

  const weeks = useMemo(() => {
    const first = view.getDay();
    const total = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const cells = [
      ...Array.from({ length: first }, () => null),
      ...Array.from(
        { length: total },
        (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1),
      ),
    ];
    while (cells.length % 7) cells.push(null);
    return Array.from({ length: cells.length / 7 }, (_, i) =>
      cells.slice(i * 7, i * 7 + 7),
    );
  }, [view]);

  const shift = (delta) =>
    setView((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));

  const canGoBack = view.getTime() > monthStart(today).getTime();

  return (
    <div className="p-3">
      <div data-stagger className="flex items-center justify-between">
        <button
          type="button"
          aria-label={prevLabel}
          disabled={!canGoBack}
          onClick={() => shift(-1)}
          className={cx(navButton, focusRing)}
        >
          <FiChevronLeft aria-hidden="true" className="size-5" />
        </button>
        <p aria-live="polite" className="text-sm font-semibold text-ink">
          {fmt.title.format(view)}
        </p>
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => shift(1)}
          className={cx(navButton, focusRing)}
        >
          <FiChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div data-stagger className="mt-1 grid grid-cols-7" aria-hidden="true">
        {weekdays.map((day) => (
          <span
            key={day}
            className="grid h-8 place-items-center text-xs font-medium text-muted"
          >
            {day}
          </span>
        ))}
      </div>

      {weeks.map((week, row) => (
        <div key={`${view.getTime()}-${row}`} data-stagger className="grid grid-cols-7">
          {week.map((date, col) => {
            if (!date) return <span key={col} aria-hidden="true" />;

            const past = date < today;
            const selected = sameDay(date, value);
            const isToday = sameDay(date, today);

            return (
              <button
                key={col}
                type="button"
                disabled={past}
                aria-label={fmt.full.format(date)}
                aria-pressed={selected}
                aria-current={isToday ? "date" : undefined}
                data-autofocus={selected ? "" : undefined}
                onClick={() => onSelect(date)}
                className={cx(
                  "transition-ui h-10 rounded-field text-sm font-medium",
                  focusRing,
                  selected
                    ? "bg-primary text-on-primary"
                    : "text-ink hover:bg-primary/10 hover:text-primary",
                  isToday && !selected && "border border-primary text-primary",
                  past && "pointer-events-none text-muted/40",
                )}
              >
                {fmt.day.format(date.getDate())}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

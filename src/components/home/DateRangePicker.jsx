"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { startOfDay } from "@/components/home/DatePicker";
import { closePanel, openPanel } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

const PANEL_WIDTH = 542;

const monthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addMonths = (date, n) =>
  new Date(date.getFullYear(), date.getMonth() + n, 1);
const sameDay = (a, b) => !!a && !!b && a.getTime() === b.getTime();

// Six full weeks, Monday first, including the neighbouring months' days.
const monthCells = (month) => {
  const offset = (month.getDay() + 6) % 7;
  return Array.from(
    { length: 42 },
    (_, i) =>
      new Date(month.getFullYear(), month.getMonth(), i - offset + 1),
  );
};

/**
 * Two-month check-in / check-out calendar (one month on phones).
 * Nothing is saved until "Apply" is pressed.
 */
export default function DateRangePicker({
  picking, // "start" | "end" while open, null while closed
  anchorRef,
  containerRef,
  start,
  end,
  onApply,
  onCancel,
  locale,
  lang,
  labels,
}) {
  const open = picking !== null;
  const panelRef = useRef(null);
  const caretRef = useRef(null);
  const wasOpen = useRef(false);

  const [seen, setSeen] = useState(null);
  const [phase, setPhase] = useState("start");
  const [draft, setDraft] = useState({ start: null, end: null });
  const [hover, setHover] = useState(null);
  const [view, setView] = useState(null);

  // Reset the draft each time the calendar is opened.
  if (picking !== seen) {
    setSeen(picking);
    if (picking) {
      setPhase(picking);
      if (seen === null) {
        setDraft({ start, end });
        setHover(null);
        setView(monthStart(start ?? new Date()));
      }
    }
  }

  const fmt = useMemo(() => {
    // en-US month names avoid "Sept" in the footer.
    const nameLocale = lang === "en" ? "en-US" : locale;
    const parts = {
      day: new Intl.DateTimeFormat(locale, { day: "2-digit" }),
      month: new Intl.DateTimeFormat(nameLocale, { month: "short" }),
      year: new Intl.DateTimeFormat(locale, { year: "numeric" }),
    };
    return {
      title: (d) => `${parts.month.format(d)} ${parts.year.format(d)}`,
      short: (d) =>
        `${parts.day.format(d)}-${parts.month.format(d)}-${parts.year.format(d)}`,
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      number: new Intl.NumberFormat(locale),
    };
  }, [locale, lang]);

  // 2026-01-05 is a Monday.
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const name = fmt.weekday.format(new Date(2026, 0, 5 + i));
    return lang === "en" ? name.slice(0, 2) : name;
  });

  // Place the panel under the clicked field, kept inside the card.
  useLayoutEffect(() => {
    if (!picking) return;
    const place = () => {
      const panel = panelRef.current;
      const anchor = anchorRef.current;
      const box = containerRef.current;
      if (!panel || !anchor || !box) return;

      const wide = window.matchMedia("(min-width: 768px)").matches;
      const width = Math.min(
        wide ? PANEL_WIDTH : Math.max(anchor.offsetWidth, 274),
        box.offsetWidth,
      );
      const center = anchor.offsetLeft + anchor.offsetWidth / 2;
      const left = Math.max(
        0,
        Math.min(center - width / 2, box.offsetWidth - width),
      );

      panel.style.width = `${width}px`;
      panel.style.left = `${left}px`;
      panel.style.top = `${anchor.offsetTop + anchor.offsetHeight}px`;
      caretRef.current.style.left = `${center - left}px`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [picking, anchorRef, containerRef]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const items = panel.querySelectorAll("[data-stagger]");

    if (open) {
      wasOpen.current = true;
      openPanel(panel, items);
    } else if (wasOpen.current) {
      wasOpen.current = false;
      closePanel(panel, items);
    }
  }, [open]);

  const pick = (date) => {
    if (phase === "start" || !draft.start || date < draft.start) {
      setDraft({ start: date, end: null });
      setPhase("end");
    } else if (!sameDay(date, draft.start)) {
      setDraft({ start: draft.start, end: date });
      setPhase("start");
    }
  };

  const today = startOfDay(new Date());
  const rangeEnd =
    draft.end ?? (hover && draft.start && hover > draft.start ? hover : null);

  const arrow = (direction, visible, className) => {
    const Icon = direction < 0 ? FiChevronLeft : FiChevronRight;
    return (
      <button
        type="button"
        aria-label={direction < 0 ? labels.prevMonth : labels.nextMonth}
        onClick={() => setView((current) => addMonths(current, direction))}
        className={cx(
          "transition-ui absolute top-0 grid size-9 place-items-center rounded-full text-ink hover:bg-primary/10",
          direction < 0 ? "left-0" : "right-0",
          !visible && "invisible",
          className,
          focusRing,
        )}
      >
        <Icon aria-hidden="true" className="size-5 stroke-3" />
      </button>
    );
  };

  return (
    <div
      ref={panelRef}
      id="stay-panel"
      data-booking-field
      data-open="false"
      role="dialog"
      aria-label={labels.dates}
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
      className="absolute z-40 hidden origin-top pt-2"
    >
      <span
        ref={caretRef}
        aria-hidden="true"
        className="absolute top-0.5 z-10 size-3 -translate-x-1/2 rotate-45 border-t border-l border-ink/15 bg-surface"
      />
      <div className="overflow-hidden rounded-md border border-ink/15 bg-surface shadow-card">
        {view && (
          <>
            <div className="grid gap-4 p-2.5 md:grid-cols-2">
              {[view, addMonths(view, 1)].map((month, index) => (
                <div
                  key={index}
                  data-stagger
                  className={cx(index === 1 && "hidden md:block")}
                >
                  <div className="relative flex h-9 items-center justify-center">
                    {index === 0 && arrow(-1, view > monthStart(today))}
                    <p className="text-sm font-bold text-ink">
                      {fmt.title(month)}
                    </p>
                    {index === 0 && arrow(1, true, "md:hidden")}
                    {index === 1 && arrow(1, true)}
                  </div>

                  <div className="grid grid-cols-7" aria-hidden="true">
                    {weekdays.map((day) => (
                      <span
                        key={day}
                        className="grid h-8 place-items-center text-xs font-bold text-ink/65"
                      >
                        {day}
                      </span>
                    ))}
                  </div>

                  <div
                    className="grid grid-cols-7"
                    onMouseLeave={() => setHover(null)}
                  >
                    {monthCells(month).map((date) => {
                      const past = date < today;
                      const outside = date.getMonth() !== month.getMonth();
                      const edge =
                        !outside &&
                        (sameDay(date, draft.start) ||
                          sameDay(date, draft.end));
                      const between =
                        !outside &&
                        rangeEnd &&
                        date > draft.start &&
                        date <= rangeEnd &&
                        !edge;

                      return (
                        <button
                          key={date.getTime()}
                          type="button"
                          disabled={past}
                          aria-label={fmt.full.format(date)}
                          aria-pressed={edge}
                          data-autofocus={edge ? "" : undefined}
                          onClick={() => pick(date)}
                          onMouseEnter={() =>
                            phase === "end" && !draft.end && setHover(date)
                          }
                          className={cx(
                            "mx-auto grid h-8.75 w-full max-w-9 place-items-center rounded-full text-[13px]",
                            focusRing,
                            edge
                              ? "bg-primary text-on-primary"
                              : between
                                ? "bg-primary/10 text-ink"
                                : outside
                                  ? "text-ink/45 hover:bg-primary/10"
                                  : "text-ink hover:bg-primary/10",
                            past &&
                              "pointer-events-none text-ink/45 line-through",
                          )}
                        >
                          {fmt.number.format(date.getDate())}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div
              data-stagger
              className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 border-t border-ink/15 px-2 py-2"
            >
              <p aria-live="polite" className="text-xs text-ink/75">
                {draft.start ? fmt.short(draft.start) : "—"} -{" "}
                {draft.end ? fmt.short(draft.end) : "—"}
              </p>
              <button
                type="button"
                onClick={onCancel}
                className={cx(
                  "rounded-sm px-3 py-1.5 text-xs font-bold text-ink hover:text-primary",
                  focusRing,
                )}
              >
                {labels.cancel}
              </button>
              <button
                type="button"
                disabled={!draft.start || !draft.end}
                onClick={() => onApply(draft.start, draft.end)}
                className={cx(
                  "rounded-sm bg-primary px-3 py-1.5 text-xs font-bold text-on-primary disabled:opacity-50",
                  focusRing,
                )}
              >
                {labels.apply}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

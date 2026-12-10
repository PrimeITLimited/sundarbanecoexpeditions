"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BsCalendar2Date, BsListUl } from "react-icons/bs";
import { FaPassport } from "react-icons/fa";
import { FiActivity, FiCheck, FiSearch } from "react-icons/fi";
import { MdOutlineMyLocation } from "react-icons/md";
import { PiBedFill, PiSuitcaseRollingFill } from "react-icons/pi";
import BookingSelect from "@/components/home/BookingSelect";
import DatePicker, { startOfDay } from "@/components/home/DatePicker";
import {
  bookingDestinations,
  bookingTabs,
  bookingTourTypes,
  customItineraryHref,
  heroIntlLocale,
} from "@/data/hero";
import { localizeHref } from "@/lib/i18n/routes";
import { setupPrimaryButtonHover } from "@/lib/motion";
import { cx, focusRing, primaryButtonDark } from "@/lib/ui";

const tabIcon = {
  tours: (active) => (
    <PiSuitcaseRollingFill
      aria-hidden="true"
      className={cx(
        "size-5 lg:size-5.5",
        active ? "text-on-primary" : "text-primary",
      )}
    />
  ),
  hotels: () => (
    <PiBedFill aria-hidden="true" className="size-5 text-accent lg:size-5.5" />
  ),
  visa: () => (
    <FaPassport
      aria-hidden="true"
      className="size-5 text-primary lg:size-5.5"
    />
  ),
  experience: () => (
    <span className="grid size-5 place-items-center rounded-md bg-accent text-on-primary lg:size-5.5">
      <FiActivity aria-hidden="true" className="size-3.5" />
    </span>
  ),
};

const isoDate = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

export default function BookingCard({ content, lang }) {
  const router = useRouter();
  const locale = heroIntlLocale[lang] ?? heroIntlLocale.en;

  const [tab, setTab] = useState(bookingTabs[0].id);
  const [destination, setDestination] = useState("");
  const [tourType, setTourType] = useState("");
  const [date, setDate] = useState(null);
  const [openField, setOpenField] = useState(null);
  const [query, setQuery] = useState("");

  // "Today" is read on the client so a statically built page never shows a stale date.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDate(startOfDay(new Date()));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Close the open panel when clicking anywhere outside a booking field.
  useEffect(() => {
    if (!openField) return;
    const onPointerDown = (event) => {
      if (!event.target.closest("[data-booking-field]")) setOpenField(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openField]);

  useEffect(() => setupPrimaryButtonHover(document), []);

  const fmt = useMemo(
    () => ({
      dayMonth: new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
      }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "long" }),
      year: new Intl.DateTimeFormat(locale, { year: "numeric" }),
      count: new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
    }),
    [locale],
  );

  const toggle = (id) =>
    setOpenField((current) => (current === id ? null : id));
  const close = () => setOpenField(null);

  const visibleDestinations = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(locale);
    return bookingDestinations.filter(({ id }) =>
      content.destinations[id].toLocaleLowerCase(locale).includes(needle),
    );
  }, [query, content.destinations, locale]);

  const pickDestination = (id) => {
    setDestination(id);
    setQuery("");
    close();
  };

  const pickTourType = (id) => {
    setTourType(id);
    close();
  };

  const pickDate = (value) => {
    setDate(value);
    close();
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (date) params.set("date", isoDate(date));
    if (tourType) params.set("type", tourType);

    const { href } = bookingTabs.find(({ id }) => id === tab);
    const search = params.toString();
    router.push(localizeHref(lang, search ? `${href}?${search}` : href));
  };

  return (
    <form
      data-hero-item
      onSubmit={onSubmit}
      className="relative mx-auto w-full max-w-324 rounded-card bg-surface px-5 pt-12.5 pb-6 shadow-card lg:px-8 lg:pt-15 lg:pb-8 xl:px-10"
    >
      <div
        role="tablist"
        aria-label={content.tabsLabel}
        className="absolute top-0 left-5 flex -translate-y-1/2 gap-2 lg:left-8 lg:gap-4 xl:left-10"
      >
        {bookingTabs.map(({ id }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={cx(
                "transition-ui flex h-15 min-w-12 flex-col items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold",
                "lg:h-12 lg:min-w-0 lg:flex-row lg:gap-2.5 lg:rounded-pill lg:px-4.5 lg:text-base",
                focusRing,
                active
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-surface text-ink shadow-soft hover:border-primary",
              )}
            >
              {tabIcon[id](active)}
              {content.tabs[id]}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[376fr_298fr_298fr_171fr] lg:gap-6">
        <BookingSelect
          id="destination"
          icon={MdOutlineMyLocation}
          title={
            destination ? content.destinations[destination] : content.select
          }
          label={content.destination}
          open={openField === "destination"}
          onToggle={() => toggle("destination")}
          onClose={close}
        >
          <div className="flex h-12 items-center gap-2 border-b border-line px-4">
            <FiSearch
              aria-hidden="true"
              className="size-4.5 shrink-0 text-primary"
            />
            <input
              type="text"
              data-autofocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={content.destinationSearch}
              aria-label={content.destinationSearch}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            />
          </div>

          <div
            role="listbox"
            aria-label={content.destination}
            className="scroll-thin max-h-58 overflow-y-auto p-1.5"
          >
            {visibleDestinations.length === 0 && (
              <p className="px-3 py-4 text-sm text-muted">
                {content.destinationEmpty}
              </p>
            )}
            {visibleDestinations.map(({ id, tours }) => (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={destination === id}
                data-stagger
                onClick={() => pickDestination(id)}
                className={cx(
                  "transition-ui flex w-full items-center gap-3 rounded-field px-3 py-1 text-left",
                  "hover:bg-primary/5 focus-visible:bg-primary/5",
                  focusRing,
                  destination === id && "bg-primary/10",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium leading-5 text-ink">
                    {content.destinations[id]}
                  </span>
                  <span className="block text-xs leading-4 text-muted">
                    {content.destination}
                  </span>
                </span>
                <span className="grid size-9 shrink-0 place-content-center rounded-full bg-primary text-center text-on-primary">
                  <span className="text-xs font-semibold leading-3.5">
                    {fmt.count.format(tours)}
                  </span>
                  <span className="text-[9px] leading-3">
                    {content.tourBadge}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </BookingSelect>

        <BookingSelect
          id="date"
          icon={BsCalendar2Date}
          title={date ? fmt.dayMonth.format(date) : content.select}
          label={
            date
              ? `${fmt.weekday.format(date)} ${fmt.year.format(date)}`
              : content.date
          }
          popup="dialog"
          panelLabel={content.datePicker}
          open={openField === "date"}
          onToggle={() => toggle("date")}
          onClose={close}
        >
          <DatePicker
            value={date}
            onSelect={pickDate}
            locale={locale}
            prevLabel={content.prevMonth}
            nextLabel={content.nextMonth}
          />
        </BookingSelect>

        <BookingSelect
          id="type"
          icon={BsListUl}
          title={tourType ? content.tourTypes[tourType] : content.select}
          muted={!tourType}
          label={content.typeLabel}
          open={openField === "type"}
          onToggle={() => toggle("type")}
          onClose={close}
        >
          <div
            role="listbox"
            aria-label={content.typeLabel}
            className="scroll-thin max-h-58 overflow-y-auto p-1.5"
          >
            {bookingTourTypes.map((id, index) => (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={tourType === id}
                data-stagger
                data-autofocus={
                  tourType === id || (!tourType && index === 0) ? "" : undefined
                }
                onClick={() => pickTourType(id)}
                className={cx(
                  "transition-ui flex min-h-11 w-full items-center justify-between gap-3 rounded-field px-3 text-left text-sm font-medium text-ink",
                  "hover:bg-primary/5 focus-visible:bg-primary/5",
                  focusRing,
                  tourType === id && "bg-primary/10 text-primary",
                )}
              >
                {content.tourTypes[id]}
                {tourType === id && (
                  <FiCheck aria-hidden="true" className="size-4 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </BookingSelect>

        <button
          type="submit"
          data-primary-button
          className={cx(
            "flex h-12 w-full items-center justify-center gap-2 rounded-field text-[15px] font-semibold tracking-wide uppercase md:h-14 lg:h-16",
            primaryButtonDark,
          )}
        >
          <FiSearch aria-hidden="true" className="size-5" />
          {content.search}
        </button>
      </div>

      <p className="mt-3 text-sm text-body lg:mt-4">
        {content.custom}{" "}
        <Link
          href={localizeHref(lang, customItineraryHref)}
          className={cx(
            "inline-block rounded-sm font-semibold text-primary hover:underline",
            focusRing,
          )}
        >
          {content.customLink}
        </Link>
      </p>
    </form>
  );
}

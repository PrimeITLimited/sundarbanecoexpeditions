"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { BsCalendar2Date, BsListUl } from "react-icons/bs";
import {
  FaPassport,
  FaShieldAlt,
  FaUserCircle,
  FaWarehouse,
} from "react-icons/fa";
import { FiActivity, FiSearch } from "react-icons/fi";
import { LiaPassportSolid } from "react-icons/lia";
import { MdOutlineMyLocation } from "react-icons/md";
import { PiBedFill, PiSuitcaseRollingFill } from "react-icons/pi";
import BookingSelect, { BookingField } from "@/components/home/BookingSelect";
import { OptionList, SearchList } from "@/components/home/BookingOptions";
import DatePicker, { startOfDay } from "@/components/home/DatePicker";
import DateRangePicker from "@/components/home/DateRangePicker";
import GuestPicker from "@/components/home/GuestPicker";
import { activityCategories, countries, visaCategories } from "@/data/booking";
import {
  bookingDestinations,
  bookingTabs,
  bookingTourTypes,
  customItineraryHref,
  heroIntlLocale,
} from "@/data/hero";
import { gsap } from "@/lib/gsap";
import { localizeHref } from "@/lib/i18n/routes";
import { reduced, setupPrimaryButtonHover } from "@/lib/motion";
import { cx, focusRing, primaryButtonDark } from "@/lib/ui";

const iconSize = "size-5 lg:size-5.5";

const tabIcon = {
  tours: (active) => (
    <PiSuitcaseRollingFill
      aria-hidden="true"
      className={cx(iconSize, active ? "text-on-primary" : "text-accent")}
    />
  ),
  hotels: (active) => (
    <PiBedFill
      aria-hidden="true"
      className={cx(iconSize, active ? "text-on-primary" : "text-accent")}
    />
  ),
  visa: (active) => (
    <FaPassport
      aria-hidden="true"
      className={cx(iconSize, active ? "text-on-primary" : "text-primary")}
    />
  ),
  experience: (active) => (
    <span
      className={cx(
        "grid place-items-center rounded-md",
        iconSize,
        active ? "bg-surface text-primary" : "bg-accent text-on-primary",
      )}
    >
      <FiActivity aria-hidden="true" className="size-3.5" />
    </span>
  ),
};

// Experience has 3 fields like Tours; Hotels and Visa have 4.
const threeFields = "lg:grid-cols-[376fr_298fr_298fr_171fr]";
const fourFields = "lg:grid-cols-2 xl:grid-cols-[249fr_231fr_231fr_243fr_158fr]";
const gridColumns = {
  tours: threeFields,
  hotels: fourFields,
  visa: fourFields,
  experience: threeFields,
};

const isoDate = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const initialForm = {
  tours: { destination: "", type: "", date: null },
  hotels: {
    destination: "",
    checkIn: null,
    checkOut: null,
    adults: 1,
    children: 0,
    rooms: 1,
  },
  visa: { destination: "", category: "", citizenship: "", location: "" },
  experience: { destination: "", category: "", date: null },
};

export default function BookingCard({ content, lang }) {
  const router = useRouter();
  const locale = heroIntlLocale[lang] ?? heroIntlLocale.en;

  const [tab, setTab] = useState(bookingTabs[0].id);
  const [form, setForm] = useState(initialForm);
  const [openField, setOpenField] = useState(null);

  const gridRef = useRef(null);
  const checkInRef = useRef(null);
  const checkOutRef = useRef(null);
  const shownTab = useRef(tab);

  const values = form[tab];
  const setValues = (patch) =>
    setForm((current) => ({
      ...current,
      [tab]: { ...current[tab], ...patch },
    }));

  // "Today" is read on the client so a statically built page never shows a stale date.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const today = startOfDay(new Date());
      const tomorrow = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1,
      );
      setForm((current) => ({
        ...current,
        tours: { ...current.tours, date: today },
        hotels: { ...current.hotels, checkIn: today, checkOut: tomorrow },
        experience: { ...current.experience, date: today },
      }));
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

  // Simple linear fade when switching tabs.
  useEffect(() => {
    if (shownTab.current === tab) return;
    shownTab.current = tab;
    if (reduced()) return;
    gsap.fromTo(
      gridRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: "none", clearProps: "opacity" },
    );
  }, [tab]);

  const fmt = useMemo(
    () => ({
      dayMonth: new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
      }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "long" }),
      year: new Intl.DateTimeFormat(locale, { year: "numeric" }),
      count: new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
      number: new Intl.NumberFormat(locale),
    }),
    [locale],
  );

  const toggle = (id) =>
    setOpenField((current) => (current === id ? null : id));
  const close = () => setOpenField(null);

  const pick = (key) => (value) => {
    setValues({ [key]: value });
    close();
  };

  const changeTab = (id) => {
    close();
    setTab(id);
  };

  // Shared props for every dropdown field.
  const fieldProps = (id) => ({
    id,
    open: openField === id,
    onToggle: () => toggle(id),
    onClose: close,
  });

  const toOptions = (ids, names) => ids.map((id) => ({ id, text: names[id] }));

  const destinationOptions = bookingDestinations.map(({ id, tours }) => ({
    id,
    text: content.destinations[id],
    sub: content.destination,
    badge:
      tab === "tours"
        ? { value: fmt.count.format(tours), label: content.tourBadge }
        : null,
  }));

  const destinationField = ({ title, label, options }) => (
    <BookingSelect
      {...fieldProps("destination")}
      icon={MdOutlineMyLocation}
      title={
        options.find(({ id }) => id === values.destination)?.text ?? title
      }
      label={label}
    >
      <SearchList
        label={label}
        placeholder={content.destinationSearch}
        emptyText={content.destinationEmpty}
        options={options}
        value={values.destination}
        onPick={pick("destination")}
        locale={locale}
      />
    </BookingSelect>
  );

  const listField = ({ id, icon, label, ids, names, muted }) => (
    <BookingSelect
      {...fieldProps(id)}
      icon={icon}
      title={values[id] ? names[values[id]] : content.select}
      muted={muted && !values[id]}
      label={label}
    >
      <OptionList
        label={label}
        options={toOptions(ids, names)}
        value={values[id]}
        onPick={pick(id)}
      />
    </BookingSelect>
  );

  const countryField = ({ id, icon, label }) => (
    <BookingSelect
      {...fieldProps(id)}
      icon={icon}
      title={values[id] ? content.countries[values[id]] : content.select}
      label={label}
    >
      <SearchList
        label={label}
        placeholder={content.countrySearch}
        emptyText={content.destinationEmpty}
        options={toOptions(countries, content.countries)}
        value={values[id]}
        onPick={pick(id)}
        locale={locale}
      />
    </BookingSelect>
  );

  const dateField = () => (
    <BookingSelect
      {...fieldProps("date")}
      icon={BsCalendar2Date}
      title={values.date ? fmt.dayMonth.format(values.date) : content.select}
      label={
        values.date
          ? `${fmt.weekday.format(values.date)} ${fmt.year.format(values.date)}`
          : content.date
      }
      popup="dialog"
      panelLabel={content.datePicker}
    >
      <DatePicker
        value={values.date}
        onSelect={pick("date")}
        locale={locale}
        prevLabel={content.prevMonth}
        nextLabel={content.nextMonth}
      />
    </BookingSelect>
  );

  const stayField = (id, ref, key, label) => (
    <div ref={ref} data-booking-field className="min-w-0">
      <BookingField
        icon={BsCalendar2Date}
        title={values[key] ? fmt.dayMonth.format(values[key]) : content.select}
        label={label}
        aria-haspopup="dialog"
        aria-expanded={openField === id}
        aria-controls="stay-panel"
        onClick={() => toggle(id)}
      />
    </div>
  );

  const roomText = (
    values.rooms === 1 ? content.roomOne : content.roomMany
  )?.replace("{n}", fmt.number.format(values.rooms ?? 1));

  const renderFields = () => {
    if (tab === "hotels") {
      return (
        <>
          {destinationField({
            title: content.whereTo,
            label: content.destination,
            options: destinationOptions,
          })}
          {stayField("checkIn", checkInRef, "checkIn", content.checkIn)}
          {stayField("checkOut", checkOutRef, "checkOut", content.checkOut)}
          <BookingSelect
            {...fieldProps("guests")}
            icon={FaUserCircle}
            title={content.guestSummary
              .replace("{adults}", fmt.number.format(values.adults))
              .replace("{children}", fmt.number.format(values.children))}
            label={roomText}
            popup="dialog"
            panelLabel={content.guests.title}
          >
            <GuestPicker
              value={values}
              onChange={(key, value) => setValues({ [key]: value })}
              onDone={close}
              labels={content.guests}
              format={(n) => fmt.number.format(n)}
            />
          </BookingSelect>
        </>
      );
    }

    if (tab === "visa") {
      return (
        <>
          {destinationField({
            title: content.selectDestination,
            label: content.country,
            options: toOptions(countries, content.countries),
          })}
          {listField({
            id: "category",
            icon: LiaPassportSolid,
            label: content.visaCategory,
            ids: visaCategories,
            names: content.visaCategories,
            muted: true,
          })}
          {countryField({
            id: "citizenship",
            icon: FaShieldAlt,
            label: content.citizenship,
          })}
          {countryField({
            id: "location",
            icon: FaWarehouse,
            label: content.currentLocation,
          })}
        </>
      );
    }

    return (
      <>
        {destinationField({
          title: content.select,
          label: content.destination,
          options: destinationOptions,
        })}
        {tab === "experience" ? (
          <>
            {listField({
              id: "category",
              icon: BsListUl,
              label: content.activityCategory,
              ids: activityCategories,
              names: content.activityCategories,
              muted: true,
            })}
            {dateField()}
          </>
        ) : (
          <>
            {dateField()}
            {listField({
              id: "type",
              icon: BsListUl,
              label: content.typeLabel,
              ids: bookingTourTypes,
              names: content.tourTypes,
              muted: true,
            })}
          </>
        )}
      </>
    );
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value === "" || value === null) return;
      params.set(key, value instanceof Date ? isoDate(value) : String(value));
    });

    const { href } = bookingTabs.find(({ id }) => id === tab);
    const search = params.toString();
    router.push(localizeHref(lang, search ? `${href}?${search}` : href));
  };

  const stayPicking =
    openField === "checkIn"
      ? "start"
      : openField === "checkOut"
        ? "end"
        : null;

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
              onClick={() => changeTab(id)}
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

      <div
        ref={gridRef}
        role="tabpanel"
        className={cx(
          "relative grid gap-5 md:grid-cols-2 lg:gap-6",
          gridColumns[tab],
        )}
      >
        {/* Keyed by tab so a panel never carries state to another tab. */}
        <Fragment key={tab}>{renderFields()}</Fragment>

        <button
          type="submit"
          data-primary-button
          className={cx(
            "flex h-12 w-full items-center justify-center gap-2 rounded-field text-[15px] font-semibold tracking-wide uppercase md:h-14 lg:h-16",
            // Four fields in two columns: the button takes the whole last row.
            (tab === "hotels" || tab === "visa") &&
              "md:col-span-2 xl:col-span-1",
            primaryButtonDark,
          )}
        >
          <FiSearch aria-hidden="true" className="size-5" />
          {content.search}
        </button>

        {tab === "hotels" && (
          <DateRangePicker
            picking={stayPicking}
            anchorRef={openField === "checkOut" ? checkOutRef : checkInRef}
            containerRef={gridRef}
            start={values.checkIn}
            end={values.checkOut}
            onApply={(checkIn, checkOut) => {
              setValues({ checkIn, checkOut });
              close();
            }}
            onCancel={close}
            locale={locale}
            lang={lang}
            labels={{
              dates: content.datePicker,
              prevMonth: content.prevMonth,
              nextMonth: content.nextMonth,
              cancel: content.cancel,
              apply: content.apply,
            }}
          />
        )}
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

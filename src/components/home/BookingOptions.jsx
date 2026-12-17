"use client";

import { useState } from "react";
import { FiCheck, FiSearch } from "react-icons/fi";
import { cx, focusRing } from "@/lib/ui";

const optionClass = cx(
  "transition-ui flex w-full items-center gap-3 rounded-field px-3 text-left",
  "hover:bg-primary/5 focus-visible:bg-primary/5",
  focusRing,
);

/** Dropdown body: a plain list with a check mark on the selected item. */
export function OptionList({ label, options, value, onPick }) {
  return (
    <div
      role="listbox"
      aria-label={label}
      className="scroll-thin max-h-58 overflow-y-auto p-1.5"
    >
      {options.map(({ id, text }, index) => (
        <button
          key={id}
          type="button"
          role="option"
          aria-selected={value === id}
          data-stagger
          data-autofocus={
            value === id || (!value && index === 0) ? "" : undefined
          }
          onClick={() => onPick(id)}
          className={cx(
            optionClass,
            "min-h-11 justify-between text-sm font-medium text-ink",
            value === id && "bg-primary/10 text-primary",
          )}
        >
          {text}
          {value === id && (
            <FiCheck aria-hidden="true" className="size-4 shrink-0" />
          )}
        </button>
      ))}
    </div>
  );
}

/** Dropdown body: search input plus results. `badge` is optional per option. */
export function SearchList({
  label,
  placeholder,
  emptyText,
  options,
  value,
  onPick,
  locale,
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase(locale);
  const visible = options.filter(({ text }) =>
    text.toLocaleLowerCase(locale).includes(needle),
  );

  return (
    <>
      <div className="flex h-12 items-center gap-2 border-b border-ink/15 px-4">
        <FiSearch aria-hidden="true" className="size-4.5 shrink-0 text-primary" />
        <input
          type="text"
          data-autofocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            // Enter picks the first result instead of submitting the form.
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (visible[0]) {
              setQuery("");
              onPick(visible[0].id);
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/65"
        />
      </div>

      <div
        role="listbox"
        aria-label={label}
        className="scroll-thin max-h-58 overflow-y-auto p-1.5"
      >
        {visible.length === 0 && (
          <p className="px-3 py-4 text-sm text-ink/65">{emptyText}</p>
        )}
        {visible.map(({ id, text, sub, badge }) => (
          <button
            key={id}
            type="button"
            role="option"
            aria-selected={value === id}
            data-stagger
            onClick={() => {
              setQuery("");
              onPick(id);
            }}
            className={cx(
              optionClass,
              "min-h-11 py-1",
              value === id && "bg-primary/10",
            )}
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium leading-5 text-ink">
                {text}
              </span>
              {sub && (
                <span className="block text-xs leading-4 text-ink/65">{sub}</span>
              )}
            </span>
            {badge && (
              <span className="grid size-9 shrink-0 place-content-center rounded-full bg-primary text-center text-on-primary">
                <span className="text-xs font-semibold leading-3.5">
                  {badge.value}
                </span>
                <span className="text-[9px] leading-3">{badge.label}</span>
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  );
}

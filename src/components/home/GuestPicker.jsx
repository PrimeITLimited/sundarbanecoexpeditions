"use client";

import { FiMinus, FiPlus } from "react-icons/fi";
import { guestLimits } from "@/data/booking";
import { cx, focusRing } from "@/lib/ui";

const stepButton =
  "transition-ui grid size-8 place-items-center rounded-full border border-ink/15 text-ink hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-40";

/** Adults / children / rooms counters for the Hotels tab. */
export default function GuestPicker({ value, onChange, onDone, labels, format }) {
  const step = (key, delta) => {
    const { min, max } = guestLimits[key];
    onChange(key, Math.min(max, Math.max(min, value[key] + delta)));
  };

  return (
    <div className="p-3">
      {Object.keys(guestLimits).map((key, index) => (
        <div
          key={key}
          data-stagger
          className="flex h-12 items-center justify-between gap-2"
        >
          <span className="text-sm font-medium text-ink">{labels[key]}</span>
          <span className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`${labels.decrease} ${labels[key]}`}
              disabled={value[key] <= guestLimits[key].min}
              onClick={() => step(key, -1)}
              className={cx(stepButton, focusRing)}
            >
              <FiMinus aria-hidden="true" className="size-4" />
            </button>
            <span
              aria-live="polite"
              className="w-6 text-center text-sm font-semibold text-ink"
            >
              {format(value[key])}
            </span>
            <button
              type="button"
              aria-label={`${labels.increase} ${labels[key]}`}
              data-autofocus={index === 0 ? "" : undefined}
              disabled={value[key] >= guestLimits[key].max}
              onClick={() => step(key, 1)}
              className={cx(stepButton, focusRing)}
            >
              <FiPlus aria-hidden="true" className="size-4" />
            </button>
          </span>
        </div>
      ))}

      <button
        type="button"
        data-stagger
        onClick={onDone}
        className={cx(
          "transition-ui mt-2 h-10 w-full rounded-field bg-primary text-sm font-semibold text-on-primary hover:opacity-90",
          focusRing,
        )}
      >
        {labels.done}
      </button>
    </div>
  );
}

"use client";

import { forwardRef, useEffect, useRef } from "react";
import { closePanel, openPanel, reduced } from "@/lib/motion";
import { cx, focusRing } from "@/lib/ui";

/** The clickable box itself. Also used by the Check-In / Check-Out fields. */
export const BookingField = forwardRef(function BookingField(
  { icon: Icon, title, muted = false, label, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      className={cx(
        "transition-ui flex h-14 w-full items-center gap-2 rounded-field border border-ink/15 bg-surface px-4 text-left lg:h-16 lg:px-5",
        "hover:border-primary aria-expanded:border-primary",
        focusRing,
      )}
    >
      <Icon className="size-5 shrink-0 text-ink/75" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span
          className={cx(
            "block truncate text-base font-medium leading-5 lg:leading-5.5",
            muted ? "text-ink/65" : "text-ink",
          )}
        >
          {title}
        </span>
        <span className="block truncate text-xs leading-4 text-ink/75 lg:mt-1">
          {label}
        </span>
      </span>
    </button>
  );
});

/**
 * One booking field: the trigger button plus an animated dropdown panel.
 * Open/close uses the same openPanel/closePanel as the navbar dropdown.
 * Open state is owned by the parent so only one panel is open at a time.
 *
 * Elements inside the panel marked `data-stagger` fade in one after another;
 * the one marked `data-autofocus` receives focus when the panel opens.
 */
export default function BookingSelect({
  id,
  icon: Icon,
  title,
  muted = false,
  label,
  open,
  onToggle,
  onClose,
  popup = "listbox",
  panelLabel,
  children,
}) {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const items = panel.querySelectorAll("[data-stagger]");

    if (open) {
      wasOpen.current = true;
      openPanel(panel, items);
      const timer = window.setTimeout(
        () =>
          panel
            .querySelector("[data-autofocus]")
            ?.focus({ preventScroll: true }),
        reduced() ? 0 : 60,
      );
      return () => window.clearTimeout(timer);
    }

    if (wasOpen.current) {
      wasOpen.current = false;
      closePanel(panel, items);
    }
  }, [open]);

  const onTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown" && !open) {
      event.preventDefault();
      onToggle();
    }
  };

  const onPanelKeyDown = (event) => {
    if (event.key === "Escape") {
      onClose();
      triggerRef.current?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const options = [...panelRef.current.querySelectorAll("[role='option']")];
    if (!options.length) return;
    event.preventDefault();

    const current = options.indexOf(document.activeElement);
    const down = event.key === "ArrowDown";
    const next =
      current < 0
        ? down
          ? 0
          : options.length - 1
        : (current + (down ? 1 : -1) + options.length) % options.length;
    options[next].focus();
  };

  return (
    <div data-booking-field className="relative min-w-0">
      <BookingField
        ref={triggerRef}
        id={`${id}-trigger`}
        icon={Icon}
        title={title}
        muted={muted}
        label={label}
        aria-haspopup={popup}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={onToggle}
        onKeyDown={onTriggerKeyDown}
      />

      <div
        ref={panelRef}
        id={`${id}-panel`}
        role={popup === "dialog" ? "dialog" : undefined}
        aria-label={panelLabel}
        data-open="false"
        onKeyDown={onPanelKeyDown}
        className="absolute inset-x-0 top-[calc(100%+6px)] z-40 hidden origin-top overflow-hidden rounded-field border border-ink/15 bg-surface shadow-card"
      >
        {children}
      </div>
    </div>
  );
}

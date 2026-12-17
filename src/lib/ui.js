export const cx = (...classes) => classes.filter(Boolean).join(" ");

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export const navPill = (active = false) =>
  cx(
    "flex min-h-8 items-center gap-1 rounded-pill border px-3 text-[15px] font-semibold text-on-dark transition-ui",
    "hover:border-dashed hover:border-on-dark/40 hover:bg-on-dark/10",
    "focus-visible:border-dashed focus-visible:border-on-dark/40 focus-visible:bg-on-dark/10",
    focusRing,
    active
      ? "border-dashed border-primary bg-primary/20"
      : "border-transparent",
  );

export const circleBtn = ({
  shape = "circle",
  ring = true,
  border = "border-on-dark/60",
} = {}) =>
  cx(
    `grid h-9 w-9 place-items-center border ${border} text-on-dark transition-ui`,
    shape === "circle" ? "rounded-full" : "rounded-lg",
    "hover:border-primary hover:bg-primary hover:text-on-primary",
    ring && focusRing,
  );

export const primaryButton = cx("primary-button text-on-primary", focusRing);

export const primaryButtonDark = cx(
  "primary-button primary-button-dark text-on-primary",
  focusRing,
);

export const secondaryButton = cx(
  "secondary-button inline-flex items-center gap-8 rounded-banner py-2 pl-5 pr-2 text-[15px] font-semibold",
  focusRing,
);

export const secondaryButtonChip = "secondary-button__chip h-10 w-14 rounded-lg";
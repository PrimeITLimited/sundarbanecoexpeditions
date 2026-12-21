import { FiArrowRight } from "react-icons/fi";
import BookNowButton from "@/components/ui/BookNowButton";

export const imageFor = (id) => `/images/home/packages/${id}.jpg`;

export const FOCUS_LIGHT =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";
export const FOCUS_WHITE =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface";
export const FOCUS_DARK =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

/* The one place that calls the reusable button. */
export function Cta({ href, text, className }) {
  return (
    <BookNowButton
      href={href}
      text={text}
      icon={FiArrowRight}
      className={className}
    />
  );
}

/* 1-2 days = short, 3-4 = mid, 5+ = long */
export const spanOf = (days) => (days <= 2 ? "short" : days <= 4 ? "mid" : "long");

// Generate the href for a package details page
export const detailsHref = (lang, id) => `/${lang}/packages/${id}`;

/* Colour sets for the package story sections (static strings so Tailwind sees them). */
export const TONES = {
  light: {
    section: "bg-bg",
    text: "text-ink",
    sub: "text-ink/70",
    faint: "text-ink/55",
    rule: "bg-ink/15",
    divide: "divide-ink/10",
    tile: "bg-surface shadow-soft",
    inset: "bg-ink/5",
    chip: "bg-ink/5 text-ink",
    node: "border-ink/25 bg-bg text-ink/60 hover:border-ink/60",
    bar: "bg-ink/15 group-hover/bar:bg-ink/30",
    best: "bg-primary",
    tip: "bg-ink text-on-dark",
    focus: FOCUS_LIGHT,
  },
  white: {
    section: "bg-surface",
    text: "text-ink",
    sub: "text-ink/70",
    faint: "text-ink/55",
    rule: "bg-ink/15",
    divide: "divide-ink/10",
    tile: "bg-bg",
    inset: "bg-ink/5",
    chip: "bg-ink/5 text-ink",
    node: "border-ink/25 bg-surface text-ink/60 hover:border-ink/60",
    bar: "bg-ink/15 group-hover/bar:bg-ink/30",
    best: "bg-primary",
    tip: "bg-ink text-on-dark",
    focus: FOCUS_WHITE,
  },
  dark: {
    section: "bg-ink",
    text: "text-on-dark",
    sub: "text-on-dark/70",
    faint: "text-on-dark/55",
    rule: "bg-on-dark/20",
    divide: "divide-on-dark/15",
    tile: "bg-on-dark/10",
    inset: "bg-on-dark/10",
    chip: "bg-on-dark/10 text-on-dark",
    node: "border-on-dark/30 bg-ink text-on-dark/60 hover:border-on-dark/70",
    bar: "bg-on-dark/20 group-hover/bar:bg-on-dark/40",
    best: "bg-accent",
    tip: "bg-surface text-ink",
    focus: FOCUS_DARK,
  },
};

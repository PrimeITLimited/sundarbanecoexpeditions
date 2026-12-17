export default function SectionDivider({ label, number, lang }) {
  const locale = lang === "bn" ? "bn-BD" : "en-US";
  const sectionNumber = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
    useGrouping: false,
  }).format(number);

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label={`${label}, ${sectionNumber}`}
      className="container-wide relative z-10 my-[clamp(1.25rem,3vw,2.5rem)]"
    >
      <div aria-hidden="true" className="h-px bg-ink/15" />
      <div
        className={`flex items-center justify-between gap-4 pt-3 text-[10px] font-medium tracking-wide text-ink/65 sm:text-xs ${
          lang === "en" ? "uppercase" : ""
        }`}
      >
        <span>
          <span aria-hidden="true">{"// "}</span>
          {label}
        </span>
        <span aria-hidden="true">[ {sectionNumber} ]</span>
      </div>
    </div>
  );
}

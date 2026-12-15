export default function SectionHeading({ title, subtitle }) {
  return (
    <header className="mx-auto mt-16 max-w-[640px] text-center lg:mt-20">
      <h2 className="text-3xl font-semibold leading-tight text-ink lg:text-5xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-base leading-relaxed text-ink/75">{subtitle}</p>
      ) : null}
    </header>
  );
}

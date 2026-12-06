import { FaAward, FaPercent } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import { PiCursorClickFill } from "react-icons/pi";

const features = [
  {
    title: "One Click Booking",
    description:
      "Plan and reserve your next journey with a fast, effortless booking experience.",
    icon: PiCursorClickFill,
    badge: "bg-accent",
  },
  {
    title: "Deals & Discounts",
    description:
      "Discover carefully selected offers that help you travel more for less.",
    icon: FaPercent,
    badge: "bg-sky",
  },
  {
    title: "Local Guidance",
    description:
      "Explore confidently with friendly experts who know every local detail.",
    icon: FaAward,
    badge: "bg-accent",
  },
];

export default function FeatureCard() {
  return (
    <section className="relative overflow-hidden rounded-card bg-cream p-6 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 20% 30%, transparent 0 28%, rgb(245 158 11 / 0.25) 29% 30%, transparent 31%), radial-gradient(ellipse at 80% 20%, transparent 0 32%, rgb(245 158 11 / 0.18) 33% 34%, transparent 35%)",
        }}
      />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <h2 className="max-w-[760px] text-2xl font-semibold leading-snug text-ink md:text-3xl lg:text-[40px]">
          To Go Your Desired Place Through our{" "}
          <span className="relative inline-block">
            GoFly.
            <svg
              aria-hidden="true"
              viewBox="0 0 170 70"
              className="absolute left-1/2 top-1/2 h-[70px] w-[170px] -translate-x-1/2 -translate-y-1/2 fill-none stroke-accent stroke-[3]"
            >
              <ellipse cx="85" cy="35" rx="78" ry="28" />
            </svg>
          </span>
        </h2>

        <a
          href="#packages"
          className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-ink transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
        >
          View All Package <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>

      <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-10">
        {features.map(({ title, description, icon: Icon, badge }) => (
          <article key={title} className="group flex items-start gap-4">
            <div
              className={`grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full text-ink transition-transform group-hover:-translate-y-1 ${badge}`}
            >
              <Icon
                className="text-xl transition-transform group-hover:rotate-12"
                aria-hidden="true"
              />
            </div>
            <div>
              <h3 className="text-xl font-medium text-ink lg:text-2xl">
                {title}
              </h3>
              <p className="mt-2 max-w-[320px] text-[15px] leading-relaxed text-body">
                {description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

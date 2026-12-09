import Image from "next/image";
import { FaStar } from "react-icons/fa";

// Trophy + script line + stars. Purely presentational: HeroSlider fades the
// `data-hero-item` pieces in with the shared stagger, so they start hidden.
export default function AwardHeader({ award, starsLabel }) {
  return (
    <div className="flex flex-col items-center">
      <Image
        src="/trophy-transparent.png"
        alt=""
        width={220}
        height={175}
        priority
        data-hero-item
        className="h-auto w-14 opacity-0 lg:w-20"
      />

      <p
        data-hero-item
        className="mt-1 font-script text-lg leading-[1.4] text-on-dark italic opacity-0 lg:mt-3 lg:text-[26px]"
      >
        {award}
      </p>

      <div
        data-hero-item
        role="img"
        aria-label={starsLabel}
        className="mt-2 flex items-center gap-1 text-star opacity-0 lg:mt-2.5"
      >
        <span
          aria-hidden="true"
          className="mr-1 font-script text-2xl leading-none text-on-dark italic lg:mr-1.5 lg:text-[30px]"
        >
          (
        </span>
        {[0, 1, 2, 3, 4].map((star) => (
          <FaStar
            key={star}
            aria-hidden="true"
            className="size-3.25 lg:size-4"
          />
        ))}
        <span
          aria-hidden="true"
          className="ml-1 font-script text-2xl leading-none text-on-dark italic lg:ml-1.5 lg:text-[30px]"
        >
          )
        </span>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { FaArrowUp } from "react-icons/fa";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const ringRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const scrollRange =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollRange > 0 ? scrollTop / scrollRange : 0;

      setVisible(scrollTop > 300);
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(100 - progress * 100);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-4 right-4 z-[80] grid h-11 w-11 place-items-center rounded-full bg-surface text-primary shadow-card transition-ui focus-visible:ring-2 focus-visible:ring-primary md:bottom-6 md:right-6 ${visible ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-2 scale-90 opacity-0"}`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 44 44"
      >
        <circle
          cx="22"
          cy="22"
          r="19"
          fill="none"
          stroke="color-mix(in srgb, var(--color-ink) 15%, transparent)"
          strokeWidth="2"
        />
        <circle
          ref={ringRef}
          cx="22"
          cy="22"
          r="19"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset="100"
        />
      </svg>
      <FaArrowUp aria-hidden="true" className="relative text-sm" />
    </button>
  );
}

"use client";

import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { cx, focusRing } from "@/lib/ui";

export default function FloatingContactButtons({ call, whatsapp }) {
  const actions = [
    { channel: call, Icon: FaPhoneAlt, id: "call" },
    { channel: whatsapp, Icon: FaWhatsapp, id: "whatsapp" },
  ];

  return (
    <div className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))_-_4px)] right-4 z-[55] flex flex-col gap-1 sm:bottom-6 sm:gap-2 md:right-6">
      {actions.map(({ channel, Icon, id }) => (
        <a
          key={id}
          href={channel.href}
          target={id === "whatsapp" ? "_blank" : undefined}
          rel={id === "whatsapp" ? "noopener noreferrer" : undefined}
          aria-label={channel.label}
          aria-describedby={`floating-contact-${id}-tooltip`}
          className={cx(
            "group relative inline-flex h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-full p-0 text-sm font-semibold shadow-card transition-[transform,background-color,color,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:h-10 sm:w-auto sm:min-w-[6.75rem] sm:gap-2 sm:px-3",
            id === "whatsapp"
              ? "bg-primary text-on-primary"
              : "bg-surface text-primary",
            focusRing,
          )}
        >
          <Icon aria-hidden="true" className="shrink-0 text-base" />
          <span className="hidden sm:inline">{channel.label}</span>
          <span
            id={`floating-contact-${id}-tooltip`}
            role="tooltip"
            className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-primary opacity-0 shadow-card transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {call.value}
          </span>
        </a>
      ))}
    </div>
  );
}

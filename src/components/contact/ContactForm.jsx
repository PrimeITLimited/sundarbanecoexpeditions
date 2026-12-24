"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FiMessageCircle, FiMinus, FiPlus, FiSend } from "react-icons/fi";
import BookNowButton from "@/components/ui/BookNowButton";
import { gsap } from "@/lib/gsap";
import { EASE, reduced } from "@/lib/motion";
import { submitInquiry } from "@/lib/contact/submit";
import { buildWhatsAppHref } from "@/lib/contact/links";
import { cx } from "@/lib/ui";
import { useIsoLayoutEffect } from "@/components/shared/motion-kit";

const MAX = 600;
const MIN_T = 1;
const MAX_T = 30;
const ORDER = ["name", "phone", "email", "trip", "message", "consent"];

const INITIAL = {
  name: "",
  phone: "",
  email: "",
  trip: "",
  travellers: 2,
  date: "",
  message: "",
  consent: false,
  company: "", // honeypot
};

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const latin = (s) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v, msg) {
  const errors = {};
  if (v.name.trim().length < 2) errors.name = msg.name;
  const digits = latin(v.phone).replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) errors.phone = msg.phone;
  if (v.email.trim() && !EMAIL.test(v.email.trim())) errors.email = msg.email;
  if (!v.trip) errors.trip = msg.trip;
  if (v.message.trim().length < 10) errors.message = msg.message;
  if (!v.consent) errors.consent = msg.consent;
  return errors;
}

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

const subscribeToToday = () => () => {};
const getToday = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const getServerToday = () => "";

/* Error text that slides open and shut. */
function FieldError({ id, message }) {
  const [lastMessage, setLastMessage] = useState(message);
  if (message && message !== lastMessage) setLastMessage(message);

  return (
    <div
      className={cx(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[var(--ease-smooth-out)]",
        message ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <p
        id={id}
        role={message ? "alert" : undefined}
        className="min-h-0 overflow-hidden"
      >
        <span className="mt-2 flex items-start gap-2 text-sm text-ink">
          <span
            aria-hidden="true"
            className="mt-[0.45rem] h-2 w-2 shrink-0 rounded-full bg-accent"
          />
          {message || lastMessage}
        </span>
      </p>
    </div>
  );
}

/* Floating-label input or textarea. */
function TextField({
  id,
  label,
  error,
  multiline,
  raised,
  className,
  wrap,
  ...props
}) {
  const Tag = multiline ? "textarea" : "input";
  const errId = `${id}-error`;
  return (
    <div data-field data-wrap={wrap} className={className}>
      <div className="relative">
        <Tag
          id={id}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className={cx(
            "peer block w-full rounded-banner border bg-bg/60 px-4 pb-2.5 pt-6 text-[16px] text-ink outline-none transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-transparent",
            multiline && "min-h-[9rem] resize-y",
            error ? "border-accent" : "border-ink/15 hover:border-ink/30",
            "focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/15",
          )}
          {...props}
        />
        <label
          htmlFor={id}
          className={cx(
            "pointer-events-none absolute left-4 origin-left transition-all duration-300 peer-focus:top-2 peer-focus:text-xs peer-focus:text-primary",
            raised
              ? "top-2 text-xs text-ink/55"
              : "top-[1.15rem] text-ink/55 peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs",
          )}
        >
          {label}
        </label>
      </div>
      <FieldError id={errId} message={error} />
    </div>
  );
}

export default function ContactForm({ content, whatsapp, lang }) {
  const isBn = lang === "bn";
  const locale = isBn ? "bn-BD" : "en-US";
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const cardRef = useRef(null);
  const numRef = useRef(null);
  const prevTrav = useRef(INITIAL.travellers);
  const sendingRef = useRef(false);

  const [values, setValues] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const today = useSyncExternalStore(
    subscribeToToday,
    getToday,
    getServerToday,
  );

  const errors = useMemo(
    () => validate(values, content.errors),
    [values, content.errors],
  );
  const show = (key) => (touched[key] || submitted ? errors[key] : undefined);

  const set = (key, value) => setValues((s) => ({ ...s, [key]: value }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const step = (dir) =>
    set("travellers", Math.min(MAX_T, Math.max(MIN_T, values.travellers + dir)));

  /* The traveller number rolls up or down. */
  useIsoLayoutEffect(() => {
    const el = numRef.current;
    const prev = prevTrav.current;
    prevTrav.current = values.travellers;
    if (!el || prev === values.travellers || reduced()) return;
    gsap.fromTo(
      el,
      { yPercent: values.travellers > prev ? 100 : -100 },
      { yPercent: 0, duration: 0.35, ease: EASE.out },
    );
  }, [values.travellers]);

  /* Live WhatsApp message built from what the person has typed so far. */
  const waHref = useMemo(() => {
    const tripLabel = content.trips.find((t) => t.id === values.trip)?.label;
    const text = [
      content.whatsappIntro,
      values.name.trim() && `${content.fields.name}: ${values.name.trim()}`,
      tripLabel && `${content.fields.trip}: ${tripLabel}`,
      `${content.fields.travellers}: ${values.travellers}`,
      values.date && `${content.fields.date}: ${values.date}`,
      values.message.trim() && `${content.fields.message}: ${values.message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");
    return buildWhatsAppHref(whatsapp, text);
  }, [values, content, whatsapp]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sendingRef.current) return;
    setSubmitted(true);

    const errs = validate(values, content.errors);
    const keys = ORDER.filter((k) => errs[k]);
    if (keys.length) {
      const card = cardRef.current;
      if (card && !reduced()) {
        const wraps = keys
          .map((k) => card.querySelector(`[data-wrap="${k}"]`))
          .filter(Boolean);
        gsap.fromTo(
          wraps,
          { x: -10 },
          { x: 0, duration: 0.6, ease: "elastic.out(1, 0.35)", clearProps: "transform" },
        );
      }
      document.getElementById(`contact-${keys[0]}`)?.focus();
      return;
    }

    if (values.company) {
      setStatus("success"); // honeypot: bots see success, nothing is sent
      return;
    }

    sendingRef.current = true;
    setStatus("sending");
    const res = await submitInquiry({
      name: values.name.trim(),
      phone: latin(values.phone).trim(),
      email: values.email.trim(),
      trip: values.trip,
      travellers: values.travellers,
      date: values.date,
      message: values.message.trim(),
      consent: values.consent,
      company: values.company,
      lang,
    });
    sendingRef.current = false;
    setStatus(res.ok ? "success" : "error");
  };

  const reset = () => {
    setValues(INITIAL);
    setTouched({});
    setSubmitted(false);
    setStatus("idle");
  };

  /* Success: circle and check draw, dots burst, text rises. */
  useIsoLayoutEffect(() => {
    if (status !== "success") return;
    const card = cardRef.current;
    if (!card) return;
    card.scrollIntoView({
      behavior: reduced() ? "auto" : "smooth",
      block: "center",
    });
    if (reduced()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.fromTo(
        "[data-s-circle]",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" },
      )
        .fromTo(
          "[data-s-check]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" },
          0.7,
        )
        .fromTo(
          "[data-s-icon]",
          { scale: 0.9 },
          { scale: 1, duration: 0.6, ease: "back.out(3)" },
          0.7,
        )
        .fromTo(
          "[data-s-item]",
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            clearProps: "opacity,visibility,transform",
          },
          0.9,
        );

      const dots = gsap.utils.toArray("[data-s-dot]");
      dots.forEach((dot, i) => {
        const angle = (i / dots.length) * Math.PI * 2;
        const dist = 90 + (i % 3) * 26;
        tl.fromTo(
          dot,
          { x: 0, y: 0, scale: 0, autoAlpha: 1 },
          {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            scale: 1,
            duration: 0.7,
            ease: "power3.out",
          },
          0.85,
        ).to(dot, { autoAlpha: 0, scale: 0.4, duration: 0.5 }, 1.3);
      });
    }, card);

    return () => ctx.revert();
  }, [status]);

  const len = values.message.length;

  return (
    <div
      ref={cardRef}
      data-form-card
      className="relative overflow-hidden rounded-card bg-surface p-[clamp(1.25rem,3vw,3rem)] shadow-card"
    >
      {status === "success" ? (
        <div
          role="status"
          className="flex min-h-[26rem] flex-col items-center justify-center text-center"
        >
          <div className="relative">
            <svg
              data-s-icon
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="h-28 w-28"
              fill="none"
            >
              <circle
                data-s-circle
                cx="60"
                cy="60"
                r="54"
                pathLength="1"
                strokeDasharray="1"
                strokeWidth="3"
                strokeLinecap="round"
                className="stroke-primary"
              />
              <path
                data-s-check
                d="M38 62l15 15 30-34"
                pathLength="1"
                strokeDasharray="1"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-primary"
              />
            </svg>
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                data-s-dot
                aria-hidden="true"
                className={cx(
                  "absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full opacity-0",
                  i % 2 ? "bg-accent" : "bg-primary",
                )}
              />
            ))}
          </div>

          <h3
            data-s-item
            className={cx(
              "mt-8 text-[clamp(1.75rem,1rem_+_1.8vw,2.75rem)] font-light text-ink",
              isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.03em]",
            )}
          >
            {content.success.title}
          </h3>
          <p
            data-s-item
            className={cx(
              "mt-3 max-w-[40ch] text-[clamp(1rem,0.7rem_+_0.4vw,1.125rem)] text-ink/70",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.success.text}
          </p>
          <div data-s-item className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={waHref ?? undefined}
              target={waHref ? "_blank" : undefined}
              rel={waHref ? "noopener noreferrer" : undefined}
              aria-disabled={!waHref || undefined}
              className={cx(
                "inline-flex items-center gap-2 rounded-pill border border-ink/15 px-5 py-3 text-[15px] font-medium text-ink transition-colors hover:border-primary hover:bg-primary hover:text-on-primary",
                FOCUS,
              )}
            >
              <FiMessageCircle className="h-4 w-4" />
              {content.success.whatsapp}
            </a>
            <button
              type="button"
              onClick={reset}
              className={cx(
                "rounded-pill px-5 py-3 text-[15px] font-medium text-ink/70 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-ink",
                FOCUS,
              )}
            >
              {content.success.again}
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} aria-labelledby="contact-form-title">
          <h2
            id="contact-form-title"
            className={cx(
              "text-[clamp(1.5rem,0.8rem_+_1.6vw,2.25rem)] font-light text-ink",
              isBn ? "leading-[1.4]" : "leading-[1.1] tracking-[-0.03em]",
            )}
          >
            {content.title}
          </h2>
          <p
            className={cx(
              "mt-2 max-w-[44ch] text-[clamp(0.9375rem,0.6rem_+_0.4vw,1.0625rem)] text-ink/65",
              isBn ? "leading-[1.7]" : "leading-relaxed",
            )}
          >
            {content.text}
          </p>

          {/* Honeypot */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
          >
            <label>
              Company
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={values.company}
                onChange={(e) => set("company", e.target.value)}
              />
            </label>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <TextField
              id="contact-name"
              name="name"
              wrap="name"
              label={content.fields.name}
              autoComplete="name"
              required
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={blur("name")}
              error={show("name")}
            />
            <TextField
              id="contact-phone"
              name="phone"
              wrap="phone"
              type="tel"
              inputMode="tel"
              label={content.fields.phone}
              autoComplete="tel"
              required
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              onBlur={blur("phone")}
              error={show("phone")}
            />
            <TextField
              id="contact-email"
              name="email"
              wrap="email"
              type="email"
              inputMode="email"
              label={content.fields.email}
              autoComplete="email"
              className="sm:col-span-2"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              onBlur={blur("email")}
              error={show("email")}
            />

            {/* Trip type */}
            <fieldset
              data-field
              data-wrap="trip"
              aria-describedby={show("trip") ? "contact-trip-error" : undefined}
              className="sm:col-span-2"
            >
              <legend className="mb-3 text-sm font-medium text-ink">
                {content.fields.trip}
              </legend>
              <div className="flex flex-wrap gap-2">
                {content.trips.map((t, i) => (
                  <label key={t.id} data-chip className="relative cursor-pointer">
                    <input
                      id={i === 0 ? "contact-trip" : undefined}
                      type="radio"
                      name="trip"
                      value={t.id}
                      checked={values.trip === t.id}
                      onChange={() => {
                        set("trip", t.id);
                        setTouched((s) => ({ ...s, trip: true }));
                      }}
                      className="peer sr-only"
                    />
                    <span className="block rounded-pill border border-ink/15 bg-bg/60 px-4 py-2.5 text-[15px] text-ink transition-[background-color,color,border-color,transform] duration-300 hover:border-ink/40 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-active:scale-95">
                      {t.label}
                    </span>
                  </label>
                ))}
              </div>
              <FieldError id="contact-trip-error" message={show("trip")} />
            </fieldset>

            {/* Travellers stepper */}
            <div data-field data-wrap="travellers">
              <p
                id="contact-travellers-label"
                className="mb-3 text-sm font-medium text-ink"
              >
                {content.fields.travellers}
              </p>
              <div
                role="group"
                aria-labelledby="contact-travellers-label"
                className="inline-flex items-center gap-2 rounded-pill border border-ink/15 bg-bg/60 p-1.5"
              >
                <button
                  type="button"
                  onClick={() => step(-1)}
                  disabled={values.travellers <= MIN_T}
                  aria-label={content.travellersDec}
                  className={cx(
                    "grid h-11 w-11 place-items-center rounded-full text-ink transition-[background-color,color,transform] hover:bg-primary hover:text-on-primary active:scale-90 disabled:pointer-events-none disabled:opacity-35",
                    FOCUS,
                  )}
                >
                  <FiMinus className="h-5 w-5" />
                </button>
                <output
                  aria-live="polite"
                  className="inline-block min-w-[3.5rem] overflow-hidden text-center text-xl tabular-nums text-ink"
                >
                  <span ref={numRef} className="inline-block">
                    {nf.format(values.travellers)}
                  </span>
                </output>
                <button
                  type="button"
                  onClick={() => step(1)}
                  disabled={values.travellers >= MAX_T}
                  aria-label={content.travellersInc}
                  className={cx(
                    "grid h-11 w-11 place-items-center rounded-full text-ink transition-[background-color,color,transform] hover:bg-primary hover:text-on-primary active:scale-90 disabled:pointer-events-none disabled:opacity-35",
                    FOCUS,
                  )}
                >
                  <FiPlus className="h-5 w-5" />
                </button>
              </div>
            </div>

            <TextField
              id="contact-date"
              name="date"
              wrap="date"
              type="date"
              raised
              min={today || undefined}
              label={content.fields.date}
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
            />

            {/* Message with live counter */}
            <div className="sm:col-span-2">
              <TextField
                id="contact-message"
                name="message"
                wrap="message"
                multiline
                maxLength={MAX}
                label={content.fields.message}
                required
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                onBlur={blur("message")}
                error={show("message")}
              />
              <div className="mt-2 flex items-center gap-4 text-xs text-ink/55">
                <span
                  aria-hidden="true"
                  className="h-[3px] flex-1 overflow-hidden rounded-full bg-ink/10"
                >
                  <span
                    className="block h-full origin-left bg-primary transition-transform duration-300"
                    style={{ transform: `scaleX(${len / MAX})` }}
                  />
                </span>
                <span className="tabular-nums">
                  {nf.format(len)} / {nf.format(MAX)}
                </span>
              </div>
            </div>

            {/* Consent */}
            <div data-field data-wrap="consent" className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink/80">
                <input
                  id="contact-consent"
                  type="checkbox"
                  className="peer sr-only"
                  checked={values.consent}
                  onChange={(e) => {
                    set("consent", e.target.checked);
                    setTouched((s) => ({ ...s, consent: true }));
                  }}
                  aria-invalid={show("consent") ? true : undefined}
                  aria-describedby={
                    show("consent") ? "contact-consent-error" : undefined
                  }
                />
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-ink/30 bg-bg transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-checked:[&_path]:[stroke-dashoffset:0]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 fill-none stroke-on-primary"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      pathLength="1"
                      className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-300"
                    />
                  </svg>
                </span>
                <span className={isBn ? "leading-[1.7]" : "leading-relaxed"}>
                  {content.consent}
                </span>
              </label>
              <FieldError id="contact-consent-error" message={show("consent")} />
            </div>

            {status === "error" && (
              <div
                role="alert"
                className="rounded-banner border border-accent bg-accent/10 p-4 text-sm text-ink sm:col-span-2"
              >
                <p className="font-medium">{content.error.title}</p>
                <p className="mt-1 text-ink/70">{content.error.text}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  <a
                    href={waHref ?? undefined}
                    target={waHref ? "_blank" : undefined}
                    rel={waHref ? "noopener noreferrer" : undefined}
                    aria-disabled={!waHref || undefined}
                    className="font-medium underline decoration-primary decoration-2 underline-offset-4"
                  >
                    {content.error.whatsapp}
                  </a>
                  <a
                    href={content.error.email.href}
                    className="font-medium underline decoration-primary decoration-2 underline-offset-4"
                  >
                    {content.error.email.text}
                  </a>
                </div>
              </div>
            )}

            <div data-submit className="sm:col-span-2">
              <BookNowButton
                type="submit"
                text={status === "sending" ? content.sending : content.submit}
                icon={FiSend}
                className="w-full"
              />
              <p className="mt-4 text-center text-sm text-ink/60">
                {content.or}{" "}
                <a
                  href={waHref ?? undefined}
                  target={waHref ? "_blank" : undefined}
                  rel={waHref ? "noopener noreferrer" : undefined}
                  aria-disabled={!waHref || undefined}
                  className={cx(
                    "inline-flex items-center gap-1.5 font-medium text-ink underline decoration-primary decoration-2 underline-offset-4",
                    FOCUS,
                  )}
                >
                  <FiMessageCircle className="h-4 w-4" />
                  {content.whatsappAlt}
                </a>
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

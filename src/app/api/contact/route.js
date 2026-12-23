import { NextResponse } from "next/server";
import { getBookingOptions } from "@/lib/api/get-booking-options";

const clean = (value, max) =>
  String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, max);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  if (Number(request.headers.get("content-length") || 0) > 10_000) {
    return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  // Honeypot: bots fill this hidden field. Pretend it worked.
  if (body?.company) return NextResponse.json({ ok: true });

  const data = {
    name: clean(body.name, 120),
    phone: clean(body.phone, 40),
    email: clean(body.email, 160),
    trip: clean(body.trip, 20),
    travellers: Math.min(Math.max(parseInt(body.travellers, 10) || 1, 1), 30),
    date: clean(body.date, 10),
    message: String(body.message ?? "").replace(/\r/g, "").trim().slice(0, 600),
    lang: body.lang === "bn" ? "bn" : "en",
  };

  const { contactTrips } = await getBookingOptions();
  const TRIPS = new Set(contactTrips);

  const digits = data.phone.replace(/\D/g, "");
  const valid =
    data.name.length >= 2 &&
    digits.length >= 7 &&
    digits.length <= 15 &&
    TRIPS.has(data.trip) &&
    data.message.length >= 10 &&
    (!data.email || EMAIL.test(data.email)) &&
    body.consent === true;

  if (!valid) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503 },
    );
  }

  const summary = [
    "New website enquiry",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    data.email && `Email: ${data.email}`,
    `Trip: ${data.trip}`,
    `Travellers: ${data.travellers}`,
    data.date && `Date: ${data.date}`,
    `Language: ${data.lang}`,
    "",
    data.message,
  ]
    .filter((line) => line !== "" && line !== false && line !== undefined)
    .join("\n");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // `text` (Slack-style) and `content` (Discord-style) hold the same summary;
      // Zapier, Make, n8n and similar tools receive every field.
      body: JSON.stringify({ text: summary, content: summary, ...data }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: "upstream" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}

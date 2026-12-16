import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { dbConnect } from "@/lib/mongodb";
import Inquiry from "@/models/Inquiry";
import { consumeRateLimit } from "@/lib/rate-limit";

/**
 * POST /api/inquiries — the only public write endpoint.
 *
 * Mongoose needs Node APIs, so the runtime is pinned to nodejs (never Edge).
 * There is intentionally no GET handler: inquiries are not readable publicly.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+()\d\s.-]{7,32}$/;
const MAX_BODY_BYTES = 20_000;

const text = (value) => (typeof value === "string" ? value.trim() : "");
const json = (body, init) => NextResponse.json(body, init);

async function getClientIp() {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return store.get("x-real-ip") ?? "unknown";
}

function validate({ name, email, phone, message }) {
  const errors = {};

  if (name.length < 2 || name.length > 80) {
    errors.name = "Please enter your name (2–80 characters).";
  }
  if (email.length > 160 || !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = "Please enter a valid phone number, or leave it blank.";
  }
  if (message.length < 10 || message.length > 3000) {
    errors.message = "Please write between 10 and 3000 characters.";
  }

  return errors;
}

export async function POST(request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "Unsupported content type." }, { status: 415 });
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: "Request is too large." }, { status: 413 });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: hidden from humans, irresistible to simple bots. Answer with a
  // normal-looking success so the bot does not learn anything, but store nothing.
  if (text(payload.website).length > 0) {
    return json({ ok: true }, { status: 200 });
  }

  const name = text(payload.name);
  const email = text(payload.email).toLowerCase();
  const phone = text(payload.phone);
  const message = text(payload.message);

  const errors = validate({ name, email, phone, message });
  if (Object.keys(errors).length > 0) {
    return json(
      { ok: false, error: "Please check the highlighted fields.", errors },
      { status: 400 }
    );
  }

  try {
    const limit = await consumeRateLimit({ identifier: await getClientIp() });

    if (!limit.allowed) {
      return json(
        {
          ok: false,
          error: "Too many enquiries from this connection. Please try again shortly.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    await dbConnect();
    const inquiry = await Inquiry.create({
      name,
      email,
      phone,
      message,
      source: "contact-form",
      status: "new",
    });

    return json({ ok: true, id: String(inquiry._id) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return json(
        { ok: false, error: "Please check the details you entered." },
        { status: 422 }
      );
    }

    // Log the error type only — never the payload, URI or driver details.
    console.error("Inquiry submission failed:", error?.name ?? "UnknownError");

    return json(
      {
        ok: false,
        error: "We could not send your enquiry right now. Please call or WhatsApp the studio.",
      },
      { status: 500 }
    );
  }
}

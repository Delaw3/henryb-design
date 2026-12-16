"use client";

import { useState } from "react";
import { CATEGORY_DEFINITIONS } from "@/data/categoryLabels";
import { ArrowUpRight, Mail } from "@/components/ui/icons";

const fieldClass =
  "w-full border-b border-line bg-transparent py-3 text-sm text-ink outline-none transition-colors placeholder:text-stone/70 focus:border-ink";
const labelClass = "eyebrow mb-1 block !text-[0.58rem]";
const errorClass = "mt-1.5 text-[0.7rem] leading-relaxed text-ember";

const IDLE = { status: "idle", message: "", errors: {} };

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className={errorClass}>
      {children}
    </p>
  );
}

/**
 * Enquiry form — posts to /api/inquiries and reflects loading, success and
 * validation states. Server validation is authoritative; the client only
 * surfaces the returned messages.
 */
export default function ContactForm() {
  const [state, setState] = useState(IDLE);
  const busy = state.status === "submitting";
  const errors = state.errors ?? {};

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const type = String(data.get("type") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      // The API stores one message field; keep the chosen service with it.
      message: type ? `Project type: ${type}\n\n${message}` : message,
      website: String(data.get("website") ?? ""),
    };

    setState({ status: "submitting", message: "", errors: {} });

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const fieldErrors = result?.errors ?? {};
        setState({
          status: "error",
          message:
            result?.error ?? "Something went wrong. Please try again or WhatsApp the studio.",
          errors: fieldErrors,
        });

        const firstField = Object.keys(fieldErrors)[0];
        if (firstField) document.getElementById(firstField)?.focus();
        return;
      }

      form.reset();
      setState({
        status: "success",
        message: "Thank you — your enquiry has reached the studio. We will reply by email or phone shortly.",
        errors: {},
      });
    } catch {
      setState({
        status: "error",
        message:
          "We could not reach the studio just now. Please check your connection, or WhatsApp us instead.",
        errors: {},
      });
    }
  }

  if (state.status === "success") {
    return (
      <div role="status" aria-live="polite" className="border border-line bg-ivory/70 p-6 sm:p-8">
        <Mail className="h-6 w-6 text-ember" />
        <p className="mt-4 font-display text-2xl">Enquiry received</p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-espresso/70">{state.message}</p>
        <button
          type="button"
          className="btn btn-outline-dark mt-6"
          onClick={() => setState(IDLE)}
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-6" aria-busy={busy}>
      {/* Honeypot — hidden from people and assistive tech, filled only by bots. */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="name">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className={fieldClass}
            placeholder="Ada Okeke"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          <FieldError id="name-error">{errors.name}</FieldError>
        </div>

        <div>
          <label className={labelClass} htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="email"
            className={fieldClass}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          <FieldError id="email-error">{errors.email}</FieldError>
        </div>

        <div>
          <label className={labelClass} htmlFor="phone">
            Phone <span className="normal-case tracking-normal text-stone">(optional)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            maxLength={32}
            autoComplete="tel"
            className={fieldClass}
            placeholder="0800 000 0000"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
          />
          <FieldError id="phone-error">{errors.phone}</FieldError>
        </div>

        <div>
          <label className={labelClass} htmlFor="type">
            Project type
          </label>
          <select id="type" name="type" className={fieldClass} defaultValue="Interior design">
            <option value="Interior design">Interior design</option>
            <option value="Exterior design">Exterior design</option>
            <option value="Furniture">Furniture</option>
            {CATEGORY_DEFINITIONS.map((category) => (
              <option key={category.slug} value={category.label}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="message">
          Tell us about the space
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={3000}
          className={`${fieldClass} resize-none`}
          placeholder="Location, size, timeline and what you would like the space to feel like."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        <FieldError id="message-error">{errors.message}</FieldError>
      </div>

      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={busy}
          className="btn btn-dark disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Sending…" : "Send enquiry"}
          {!busy && <ArrowUpRight className="h-3.5 w-3.5" />}
        </button>
        <p className="max-w-xs text-[0.7rem] leading-relaxed text-stone">
          Your details are used only to reply to this enquiry.
        </p>
      </div>

      <p
        role="alert"
        aria-live="polite"
        className={`min-h-4 text-[0.72rem] leading-relaxed ${
          state.status === "error" ? "text-ember" : "text-stone"
        }`}
      >
        {state.status === "error" ? state.message : ""}
      </p>

    </form>
  );
}

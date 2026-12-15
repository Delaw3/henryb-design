"use client";

import { useState } from "react";
import { CATEGORY_DEFINITIONS } from "@/data/categoryLabels";
import { siteSettings } from "@/data/siteSettings";
import { ArrowUpRight } from "@/components/ui/icons";

const fieldClass =
  "w-full border-b border-line bg-transparent py-3 text-sm text-ink outline-none transition-colors placeholder:text-stone/70 focus:border-ink";
const labelClass = "eyebrow mb-1 block !text-[0.58rem]";

/**
 * Phase 1 has no backend, so the enquiry form composes an email in the
 * visitor's own mail client. Nothing is stored or transmitted by this site.
 */
export default function ContactForm() {
  const [status, setStatus] = useState("");
  const categories = CATEGORY_DEFINITIONS;

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const type = String(data.get("type") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const subject = `Project enquiry — ${type || "Interior design"}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      type ? `Project type: ${type}` : null,
      "",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const mailtoUrl = `${siteSettings.contact.emailHref}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    // A real anchor click is the most reliable way to hand a mailto: URL to
    // the operating system (the Next router only handles internal routes).
    const link = document.createElement("a");
    link.href = mailtoUrl;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setStatus("Your email app should now be open with the enquiry ready to send.");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate={false}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="name">
            Your name
          </label>
          <input id="name" name="name" type="text" required autoComplete="name" className={fieldClass} placeholder="Ada Okeke" />
        </div>
        <div>
          <label className={labelClass} htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={fieldClass} placeholder="you@example.com" />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">
            Phone <span className="normal-case tracking-normal text-stone">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={fieldClass} placeholder="0800 000 0000" />
        </div>
        <div>
          <label className={labelClass} htmlFor="type">
            Project type
          </label>
          <select id="type" name="type" className={fieldClass} defaultValue="Interior design">
            <option value="Interior design">Interior design</option>
            <option value="Exterior design">Exterior design</option>
            <option value="Furniture">Furniture</option>
            {categories.map((category) => (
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
          className={`${fieldClass} resize-none`}
          placeholder="Location, size, timeline and what you would like the space to feel like."
        />
      </div>

      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" className="btn btn-dark">
          Send enquiry
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
        <p className="max-w-xs text-[0.7rem] leading-relaxed text-stone">
          This opens your email app — nothing is stored on this website.
        </p>
      </div>

      <p role="status" aria-live="polite" className="min-h-4 text-[0.72rem] text-ember">
        {status}
      </p>
    </form>
  );
}

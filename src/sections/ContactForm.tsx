"use client";

import Script from "next/script";
import { useState } from "react";
import { HiArrowRight, HiOutlineCheckCircle } from "react-icons/hi";

declare global {
  interface Window {
    turnstile?: { reset: (widget?: string) => void };
  }
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Status = "idle" | "sending" | "sent";

const field =
  "mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-3 text-fg transition-colors duration-150 placeholder:text-muted/70 focus:border-accent focus:outline-none";

/**
 * Posts straight from the browser to Laravel so its per-IP rate limit and
 * Turnstile check see the visitor, not this server.
 */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setError("Please fill in your name, email and message.");
      return;
    }

    setError(null);
    setStatus("sending");

    try {
      const res = await fetch(`${API_URL}/api/v1/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          website: form.get("website") || undefined,
          turnstile_token: form.get("cf-turnstile-response") || undefined,
        }),
      });

      if (res.ok) {
        setStatus("sent");
        return;
      }

      setError(await errorMessage(res));
    } catch {
      setError("Couldn't reach the server. Please check your connection and try again.");
    }

    setStatus("idle");
    window.turnstile?.reset();
  };

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-8">
        <HiOutlineCheckCircle aria-hidden className="size-8 text-status-text" />
        <p className="text-xl font-semibold">Thanks for getting in touch!</p>
        <p className="text-muted">I&apos;ll reply by email, usually within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Name
          <input className={field} type="text" name="name" autoComplete="name" maxLength={100} required />
        </label>
        <label className="text-sm font-medium">
          Email
          <input className={field} type="email" name="email" autoComplete="email" maxLength={255} required />
        </label>
      </div>
      <label className="text-sm font-medium">
        Message
        <textarea
          className={`${field} min-h-36 resize-y`}
          name="message"
          placeholder="A few lines about your project or role"
          maxLength={5000}
          required
        />
      </label>

      {/* Honeypot: hidden from people, so only bots fill it in. */}
      <div className="sr-only" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {TURNSTILE_SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} />
        </>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-accent px-6 font-medium text-accent-fg transition-[filter,translate] duration-150 hover:-translate-y-px hover:brightness-110 disabled:translate-y-0 disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send message"}
        {status !== "sending" && <HiArrowRight aria-hidden className="size-4" />}
      </button>
    </form>
  );
}

async function errorMessage(res: Response): Promise<string> {
  if (res.status === 429) {
    return "You've sent several messages already. Please try again later.";
  }

  if (res.status === 422) {
    const body = (await res.json().catch(() => null)) as { errors?: Record<string, string[]> } | null;
    const first = body?.errors && Object.values(body.errors)[0]?.[0];
    if (first) {
      return first;
    }
  }

  return "Something went wrong. Please try again.";
}

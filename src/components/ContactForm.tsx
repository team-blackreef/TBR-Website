"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { LIMITS, SERVICE_OPTIONS, validateEnquiry, type FieldErrors } from "@/lib/contact";
import { site } from "@/lib/site";
import { playSendSound, playSentSound } from "@/lib/sendSound";
import { Glyph } from "./Logo";
import { Arrow } from "./Icons";
import styles from "./ContactForm.module.css";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; name: string; email: string } | { kind: "error"; message: string };

// What the Send arrow is doing: fired off with the letter, back after a failed
// send, or shaking its head at a form that is not ready yet.
type Shot = "out" | "back" | "nudge";

// Long enough for the arrow to finish its flight before the page moves on.
const FLIGHT_MS = 750;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The enquiry form, laid out as a letter with a reply slip. */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [shot, setShot] = useState<{ kind: Shot; n: number } | null>(null);
  const [slow, setSlow] = useState(false);
  const fire = (kind: Shot) => setShot((s) => ({ kind, n: (s?.n ?? 0) + 1 }));

  // Chime as the tick is drawn on "Message sent" (it starts 0.5s in), or at once
  // when motion is reduced and the tick appears straight away.
  useEffect(() => {
    if (status.kind !== "sent") return;
    playSentSound(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.5);
  }, [status.kind]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: fd.get("name"),
      email: fd.get("email"),
      company: fd.get("company"),
      service: fd.get("service"),
      message: fd.get("message"),
      consent: fd.get("consent") === "on",
      website: fd.get("website"),
    };

    const check = validateEnquiry(payload);
    if (!check.ok) {
      setErrors(check.errors);
      const first = Object.keys(check.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      fire("nudge");
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    fire("out");
    playSendSound();
    // Only say "Sending…" if the server is slow to answer.
    const slowTimer = window.setTimeout(() => setSlow(true), FLIGHT_MS);

    try {
      const [res] = await Promise.all([
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
        wait(FLIGHT_MS),
      ]);
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: FieldErrors };

      if (res.ok) {
        setStatus({ kind: "sent", name: check.value.name, email: check.value.email });
        form.reset();
        return;
      }
      if (data.error === "not_configured" || data.error === "send_failed") {
        // Hand the enquiry to the visitor's own email app so it is never lost.
        const v = check.value;
        const body = `${v.message}\n\nName: ${v.name}\nCompany: ${v.company || "-"}\nNeeds: ${v.service}`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry: ${v.service}`)}&body=${encodeURIComponent(body)}`;
        setStatus({
          kind: "error",
          message: `We opened your email app with your message filled in. If nothing opened, email us at ${site.email}.`,
        });
        fire("back");
        return;
      }
      if (data.fields) setErrors(data.fields);
      setStatus({ kind: "error", message: data.error ?? "The message was not sent. Try again, or email us directly." });
      fire("back");
    } catch {
      await wait(FLIGHT_MS);
      setStatus({ kind: "error", message: `The message was not sent because the connection dropped. Try again, or email ${site.email}.` });
      fire("back");
    } finally {
      window.clearTimeout(slowTimer);
      setSlow(false);
    }
  }

  if (status.kind === "sent") {
    return (
      <div className={`${styles.letter} ${styles.sent}`} role="status">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" className={styles.ring} />
          <path d="M15 24.5l6 6 12-13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.tick} />
        </svg>
        <h2 className={styles.to}>Message sent.</h2>
        <p>
          Thanks, {status.name}. We will reply to {status.email} within one business day.
        </p>
        <button type="button" className="btn btn-ink" onClick={() => setStatus({ kind: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  const field = (name: keyof FieldErrors) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const err = (name: keyof FieldErrors) =>
    errors[name] ? (
      <p id={`${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <form className={styles.letter} onSubmit={onSubmit} noValidate aria-labelledby="letter-to">
      <div className={styles.sheet}>
        <div className={styles.head}>
          <p id="letter-to" className={styles.to}>
            To Team BlackReef
          </p>
          <Glyph className={styles.mark} />
        </div>

        <fieldset className={styles.re} {...field("service")}>
          <legend>Re:</legend>
          {SERVICE_OPTIONS.map((opt, i) => (
            <label key={opt} className={styles.chip}>
              <input type="radio" name="service" value={opt} defaultChecked={i === 0} />
              <span>{opt}</span>
            </label>
          ))}
        </fieldset>
        {err("service")}

        <label className={styles.message}>
          <span className="sr-only">About the project</span>
          <textarea
            name="message"
            rows={5}
            maxLength={LIMITS.message}
            placeholder="Dear Team BlackReef, here is what we want to build, who it is for, and when we need it…"
            required
            {...field("message")}
          />
        </label>
        {err("message")}
      </div>

      <div className={styles.perforation} aria-hidden="true" />

      <div className={styles.slip}>
        <p className={styles.slipTitle}>Reply slip</p>
        <div className={styles.row}>
          <label className={styles.field}>
            <span className="sr-only">Name</span>
            <input name="name" autoComplete="name" maxLength={LIMITS.name} placeholder="Your name" required {...field("name")} />
            {err("name")}
          </label>
          <label className={styles.field}>
            <span className="sr-only">Email</span>
            <input name="email" type="email" autoComplete="email" maxLength={LIMITS.email} placeholder="Email" required {...field("email")} />
            {err("email")}
          </label>
        </div>
        <div className={styles.row}>
          <label className={styles.field}>
            <span className="sr-only">Company, optional</span>
            <input name="company" autoComplete="organization" maxLength={LIMITS.company} placeholder="Company (optional)" {...field("company")} />
            {err("company")}
          </label>
          <button
            type="submit"
            className={`btn btn-ink ${styles.send}`}
            disabled={status.kind === "sending"}
            aria-busy={status.kind === "sending" || undefined}
            data-fired={shot?.kind === "out" || undefined}
          >
            {status.kind === "sending" && slow ? "Sending…" : "Send"}
            {/* A new key restarts the animation each time. */}
            <span key={shot?.n ?? 0} className={styles.shot} data-shot={shot?.kind} aria-hidden="true">
              <span className={styles.streak} />
              <Arrow className={styles.arrow} />
              {status.kind === "sending" ? <span className={styles.spinner} /> : null}
            </span>
          </button>
        </div>

        {/* Hidden from people; bots tend to fill it in. */}
        <div className={styles.trap} aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <label className={styles.consent}>
          <input type="checkbox" name="consent" required {...field("consent")} />
          <span>
            Team BlackReef may use these details to reply to this enquiry, as described in the{" "}
            <Link href="/privacy">privacy policy</Link>.
          </span>
        </label>
        {err("consent")}

        <p className={styles.status} role="status" aria-live="polite">
          {status.kind === "error" ? status.message : ""}
        </p>
      </div>
    </form>
  );
}

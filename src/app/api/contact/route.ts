import { after } from "next/server";
import { validateEnquiry } from "@/lib/contact";
import { notifyDiscord } from "@/lib/discord";

/**
 * Receives a project enquiry, emails it to the team through Resend, then posts
 * it to their private Discord channel if one is set up. Nothing is stored here. Configure with RESEND_API_KEY, CONTACT_TO_EMAIL and
 * CONTACT_FROM_EMAIL; without them the route answers 503 and the form falls
 * back to opening the visitor's email app.
 */

const MAX_BODY_BYTES = 16 * 1024;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 5;

// In-memory, per instance. Resets on restart; enough to stop casual abuse of one instance.
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return recent.length > MAX_PER_WINDOW;
}

function originHost(origin: string) {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

function json(body: object, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  // Reject cross-site posts: browsers always send Origin on POST.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && originHost(origin) !== host) {
    return json({ error: "This form can only be sent from the Team BlackReef website." }, 403);
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "Send the form as JSON." }, 415);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) {
    return json({ error: "Too many messages from this connection. Try again in 15 minutes, or email us directly." }, 429);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "The message is too long." }, 413);

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return json({ error: "The form data could not be read." }, 400);
  }

  // Honeypot: a field people never see. Bots that fill it get a quiet success.
  if (data && typeof data === "object" && (data as Record<string, unknown>).website) {
    return json({ ok: true }, 200);
  }

  const result = validateEnquiry(data);
  if (!result.ok) return json({ error: "Some fields need attention.", fields: result.errors }, 400);

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return json({ error: "not_configured" }, 503);
  }

  const e = result.value;
  const text = [
    `Name: ${e.name}`,
    `Email: ${e.email}`,
    `Company: ${e.company || "Not given"}`,
    `Needs: ${e.service}`,
    "",
    e.message,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_TO_EMAIL.split(",").map((s) => s.trim()),
        reply_to: e.email,
        subject: `New enquiry: ${e.service} from ${e.name.replace(/[\r\n]+/g, " ")}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("contact: email provider returned", res.status);
      return json({ error: "send_failed" }, 502);
    }
  } catch (err) {
    console.error("contact: email provider unreachable", err instanceof Error ? err.name : "unknown");
    return json({ error: "send_failed" }, 502);
  }

  // After the reply, so the visitor never waits on Discord.
  after(() => notifyDiscord(e));

  return json({ ok: true }, 200);
}

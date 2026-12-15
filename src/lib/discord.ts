import type { Enquiry } from "@/lib/contact";

const WEBHOOK = /^https:\/\/(?:\w+\.)?discord\.com\/api\/webhooks\//;

// Discord allows 4096 characters here and the form allows 5000. Escaping adds more.
const MAX_MESSAGE = 3500;

/** Show visitors' text as typed, so nobody can dress up a link as something else. */
const plain = (text: string) => text.replace(/[\\`*_~|<>[\]()#:@-]/g, "\\$&");

function shorten(text: string) {
  if (text.length <= MAX_MESSAGE) return text;
  // Don't leave half an escape at the cut.
  return `${text.slice(0, MAX_MESSAGE).replace(/\\+$/, "")}…\n\n(Cut short. The full message is in the email.)`;
}

/** Build the Discord message for an enquiry. */
export function enquiryMessage(e: Enquiry) {
  return {
    username: "Website enquiries",
    // Nobody gets pinged by text typed into a public form.
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: "New enquiry",
        description: shorten(plain(e.message)),
        fields: [
          { name: "Name", value: plain(e.name), inline: true },
          { name: "Email", value: plain(e.email), inline: true },
          { name: "Company", value: e.company ? plain(e.company) : "Not given", inline: true },
          { name: "Needs", value: e.service, inline: true },
        ],
      },
    ],
  };
}

/**
 * Post an enquiry to the team's private Discord channel. Does nothing without
 * DISCORD_ENQUIRY_WEBHOOK_URL, and never throws: the email is the copy that
 * counts, so a Discord outage must not look like a failed enquiry.
 */
export async function notifyDiscord(e: Enquiry) {
  const url = process.env.DISCORD_ENQUIRY_WEBHOOK_URL;
  if (!url) return;
  if (!WEBHOOK.test(url)) {
    console.error("contact: DISCORD_ENQUIRY_WEBHOOK_URL is not a Discord webhook address");
    return;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiryMessage(e)),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("contact: Discord returned", res.status);
  } catch (err) {
    // Only the error's name: the full message could include the webhook address, which is a secret.
    console.error("contact: Discord unreachable", err instanceof Error ? err.name : "unknown");
  }
}

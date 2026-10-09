// Shared between the contact form and the API route so both enforce the same rules.

export const SERVICE_OPTIONS = ["Website", "Mobile app", "Custom software", "Product design", "Care and support", "Not sure yet"] as const;
export const BUDGET_OPTIONS = ["Under Rs 100,000", "Rs 100,000 to 300,000", "Rs 300,000 to 1,000,000", "Over Rs 1,000,000", "Not sure yet"] as const;

export const LIMITS = { name: 100, email: 254, company: 120, message: 5000, messageMin: 10 } as const;

export type Enquiry = {
  name: string;
  email: string;
  company: string;
  service: (typeof SERVICE_OPTIONS)[number];
  budget: (typeof BUDGET_OPTIONS)[number] | "";
  message: string;
  consent: boolean;
};

export type FieldErrors = Partial<Record<keyof Enquiry, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Validates untrusted input. Returns the clean enquiry, or the errors to show per field. */
export function validateEnquiry(input: unknown): { ok: true; value: Enquiry } | { ok: false; errors: FieldErrors } {
  const body = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const errors: FieldErrors = {};

  const name = str(body.name);
  const email = str(body.email);
  const company = str(body.company);
  const service = str(body.service);
  const budget = str(body.budget);
  const message = str(body.message);
  const consent = body.consent === true;

  if (!name) errors.name = "Enter your name.";
  else if (name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`;

  if (!email) errors.email = "Enter your email address.";
  else if (email.length > LIMITS.email || !EMAIL.test(email)) errors.email = "Enter an email address like name@company.com.";

  if (company.length > LIMITS.company) errors.company = `Keep the company name under ${LIMITS.company} characters.`;

  if (!(SERVICE_OPTIONS as readonly string[]).includes(service)) errors.service = "Choose what you need.";

  if (budget && !(BUDGET_OPTIONS as readonly string[]).includes(budget)) errors.budget = "Choose a budget from the list.";

  if (message.length < LIMITS.messageMin) errors.message = "Tell us a little about the project, at least a sentence.";
  else if (message.length > LIMITS.message) errors.message = `Keep the message under ${LIMITS.message} characters.`;

  if (!consent) errors.consent = "Confirm we can use these details to reply.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      email,
      company,
      service: service as Enquiry["service"],
      budget: budget as Enquiry["budget"],
      message,
      consent,
    },
  };
}

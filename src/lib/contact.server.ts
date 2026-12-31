import { getRequest } from "@tanstack/react-start/server";
import { assertSameSiteRequest, CrossSiteRequestError } from "./auth/isolation.server.ts";
import {
  contactSchema,
  fieldErrorsFromZod,
  type ContactFieldErrors,
} from "./contact-schema.ts";
import { env } from "./env.server.ts";

/** The only allowed recipient. Never take this from the form. */
export const CONTACT_RECIPIENT = "chris.lopresti@gmail.com";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const hits = new Map<string, number[]>();

export type ContactSubmitResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: ContactFieldErrors };

function currentRequest(): Request | null {
  try {
    return getRequest() ?? null;
  } catch {
    return null;
  }
}

function clientIp(): string {
  const request = currentRequest();
  if (!request) return "unknown";
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

function guardSameSite(): ContactSubmitResult | null {
  try {
    assertSameSiteRequest();
    return null;
  } catch (error) {
    if (error instanceof CrossSiteRequestError) {
      return { ok: false, error: "The note could not be sent. Please try again later." };
    }
    return null;
  }
}

function tooManyRequests(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function honeypotFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

export async function handleContactSubmission(input: unknown): Promise<ContactSubmitResult> {
  const blocked = guardSameSite();
  if (blocked) return blocked;

  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  if (honeypotFilled(raw.website)) {
    return { ok: true };
  }

  const parsed = contactSchema.safeParse({
    name: raw.name,
    email: raw.email,
    message: raw.message,
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Check the form and try again.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  if (tooManyRequests(clientIp(), Date.now())) {
    return { ok: false, error: "Too many notes from this connection. Try again later." };
  }

  const apiKey = env("RESEND_API_KEY");
  if (!apiKey) {
    return { ok: false, error: "The note could not be sent right now. Please try again later." };
  }

  const timestamp = new Date().toISOString();
  const { name, email, message } = parsed.data;
  const from = env("CONTACT_FROM_EMAIL") ?? "Chris LoPresti Website <onboarding@resend.dev>";
  const subjectName = name.replaceAll(/[\r\n]+/g, " ").slice(0, 80);

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Timestamp: ${timestamp}`,
    "",
    message,
  ].join("\n");

  const html = `
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Timestamp:</strong> ${escapeHtml(timestamp)}</p>
    <p>${escapeHtml(message).replaceAll("\n", "<br>")}</p>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [CONTACT_RECIPIENT],
        reply_to: email,
        subject: `Note from ${subjectName}`,
        text,
        html,
      }),
    });

    if (!response.ok) {
      return { ok: false, error: "The note could not be sent. Please try again later." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "The note could not be sent. Please try again later." };
  }
}

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONTACT_RECIPIENT, handleContactSubmission } from "./contact.server.ts";

describe("contact submission", () => {
  it("hardcodes the only allowed recipient", () => {
    assert.equal(CONTACT_RECIPIENT, "chris.lopresti@gmail.com");
  });

  it("requires name and a real email on the server", async () => {
    const missingName = await handleContactSubmission({
      name: "  ",
      email: "visitor@example.com",
      message: "Hello",
    });
    assert.equal(missingName.ok, false);
    if (!missingName.ok) assert.equal(missingName.fieldErrors?.name, "Add your name.");

    const badEmail = await handleContactSubmission({
      name: "Ada",
      email: "not-an-email",
      message: "Hello",
    });
    assert.equal(badEmail.ok, false);
    if (!badEmail.ok) assert.equal(badEmail.fieldErrors?.email, "Enter a real email.");
  });

  it("sends only to the hardcoded recipient and ignores a form-supplied to address", async () => {
    const originalFetch = globalThis.fetch;
    const originalKey = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = "test-resend-key";
    let payload: { from?: unknown; to?: unknown; reply_to?: unknown } | undefined;
    globalThis.fetch = (async (_url, init) => {
      payload = JSON.parse(String(init?.body ?? "{}")) as {
        from?: unknown;
        to?: unknown;
        reply_to?: unknown;
      };
      return new Response(JSON.stringify({ id: "email_test" }), { status: 200 });
    }) as typeof fetch;
    try {
      const result = await handleContactSubmission({
        name: "Ada",
        email: "ada@example.com",
        message: "Hello",
        to: "someone-else@example.com",
      });
      assert.deepEqual(result, { ok: true });
      assert.equal(payload?.from, "Chris LoPresti Website <onboarding@resend.dev>");
      assert.deepEqual(payload?.to, ["chris.lopresti@gmail.com"]);
      assert.equal(payload?.reply_to, "ada@example.com");
    } finally {
      globalThis.fetch = originalFetch;
      if (originalKey === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = originalKey;
    }
  });

  it("treats a filled honeypot as success without sending", async () => {
    const originalFetch = globalThis.fetch;
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return new Response("nope", { status: 500 });
    }) as typeof fetch;
    try {
      const result = await handleContactSubmission({
        name: "Bot",
        email: "bot@example.com",
        message: "spam",
        website: "https://spam.test",
      });
      assert.deepEqual(result, { ok: true });
      assert.equal(called, false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

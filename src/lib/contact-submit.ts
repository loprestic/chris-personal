import { createServerFn } from "@tanstack/react-start";
import type { ContactSubmitResult } from "./contact.server";

export const submitContact = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<ContactSubmitResult> => {
    const { handleContactSubmission } = await import("./contact.server");
    return handleContactSubmission(data);
  });

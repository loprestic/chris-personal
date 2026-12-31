import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Add your name.").max(80),
  email: z.string().trim().email("Enter a real email.").max(254),
  message: z.string().trim().min(1, "Write a short note.").max(2000),
});

export type ContactNote = z.infer<typeof contactSchema>;
export type ContactFieldErrors = Partial<Record<keyof ContactNote, string>>;

export function fieldErrorsFromZod(error: z.ZodError): ContactFieldErrors {
  const next: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "name" || key === "email" || key === "message") {
      next[key] ??= issue.message;
    }
  }
  return next;
}

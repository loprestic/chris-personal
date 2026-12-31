import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { contactSchema, fieldErrorsFromZod, type ContactFieldErrors } from "@/lib/contact-schema";
import { submitContact } from "@/lib/contact-submit";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [{ title: "Contact · Christopher LoPresti" }],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = contactSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      message: form.get("message"),
    });
    if (!parsed.success) {
      setErrors(fieldErrorsFromZod(parsed.error));
      setFormError(null);
      return;
    }

    setPending(true);
    setErrors({});
    setFormError(null);
    try {
      const result = await submitContact({
        data: {
          ...parsed.data,
          website: String(form.get("website") ?? ""),
        },
      });
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setFormError(result.error);
        return;
      }
      setSent(true);
    } catch {
      setFormError("The note could not be sent. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <p className="text-sm tracking-widest text-accent uppercase">Contact</p>
        <h1 className="font-serif text-4xl leading-tight text-fg sm:text-5xl">Write a note</h1>
        <p className="max-w-xl text-base leading-relaxed text-muted">
          Name and email are required. The note is sent when you submit the form.
        </p>
      </header>

      {sent ? (
        <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-6">
          <p className="font-serif text-2xl text-fg">Note sent.</p>
          <p className="text-muted">Thanks. Your note was sent.</p>
          <button
            type="button"
            className="inline-flex min-h-11 w-fit items-center rounded-md border border-line px-5 text-sm text-fg transition-colors duration-200 hover:border-accent"
            onClick={() => {
              setSent(false);
              setFormError(null);
            }}
          >
            Write another
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <Field label="Name" name="name" error={errors.name} autoComplete="name" required />
          <Field
            label="Email"
            name="email"
            type="email"
            error={errors.email}
            autoComplete="email"
            required
          />
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="message" className="text-sm text-fg">
              Note
            </label>
            <textarea
              id="message"
              name="message"
              rows={6}
              required
              className="min-h-32 w-full rounded-md border border-line bg-surface px-4 py-3 text-fg placeholder:text-muted"
              placeholder="What should I know?"
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? "message-error" : undefined}
            />
            {errors.message ? (
              <p id="message-error" className="text-sm text-accent">
                {errors.message}
              </p>
            ) : null}
          </div>
          {formError ? <p className="text-sm text-accent">{formError}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 w-fit items-center rounded-md bg-accent px-5 text-sm font-medium text-bg transition-opacity duration-200 hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send note"}
          </button>
        </form>
      )}
    </article>
  );
}

function Field({
  label,
  name,
  error,
  type = "text",
  autoComplete,
  required,
}: {
  label: string;
  name: string;
  error?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm text-fg">
        {label}
        {required ? <span className="text-muted"> (required)</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        className="min-h-11 w-full rounded-md border border-line bg-surface px-4 text-fg placeholder:text-muted"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error ? (
        <p id={errorId} className="text-sm text-accent">
          {error}
        </p>
      ) : null}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [{ title: "Contact · Christopher LoPresti" }],
  }),
  component: Contact,
});

const STORAGE_KEY = "lopresti-note";

const noteSchema = z.object({
  name: z.string().trim().min(1, "Add your name.").max(80),
  email: z.string().trim().email("Enter a real email."),
  message: z.string().trim().min(1, "Write a short note.").max(2000),
});

type Note = z.infer<typeof noteSchema>;
type FieldErrors = Partial<Record<keyof Note, string>>;

function loadNote(): Note | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = noteSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function Contact() {
  const [saved, setSaved] = useState<Note | null>(() => loadNote());
  const [errors, setErrors] = useState<FieldErrors>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = noteSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      message: form.get("message"),
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "message") next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
    setErrors({});
    setSaved(parsed.data);
  }

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <p className="text-sm tracking-widest text-accent uppercase">Contact</p>
        <h1 className="font-serif text-4xl leading-tight text-fg sm:text-5xl">Write a note</h1>
        <p className="max-w-xl text-base leading-relaxed text-muted">
          The note stays in this browser. Nothing is sent to a server, and no address is published
          here.
        </p>
      </header>

      {saved ? (
        <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-6">
          <p className="font-serif text-2xl text-fg">Saved on this device.</p>
          <p className="text-muted">
            Thanks, {saved.name}. Your note is stored locally in this browser only.
          </p>
          <blockquote className="border-l-2 border-accent pl-4 text-fg">{saved.message}</blockquote>
          <button
            type="button"
            className="inline-flex min-h-11 w-fit items-center rounded-md border border-line px-5 text-sm text-fg transition-colors duration-200 hover:border-accent"
            onClick={() => {
              window.localStorage.removeItem(STORAGE_KEY);
              setSaved(null);
            }}
          >
            Write another
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <Field label="Name" name="name" error={errors.name} autoComplete="name" />
          <Field
            label="Email"
            name="email"
            type="email"
            error={errors.email}
            autoComplete="email"
          />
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
          <button
            type="submit"
            className="inline-flex min-h-11 w-fit items-center rounded-md bg-accent px-5 text-sm font-medium text-bg transition-opacity duration-200 hover:opacity-90"
          >
            Save note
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
}: {
  label: string;
  name: string;
  error?: string;
  type?: string;
  autoComplete?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm text-fg">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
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

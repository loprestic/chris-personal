import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [{ title: "Christopher LoPresti" }],
  }),
  component: Home,
});

const FACTS = [
  { label: "Field", value: "Computer engineering" },
  { label: "Degree", value: "PhD" },
  { label: "Home", value: "Shenandoah Valley" },
];

function Home() {
  return (
    <article className="flex flex-col gap-12">
      <header className="flex flex-col gap-5">
        <p className="text-sm tracking-widest text-accent uppercase">Mount Jackson, Virginia</p>
        <h1 className="font-serif text-5xl leading-tight text-fg sm:text-6xl">
          Retired, not finished.
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-muted">
          I spent a career on systems that had to be right. I still like a hard problem, a short
          paragraph, and a tool that stays out of the way.
        </p>
      </header>

      <dl className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
        {FACTS.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-1 bg-surface px-5 py-5">
            <dt className="text-sm text-muted">{fact.label}</dt>
            <dd className="font-serif text-xl text-fg">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to="/about"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-bg no-underline transition-opacity duration-200 hover:opacity-90"
        >
          About
        </Link>
        <Link
          to="/contact"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-line px-5 text-sm text-fg no-underline transition-colors duration-200 hover:border-accent"
        >
          Write a note
        </Link>
      </div>
    </article>
  );
}

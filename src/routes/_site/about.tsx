import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [{ title: "About · Christopher LoPresti" }],
  }),
  component: About,
});

const SECTIONS = [
  {
    title: "Work",
    body: "I trained as a computer engineer and earned a PhD in the field. The career was long and practical: systems that had to hold up, not demos that only looked finished. I am retired now. The habit of taking a problem apart has not retired with me.",
  },
  {
    title: "Place",
    body: "Home is Mount Jackson, Virginia, in the Shenandoah Valley. The town is small. Quiet is a feature, not a gap in the schedule.",
  },
  {
    title: "At home",
    body: "I have been married to Candice since 1983. We have five children and a crowd of grandchildren. These days the interesting work is smaller: a tool, a page, a question worth answering carefully.",
  },
];

function About() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <p className="text-sm tracking-widest text-accent uppercase">About</p>
        <h1 className="font-serif text-4xl leading-tight text-fg sm:text-5xl">A short account</h1>
      </header>
      <div className="flex flex-col">
        {SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-3 border-t border-line py-8">
            <h2 className="font-serif text-2xl text-fg">{section.title}</h2>
            <p className="max-w-xl text-base leading-relaxed text-muted">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

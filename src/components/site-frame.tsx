import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

function isCurrent(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.endsWith(to);
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-surface focus:px-4 focus:py-2 focus:text-fg"
      >
        Skip to content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link to="/" className="flex items-center gap-3 text-fg no-underline">
            <span className="grid size-10 place-items-center rounded-md border border-line font-serif text-sm text-accent">
              CL
            </span>
            <span className="font-serif text-lg leading-none">Christopher LoPresti</span>
          </Link>
          <nav aria-label="Primary" className="flex gap-1">
            {NAV.map((item) => {
              const current = isCurrent(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={current ? "page" : undefined}
                  className={
                    current
                      ? "min-h-11 rounded-md px-3 py-2 text-sm text-fg"
                      : "min-h-11 rounded-md px-3 py-2 text-sm text-muted transition-colors duration-200 hover:text-fg"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Christopher LoPresti</p>
          <p>Mount Jackson, Virginia</p>
        </div>
      </footer>
    </div>
  );
}

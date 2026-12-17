import type { ReactNode } from "react";

/** Eyebrow, the page's only h1, and an optional lead paragraph. Used by every inner page. */
export default function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="max-w-3xl">
      <p className="font-mono text-xs tracking-wider text-accent uppercase">{eyebrow}</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
      {children && <div className="mt-4 text-lg text-muted">{children}</div>}
    </header>
  );
}

/** The standard inner-page wrapper: clears the fixed navbar, centred, padded. */
export const PAGE_MAIN = "mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32";

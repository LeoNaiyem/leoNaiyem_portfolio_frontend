import type { ReactNode } from "react";

/** Monospace eyebrow + large heading used by every home-page section. */
export default function SectionHeading({
  id,
  eyebrow,
  children,
  aside,
}: {
  id: string;
  eyebrow: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-mono text-xs tracking-wider text-accent uppercase">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl font-semibold sm:text-4xl">
          {children}
        </h2>
      </div>
      {aside}
    </div>
  );
}

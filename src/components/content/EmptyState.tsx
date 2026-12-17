import type { ReactNode } from "react";

/** Shown while a section has no entries yet (for example before the API serves it). */
export default function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="mt-10 rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center text-muted">{children}</p>
  );
}

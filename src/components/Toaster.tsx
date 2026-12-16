"use client";

import { useToasts } from "@/lib/toast";

export default function Toaster() {
  const toasts = useToasts();

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4"
    >
      {toasts.map((item) => (
        <p
          key={item.id}
          className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-fg shadow-lg shadow-black/10 transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0"
        >
          {item.message}
        </p>
      ))}
    </div>
  );
}

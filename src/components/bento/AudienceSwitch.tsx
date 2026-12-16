"use client";

import { setAudience, useAudience, type Audience } from "@/lib/audience";

const OPTIONS: { value: Audience; label: string }[] = [
  { value: "client", label: "Client" },
  { value: "recruiter", label: "Recruiter" },
];

/**
 * Reorders the tiles and swaps the buttons for clients or recruiters. The highlight is
 * drawn with CSS from <html data-audience>, so it is right before hydration too.
 */
export default function AudienceSwitch() {
  const audience = useAudience();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span id="audience-label" className="font-mono text-[11px] tracking-wider text-muted uppercase">
        I&apos;m a
      </span>
      <div
        role="group"
        aria-labelledby="audience-label"
        className="relative grid grid-cols-2 rounded-full border border-border bg-bg p-1 text-sm"
      >
        {/* Sliding highlight behind the active option. */}
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-surface shadow-sm ring-1 ring-border transition-transform duration-200 ease-out recruiter:translate-x-full"
        />
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={audience === option.value}
            onClick={() => setAudience(option.value)}
            className={`relative z-10 rounded-full px-4 py-1.5 font-medium transition-colors duration-150 ${
              option.value === "client"
                ? "client:text-fg recruiter:text-muted recruiter:hover:text-fg"
                : "client:text-muted client:hover:text-fg recruiter:text-fg"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

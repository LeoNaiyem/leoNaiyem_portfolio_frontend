"use client";

import { useLayoutEffect, type ReactNode } from "react";

import { reapplyAudience } from "@/lib/audience";

/**
 * The home-page grid. One pointer listener feeds the hovered tile's cursor position
 * to its CSS spotlight (--mx / --my), instead of a listener per tile.
 */
export default function BentoGrid({ children, label }: { children: ReactNode; label: string }) {
  // React's dev-mode remount clears data-audience on <html>. No-op in production.
  useLayoutEffect(reapplyAudience, []);

  return (
    <div
      role="region"
      aria-label={label}
      className="bento"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const tile = (event.target as HTMLElement).closest<HTMLElement>(".tile");
        if (!tile) return;
        const rect = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        tile.style.setProperty("--my", `${event.clientY - rect.top}px`);
      }}
    >
      {children}
    </div>
  );
}

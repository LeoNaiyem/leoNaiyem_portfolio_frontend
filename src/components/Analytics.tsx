"use client";

import { track } from "@vercel/analytics";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { useEffect } from "react";

/**
 * Vercel Web Analytics (page views, no cookies), plus click events for any element with
 * `data-track="Event name"`. One delegated listener, so server components only need the
 * attribute. Each event records where it was clicked (`data-track-from`) and the visitor's
 * audience view (client or recruiter). Custom events need a Vercel Pro plan; on Hobby
 * only page views are counted and `track` does nothing.
 *
 * Off unless built on Vercel (or ANALYTICS=1): the script lives at /_vercel/insights, so
 * elsewhere it would only log a 404 (and cost a Lighthouse best-practices point).
 */
export default function Analytics({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (!target) return;
      track(target.dataset.track!, {
        from: target.dataset.trackFrom ?? location.pathname,
        audience: document.documentElement.dataset.audience ?? "client",
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [enabled]);

  return enabled ? <VercelAnalytics /> : null;
}

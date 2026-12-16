"use client";

import { useId, useLayoutEffect } from "react";
import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi";

import InlineScript from "@/components/InlineScript";

/**
 * Writes the time in `timeZone`, whether it's day there, and the difference from the
 * visitor's clock into the element with `id`. Self-contained on purpose: its source is
 * also inlined as a script that runs before first paint (see below), so it must not
 * reference anything outside itself.
 */
function paintClock(id: string, timeZone: string) {
  const root = document.getElementById(id);
  if (!root) return;

  const now = new Date();
  const parts: Record<string, string> = {};
  new Intl.DateTimeFormat("en-GB", {
    timeZone: timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .formatToParts(now)
    .forEach(function (part) {
      parts[part.type] = part.value;
    });

  const hour = Number(parts.hour);
  const there = Date.UTC(+parts.year, +parts.month - 1, +parts.day, hour, +parts.minute);
  const here = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
  const diff = Math.round((there - here) / 1800000) / 2; // hours, to the nearest half hour
  const size = Math.abs(diff);
  const relative = diff === 0 ? "Same time as you" : size + (size === 1 ? " hour " : " hours ") + (diff > 0 ? "ahead of you" : "behind you");

  const time = root.querySelector("[data-clock-time]");
  const note = root.querySelector("[data-clock-diff]");
  if (time) time.textContent = parts.hour + ":" + parts.minute;
  if (note) note.textContent = relative;
  root.setAttribute("data-day", hour >= 6 && hour < 18 ? "true" : "false");
}

export default function LocalClock({ timeZone }: { timeZone: string }) {
  const id = useId();

  // Soft navigations don't run the inline script, so paint before the browser does,
  // then keep it current. Ticks every 15s so the minute never lags for long.
  useLayoutEffect(() => {
    paintClock(id, timeZone);
    const timer = setInterval(() => paintClock(id, timeZone), 15_000);
    return () => clearInterval(timer);
  }, [id, timeZone]);

  const city = timeZone.split("/").pop()?.replace(/_/g, " ") ?? timeZone;

  return (
    <div id={id} className="group/clock flex flex-1 flex-col justify-end" suppressHydrationWarning>
      <p className="flex items-center gap-2.5">
        <span data-clock-time suppressHydrationWarning className="font-mono text-4xl font-medium tracking-tight tabular-nums">
          --:--
        </span>
        <HiOutlineSun aria-label="Daytime" className="hidden size-6 text-amber-500 group-data-[day=true]/clock:block" />
        <HiOutlineMoon aria-label="Night-time" className="hidden size-6 text-accent group-data-[day=false]/clock:block" />
      </p>
      <p className="mt-1 text-sm text-fg">{city}</p>
      <p data-clock-diff suppressHydrationWarning className="text-sm text-muted">
        &nbsp;
      </p>
      <InlineScript html={`(${paintClock.toString()})(${JSON.stringify(id)},${JSON.stringify(timeZone)})`} />
    </div>
  );
}

/** "17 Dec 2026". Fixed locale and UTC, so server and browser render the same text. */
export function formatDate(iso: string, month: "short" | "long" = "short") {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
}

/** About 220 words a minute, at least 1. Used when the API doesn't send `reading_minutes`. */
export function readingMinutes(markdown: string) {
  return Math.max(1, Math.round(markdown.split(/\s+/).filter(Boolean).length / 220));
}

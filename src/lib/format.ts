/** "17 Dec 2026". Fixed locale and UTC, so server and browser render the same text. */
export function formatDate(iso: string, month: "short" | "long" = "short") {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
}

/** About 220 words a minute, at least 1. Used when the API doesn't send `reading_minutes`. */
export function readingMinutes(markdown: string) {
  return Math.max(1, Math.round(markdown.split(/\s+/).filter(Boolean).length / 220));
}

/**
 * The first paragraph of some Markdown as plain text, for previews such as the Now tile.
 * List items are joined with " · ".
 */
export function markdownPreview(markdown: string) {
  const first = markdown.trim().split(/\n\s*\n/)[0] ?? "";
  const lines = first.split("\n").map((line) => line.trim()).filter(Boolean);
  const isList = lines.length > 1 && lines.every((line) => /^([-*+]|\d+\.)\s+/.test(line));

  return lines
    .map((line) =>
      line
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // images
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links: keep the text
        .replace(/^(#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+)/, "") // headings, quotes, list markers
        .replace(/(\*\*|__|\*|_|~~|`)(.+?)\1/g, "$2") // emphasis and code
        .trim(),
    )
    .join(isList ? " · " : " ");
}

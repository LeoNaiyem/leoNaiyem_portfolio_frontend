import type { Page } from "@playwright/test";

/** Every page, with the mock API's sample slugs. */
export const PAGES = [
  { name: "home", path: "/" },
  { name: "projects", path: "/projects" },
  { name: "case-study", path: "/projects/clinic-erp" },
  { name: "services", path: "/services" },
  { name: "about", path: "/about" },
  { name: "uses", path: "/uses" },
  { name: "now", path: "/now" },
  { name: "blog", path: "/blog" },
  { name: "post", path: "/blog/caching-laravel" },
  { name: "lab", path: "/lab" },
  { name: "resume", path: "/resume" },
  { name: "not-found", path: "/does-not-exist" },
] as const;

export const THEMES = ["light", "dark"] as const;

/** Opens a page in the given theme (stored before any script runs, so no flash). */
export async function openInTheme(page: Page, path: string, theme: (typeof THEMES)[number]) {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
}

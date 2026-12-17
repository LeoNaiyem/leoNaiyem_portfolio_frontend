import { expect, test } from "@playwright/test";

import { PAGES } from "./pages";

for (const { name, path } of PAGES) {
  test(`${name}: one h1, no horizontal scroll, no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      // Expected here: the analytics script 404s outside Vercel (ANALYTICS=1 forces it on), and the GitHub graph has no token.
      if (message.type() === "error" && !/GitHub|404 \(Not Found\)/.test(message.text())) errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(String(error)));

    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(name === "not-found" ? 404 : 200);
    await expect(page.locator("h1:visible")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("blog: RSS feed lists the posts", async ({ request }) => {
  const response = await request.get("/rss.xml");
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const xml = await response.text();
  expect(xml.match(/<item>/g)).toHaveLength(2);
  expect(xml).toContain("<link>http://localhost:3100/blog/caching-laravel</link>");
});

test("blog: post has highlighted code and its own social image", async ({ page }) => {
  await page.goto("/blog/caching-laravel");
  await expect(page.locator("pre code .hljs-keyword").first()).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/blog\/caching-laravel\/opengraph-image/);
  const image = await page.request.get("/blog/caching-laravel/opengraph-image");
  expect(image.headers()["content-type"]).toBe("image/png");
});

test("services: FAQ opens and the booking button uses the Cal.com link", async ({ page }) => {
  await page.goto("/services");
  await page.getByText("How long does a project take?").click();
  await expect(page.getByText("4 to 8 weeks")).toBeVisible();
  await expect(page.getByRole("link", { name: /Book a 20-minute call/ })).toHaveAttribute("href", "https://cal.com/example/20min");
});

test("command palette opens with Ctrl+K and navigates", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcut");
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("uses");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/uses$/);
});

test("home: the newest post fills the Latest note tile", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Latest note")).toBeVisible();
  await expect(page.getByRole("link", { name: "Caching Laravel APIs for Next.js" })).toBeVisible();
});

test("SVG skill icons load through the icon route", async ({ request }) => {
  const ok = await request.get(`/api/icon?url=${encodeURIComponent("http://localhost:8000/storage/react.svg")}`);
  expect(ok.headers()["content-type"]).toBe("image/svg+xml");
  expect(ok.headers()["content-security-policy"]).toContain("sandbox");
  const blocked = await request.get(`/api/icon?url=${encodeURIComponent("https://example.com/a.svg")}`);
  expect(blocked.status()).toBe(403);
});

test("analytics: booking and resume clicks send events", async ({ page, isMobile }) => {
  test.skip(isMobile, "same code on both");
  // Stand in for Vercel's script: `track` calls window.va when it exists.
  await page.addInitScript(() => {
    const events: unknown[][] = [];
    Object.assign(window, { __events: events, va: (...args: unknown[]) => events.push(args) });
  });
  await page.goto("/services");
  await page.getByRole("link", { name: /Book a 20-minute call/ }).evaluate((link) => {
    link.addEventListener("click", (event) => event.preventDefault()); // stay on the page
  });
  await page.getByRole("link", { name: /Book a 20-minute call/ }).click();
  await page.getByRole("link", { name: "Resume" }).first().evaluate((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });
  await page.getByRole("link", { name: "Resume" }).first().click();

  const events = await page.evaluate(() => (window as unknown as { __events: [string, { name: string; data: Record<string, string> }][] }).__events);
  const named = events.filter(([type]) => type === "event").map(([, payload]) => [payload.name, payload.data.from]);
  expect(named).toEqual([
    ["Hire me", "services"],
    ["Resume", "navbar"],
  ]);
});

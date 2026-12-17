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
  expect(xml.match(/<item>/g)).toHaveLength(3);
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

test("search finds blog posts and lab experiments", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcut");
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("filament tips");
  await expect(page.getByRole("option", { name: "Filament tips" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/blog\/filament-tips$/);

  await page.keyboard.press("Control+k");
  await page.keyboard.type("embedded demo");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/lab#lab-1$/);
});

test("resume: built from the API data, with print styles", async ({ page }) => {
  await page.goto("/resume", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Naiyem" })).toBeVisible();
  for (const section of ["Summary", "Experience", "Selected projects", "Skills", "Other projects"]) {
    await expect(page.getByRole("heading", { level: 2, name: section })).toBeVisible();
  }
  await expect(page.getByText("Web developer")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header").first()).toBeHidden(); // the site navbar
  await expect(page.getByRole("button", { name: /Print/ })).toBeHidden();
  // The page background is on <html>; print forces the light palette even in dark mode.
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect
    .poll(() =>
      page.evaluate(() => ({
        background: getComputedStyle(document.documentElement).backgroundColor,
        text: getComputedStyle(document.querySelector("h1")!).color,
      })),
    )
    .toEqual({ background: "rgb(255, 255, 255)", text: "rgb(15, 18, 34)" });
});

test("resume buttons open the resume page", async ({ page, isMobile }) => {
  test.skip(isMobile, "navbar button is desktop-only; the phone menu has its own");
  await page.goto("/?for=recruiter");
  await page.getByRole("link", { name: "View resume" }).click();
  await expect(page).toHaveURL(/\/resume$/);
});

test("contact form: job fields for recruiters, brief sent and appended to the message", async ({ page }) => {
  let sent: Record<string, string> = {};
  await page.route("**/api/v1/contact", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { message: "ok" } });
  });

  await page.goto("/?for=recruiter#contact");
  const form = page.locator("form").filter({ hasText: "What's this about?" });
  await expect(form.getByLabel("A job or role")).toBeChecked();
  await form.getByLabel("Name").fill("Recruiter");
  await form.getByLabel("Email").fill("r@example.com");
  await form.getByLabel(/Company/).fill("Acme");
  await form.getByLabel(/Role/).fill("Senior Laravel developer");
  await form.getByLabel("Message").fill("We'd like to talk.");
  await form.getByRole("button", { name: /Send message/ }).click();
  await expect(page.getByText("Thanks for getting in touch!")).toBeVisible();

  expect(sent).toMatchObject({ kind: "job", company: "Acme", role: "Senior Laravel developer" });
  expect(sent.message).toBe("We'd like to talk.\n\n---\nCompany: Acme\nRole: Senior Laravel developer");

  // Clients get the project brief instead.
  await page.goto("/?for=client#contact");
  const clientForm = page.locator("form").filter({ hasText: "What's this about?" });
  await expect(clientForm.getByLabel("A project")).toBeChecked();
  await expect(clientForm.getByLabel(/Budget/)).toBeVisible();
});

test("case study: client quote and similar projects", async ({ page }) => {
  await page.goto("/projects/clinic-erp");
  await expect(page.getByRole("heading", { name: /What the client said/ })).toBeVisible();
  await expect(page.getByText("Delivered on time and the app just works.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Similar projects" })).toBeVisible();
  await expect(page.locator("section", { hasText: "Similar projects" }).getByRole("article")).toHaveCount(3);
});

test("services: client quotes, project-linked first", async ({ page }) => {
  await page.goto("/services");
  const quotes = page.locator("section", { hasText: "What clients say" }).locator("figure");
  await expect(quotes).toHaveCount(2);
  await expect(quotes.first()).toContainText("Acme Clinic");
});

test("post: more notes, tag matches first", async ({ page }) => {
  await page.goto("/blog/caching-laravel");
  const more = page.locator("section", { hasText: "More notes" }).getByRole("heading", { level: 3 });
  await expect(more).toHaveText(["Filament tips", "Hello world"]);
});

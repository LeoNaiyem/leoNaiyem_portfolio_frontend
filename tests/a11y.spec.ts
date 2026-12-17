import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { openInTheme, PAGES, THEMES } from "./pages";

// WCAG 2.1 A/AA plus axe's best practices, on every page in both themes (colour contrast
// differs per theme) and on both projects (the phone layout has its own menu).
for (const theme of THEMES) {
  for (const { name, path } of PAGES) {
    test(`${name} has no accessibility violations (${theme})`, async ({ page }) => {
      await openInTheme(page, path, theme);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
        // The Lab demo is third-party content inside a sandboxed iframe.
        .exclude("iframe")
        .analyze();

      const report = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
      expect(report).toEqual([]);
    });
  }
}

test("keyboard: skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/services");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip to content/i });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("keyboard: focused links show an outline", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard focus on desktop");
  await page.goto("/blog");
  // Tab past the skip link to the first navbar link.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const style = getComputedStyle(el);
    return { width: parseFloat(style.outlineWidth), style: style.outlineStyle };
  });
  expect(outline.style).not.toBe("none");
  expect(outline.width).toBeGreaterThan(0);
});

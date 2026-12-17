import { expect, test } from "@playwright/test";

import { openInTheme, PAGES, THEMES } from "./pages";

// Full-page screenshots of every page in both themes, on desktop and phone. The local
// clock is masked: it's the only thing that changes between runs.
for (const theme of THEMES) {
  for (const { name, path } of PAGES) {
    test(`${name} looks right (${theme}) @visual`, async ({ page }) => {
      await openInTheme(page, path, theme);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, {
        fullPage: true,
        mask: [page.locator("[data-clock-time], [data-clock-diff]").locator("xpath=ancestor::div[1]")],
      });
    });
  }
}

import { defineConfig, devices } from "@playwright/test";

/*
 * End-to-end, accessibility and screenshot tests against a production build that reads
 * the mock API (tests/mock-api.mjs), so results don't depend on real content.
 *
 *   npm run test:e2e            run everything (builds first)
 *   npm run test:e2e:update     re-record the screenshots after an intended design change
 *
 * Screenshots are compared per platform. Record and compare them on the same OS as CI
 * (Linux); on Windows or macOS run only the other tests: `npx playwright test --grep-invert @visual`.
 */

const PORT = 3100;
const API_PORT = 8000;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}{ext}",
  expect: {
    // CSS-pixel size keeps phone screenshots small (the Pixel 7 renders at 2.6×).
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled", caret: "hide", scale: "css" },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    // Scroll reveals, the 3D orbit and the carousel all stand still with reduced motion.
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node tests/mock-api.mjs",
      url: `http://localhost:${API_PORT}/api/v1/settings`,
      env: { PORT: String(API_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      env: {
        API_URL: `http://localhost:${API_PORT}`,
        NEXT_PUBLIC_API_URL: `http://localhost:${API_PORT}`,
        NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
        GITHUB_TOKEN: "",
        // Turns the analytics click tracking on outside Vercel, for its test.
        ANALYTICS: "1",
      },
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});

import { defineConfig, devices } from "@playwright/test";

const previewPort = Number(process.env.TEST_PREVIEW_PORT ?? "3000");
const previewBaseUrl = `http://127.0.0.1:${previewPort}`;

export default defineConfig({
  testDir: "./tests/browser", fullyParallel: false, workers: 1,
  forbidOnly: !!process.env.CI, retries: 0, timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: previewBaseUrl, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  webServer: {
    command: "node --import tsx scripts/preview-leads.ts",
    url: `${previewBaseUrl}/dashboard`, reuseExistingServer: false,
    timeout: 120_000, env: { NEXT_TELEMETRY_DISABLED: "1" },
  },
});

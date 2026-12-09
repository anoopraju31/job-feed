import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * End-to-end tests (ARCHITECTURE.md Section 10): the real app in a real
 * browser, with MSW answering the jobs API in the page. Runs its own
 * `next dev` on port 3100 with a separate build directory, so it can run
 * next to a normal dev server.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      NEXT_DIST_DIR: ".next-e2e",
      NEXT_PUBLIC_API_MOCKING: "enabled",
      // MSW answers this origin; overrides the real backend in .env.local.
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:8000",
    },
  },
});

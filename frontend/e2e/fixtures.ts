import { expect, test as base, type Page } from "@playwright/test";

import fixture from "../src/mocks/fixtures/jobs-all.json";
import fresherFixture from "../src/mocks/fixtures/jobs.json";

export { expect };

/** Every job MSW serves by default ("Fresher only" off), for expected counts. */
export const ALL_JOBS = fixture;

/** The jobs MSW serves with "Fresher only" on. */
export const FRESHER_JOBS = fresherFixture;

/**
 * `test` with one extra rule: any console error or uncaught page error fails
 * the test (AC-6.8: no console errors or hydration warnings). A test that
 * makes requests fail on purpose lists the errors it expects in
 * `expectedConsoleErrors`.
 */
export const test = base.extend<{
  expectedConsoleErrors: RegExp[];
  consoleErrors: string[];
}>({
  expectedConsoleErrors: [[], { option: true }],
  consoleErrors: [
    async ({ page, expectedConsoleErrors }, use) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await use(errors);
      const unexpected = errors.filter(
        (error) =>
          !expectedConsoleErrors.some((pattern) => pattern.test(error)),
      );
      expect(unexpected, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

/**
 * The feed's live region. Scoped to <main>: in `next dev` the dev tools
 * indicator can add a status of its own while a page compiles.
 */
export function liveRegion(page: Page) {
  return page.getByRole("main").getByRole("status");
}

/** The job count in the header, for example "300 jobs". */
export function headerCount(page: Page) {
  return page.getByRole("banner").getByText(/^[\d,]+ jobs?$/);
}

/** How many jobs are loaded (the list is virtualized, so fewer are rendered). */
export async function loadedJobCount(page: Page): Promise<number> {
  const first = page.getByRole("listitem").first();
  if ((await first.count()) === 0) return 0;
  return Number(await first.getAttribute("aria-setsize"));
}

/** Opens the app and waits for the first cards. */
export async function openFeed(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.getByRole("article").first()).toBeVisible();
}

/** Scrolls down until the end-of-list message shows. */
export async function scrollToEnd(page: Page) {
  const end = page.getByText(/You've reached the end/);
  for (let i = 0; i < 60 && !(await end.isVisible()); i++) {
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await page.waitForTimeout(250);
  }
  await expect(end).toBeVisible();
}

export function countMatching(
  predicate: (job: (typeof fixture)[number]) => boolean,
): number {
  return fixture.filter(predicate).length;
}

export const formatCount = (n: number) =>
  `${new Intl.NumberFormat("en-US").format(n)} ${n === 1 ? "job" : "jobs"}`;

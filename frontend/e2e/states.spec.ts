import {
  ALL_JOBS,
  expect,
  formatCount,
  headerCount,
  liveRegion,
  loadedJobCount,
  openFeed,
  test,
} from "./fixtures";

import type { Page } from "@playwright/test";

/**
 * The MSW handlers read `__fail` from the page URL on each request. Dropping
 * it from the URL (without reloading) makes the next request succeed.
 */
async function stopFailing(page: Page) {
  await page.evaluate(() => window.history.replaceState(null, "", "/"));
}

test.describe("empty state", () => {
  test("a search with no matches shows no-results, and reset brings everything back", async ({
    page,
  }) => {
    await openFeed(page);
    const searchBox = page.getByRole("searchbox", { name: "Search jobs" });
    await searchBox.fill("zzzz-no-such-job");
    await searchBox.press("Enter");

    await expect(
      page.getByRole("heading", { name: "No jobs match your search" }),
    ).toBeVisible();
    await expect(liveRegion(page)).toHaveText("No jobs match your search");

    await page.getByRole("button", { name: "Clear search & filters" }).click();
    await expect(searchBox).toHaveValue("");
    await expect(page.getByRole("article").first()).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(ALL_JOBS.length));
  });
});

test.describe("error states", () => {
  // The browser logs every failed response; these tests fail requests on purpose.
  test.use({
    expectedConsoleErrors: [/status of 500 \(Internal Server Error\)/],
  });

  test("first-page error shows Retry, which loads the feed", async ({
    page,
  }) => {
    await page.goto("/?__fail=1");
    await expect(
      page.getByRole("heading", { name: "Something went wrong" }),
    ).toBeVisible();
    await expect(liveRegion(page)).toHaveText(/Something went wrong/);

    await stopFailing(page);
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page.getByRole("article").first()).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(ALL_JOBS.length));
  });

  test("next-page error keeps the cards, and Retry loads more", async ({
    page,
  }) => {
    await openFeed(page, "/?__fail=next");
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );

    await expect(liveRegion(page)).toHaveText("Couldn't load more jobs.");
    const retry = page.getByRole("button", { name: "Retry" });
    await expect(retry).toBeVisible();
    // The cards already loaded stay.
    await expect(page.getByRole("article").first()).toBeAttached();
    expect(await loadedJobCount(page)).toBe(20);

    await stopFailing(page);
    await retry.click();
    await expect.poll(() => loadedJobCount(page)).toBeGreaterThanOrEqual(40);
    await expect(retry).toBeHidden();
  });
});

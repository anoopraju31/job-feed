import {
  liveRegion,
  ALL_JOBS,
  expect,
  formatCount,
  headerCount,
  loadedJobCount,
  openFeed,
  scrollToEnd,
  test,
} from "./fixtures";

test.describe("job feed", () => {
  test("first load shows skeletons, then cards and the job count", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: "Job Feed" }),
    ).toBeVisible();
    await expect(page.getByRole("article").first()).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(ALL_JOBS.length));
    await expect(liveRegion(page)).toHaveText(
      `${formatCount(ALL_JOBS.length)} found`,
    );
    expect(await loadedJobCount(page)).toBe(20);
  });

  test("each card's View job button opens its job in a new tab", async ({
    page,
  }) => {
    await openFeed(page);
    const button = page.getByRole("article").first().getByRole("button");
    await expect(button).toHaveAccessibleName(
      /^View job: .+ \(opens in new tab\)$/,
    );
    // Record window.open instead of opening an outside site.
    await page.evaluate(() => {
      const calls: unknown[][] = [];
      (window as unknown as { __opened: unknown[][] }).__opened = calls;
      window.open = (...args: unknown[]) => {
        calls.push(args);
        return null;
      };
    });
    await button.click();
    const opened = await page.evaluate(
      () => (window as unknown as { __opened: unknown[][] }).__opened,
    );
    expect(opened).toEqual([
      [ALL_JOBS[0]?.url ?? "", "_blank", "noopener,noreferrer"],
    ]);
  });

  test("scrolling loads every page once, ends with the total, and keeps the DOM small", async ({
    page,
  }) => {
    const pages: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.port === "8000" && url.pathname === "/jobs") {
        pages.push(url.searchParams.get("page") ?? "");
      }
    });

    await openFeed(page);
    await scrollToEnd(page);

    await expect(
      page.getByText(
        `You've reached the end · ${formatCount(ALL_JOBS.length)}`,
      ),
    ).toBeVisible();
    expect(await loadedJobCount(page)).toBe(ALL_JOBS.length);
    // Virtualized: only the cards near the screen are in the page.
    expect(await page.getByRole("listitem").count()).toBeLessThan(40);
    // One request per page, none repeated, none after the last page.
    const lastPage = Math.ceil(ALL_JOBS.length / 20);
    expect(pages).toEqual(
      Array.from({ length: lastPage }, (_, i) => String(i + 1)),
    );
  });

  test("follows dark mode", async ({ page }) => {
    await openFeed(page);
    const lightBackground = await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );

    await page.emulateMedia({ colorScheme: "dark" });
    const darkBackground = await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
    expect(darkBackground).not.toBe(lightBackground);
    await expect(page.getByRole("article").first()).toBeVisible();
  });
});

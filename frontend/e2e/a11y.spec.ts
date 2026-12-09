import AxeBuilder from "@axe-core/playwright";

import { expect, liveRegion, openFeed, test } from "./fixtures";

import type { Page } from "@playwright/test";

/**
 * Accessibility checks (AC-6.x, P1-S24): axe on every screen state in light
 * and dark mode, narrow widths, zoom and reduced motion. Keyboard-only use
 * is covered in search-filter.spec.ts.
 */

/** Runs axe (WCAG 2.0 to 2.2, A and AA) and fails on any violation. */
async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    // The Next.js dev tools indicator isn't part of the app.
    .exclude("nextjs-portal")
    .analyze();
  const summary = violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target).join(", ")})`,
  );
  expect(summary, "axe violations").toEqual([]);
}

/** Whether the page scrolls sideways. */
const scrollsSideways = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`axe, ${colorScheme} mode`, () => {
    test.use({ colorScheme });

    test("the feed", async ({ page }) => {
      await openFeed(page);
      await expectNoAxeViolations(page);
    });

    test("the filter sheet, with a filter chosen", async ({ page }) => {
      await openFeed(page);
      await page.getByRole("button", { name: /^Filters/ }).click();
      const sheet = page.getByRole("dialog", { name: "Filters" });
      await sheet.getByRole("checkbox", { name: "Pune", exact: true }).check();
      // Wait for the slide up to finish, so colors are final.
      await page.waitForTimeout(400);
      await expectNoAxeViolations(page);
    });

    test("active filter bubbles", async ({ page }) => {
      await openFeed(page, "/?city=Pune&fresher_only=true");
      await expectNoAxeViolations(page);
    });

    test("no results", async ({ page }) => {
      await page.goto("/?q=zzzzzz");
      await expect(
        page.getByRole("heading", { name: /No jobs match/ }),
      ).toBeVisible();
      await expectNoAxeViolations(page);
    });

    test.describe("error", () => {
      test.use({
        expectedConsoleErrors: [/status of 500 \(Internal Server Error\)/],
      });

      test("first-page error", async ({ page }) => {
        await page.goto("/?__fail=1");
        await expect(liveRegion(page)).toHaveText(/Something went wrong/);
        await expectNoAxeViolations(page);
      });
    });
  });
}

test.describe("narrow screens and zoom (AC-6.1)", () => {
  test("no sideways scroll at 320px, with the sheet open too", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openFeed(page, "/?city=Pune&city=Bengaluru&fresher_only=true");
    expect(await scrollsSideways(page)).toBe(false);

    await page.getByRole("button", { name: /^Filters/ }).click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await expect(
      sheet.getByRole("button", { name: "Show jobs" }),
    ).toBeVisible();
    const fits = await sheet.evaluate((dialog) =>
      Array.from(dialog.querySelectorAll("*")).every(
        (el) => el.getBoundingClientRect().right <= window.innerWidth + 0.5,
      ),
    );
    expect(fits).toBe(true);
  });

  test("works at 200% zoom (a 640px window shown as 320px)", async ({
    page,
  }) => {
    // Browser zoom halves the CSS viewport; 200% of 640px is 320 CSS px.
    await page.setViewportSize({ width: 320, height: 400 });
    await openFeed(page);
    expect(await scrollsSideways(page)).toBe(false);
    await expect(
      page.getByRole("searchbox", { name: "Search jobs" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /^Filters/ })).toBeVisible();
  });
});

test.describe("reduced motion (AC-6.5)", () => {
  test.use({ reducedMotion: "reduce" });

  test("no transforms or CSS animations run", async ({ page }) => {
    await page.goto("/");
    // The skeleton shimmer, card entrance and transitions are all
    // motion-safe, so nothing should be animating, even while loading.
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .map((a) => (a as CSSAnimation).animationName ?? "transition"),
    );
    expect(running).toEqual([]);
    await expect(page.getByRole("article").first()).toBeVisible();

    // The sheet opens without sliding: its panel is in place at once.
    await page.getByRole("button", { name: /^Filters/ }).click();
    const panel = page
      .getByRole("dialog", { name: "Filters" })
      .locator(":scope > div")
      .nth(1);
    await expect(panel).toBeVisible();
    const transform = await panel.evaluate(
      (el) => getComputedStyle(el).transform,
    );
    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(transform);
  });
});

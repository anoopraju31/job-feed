import {
  liveRegion,
  countMatching,
  expect,
  formatCount,
  headerCount,
  openFeed,
  test,
} from "./fixtures";

import type { Page } from "@playwright/test";

const matchesText =
  (text: string) => (job: { title: string; company: string }) =>
    job.title.toLowerCase().includes(text) ||
    job.company.toLowerCase().includes(text);

const searchBox = (page: Page) =>
  page.getByRole("searchbox", { name: "Search jobs" });

/** Applies filters the way the current screen size offers them. */
async function applyFilters(
  page: Page,
  isMobile: boolean,
  { city, experience }: { city: string; experience: string },
) {
  if (isMobile) {
    await page.getByRole("button", { name: /^Filters/ }).click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await sheet.getByRole("checkbox", { name: city, exact: true }).check();
    await sheet.getByRole("button", { name: experience, exact: true }).click();
    await sheet.getByRole("button", { name: "Show jobs" }).click();
    await expect(sheet).toBeHidden();
  } else {
    await page.getByRole("button", { name: "City", exact: true }).click();
    await page.getByRole("checkbox", { name: city, exact: true }).check();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Experience", exact: true }).click();
    await page.getByRole("checkbox", { name: experience, exact: true }).check();
    await page.keyboard.press("Escape");
  }
}

test.describe("search", () => {
  test("search narrows the results after typing stops, and clear brings them back", async ({
    page,
  }) => {
    await openFeed(page);
    const total = await headerCount(page).textContent();

    await searchBox(page).fill("product");
    await expect(headerCount(page)).toHaveText(
      formatCount(countMatching(matchesText("product"))),
    );
    await expect(liveRegion(page)).toHaveText(/found$/);

    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(searchBox(page)).toHaveValue("");
    await expect(searchBox(page)).toBeFocused();
    await expect(headerCount(page)).toHaveText(total ?? "");
  });

  test("Enter applies the search without reloading the page", async ({
    page,
  }) => {
    await openFeed(page);
    await page.evaluate(
      () => ((window as unknown as { marker: boolean }).marker = true),
    );

    await searchBox(page).fill("analyst");
    await searchBox(page).press("Enter");
    await expect(headerCount(page)).toHaveText(
      formatCount(countMatching(matchesText("analyst"))),
    );
    expect(
      await page.evaluate(
        () => (window as unknown as { marker?: boolean }).marker,
      ),
    ).toBe(true);
  });
});

test.describe("filters", () => {
  test("filters apply and show their count", async ({ page, isMobile }) => {
    await openFeed(page);
    await applyFilters(page, isMobile, {
      city: "Pune",
      experience: "Internship",
    });

    await expect(headerCount(page)).toHaveText(
      formatCount(
        countMatching(
          (j) => j.city === "Pune" && j.experience === "Internship",
        ),
      ),
    );
    if (isMobile) {
      await expect(
        page.getByRole("button", { name: "Filters, 2 active" }),
      ).toBeVisible();
    } else {
      await expect(
        page.getByRole("button", { name: "City, 1 active" }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Experience, 1 active" }),
      ).toBeVisible();
    }
  });

  test("mobile: closing the sheet without Show jobs changes nothing", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "mobile sheet only");
    await openFeed(page);
    await page.getByRole("button", { name: "Filters" }).click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await sheet.getByRole("checkbox", { name: "Pune", exact: true }).check();
    await sheet.getByRole("button", { name: "Close" }).click();

    await expect(sheet).toBeHidden();
    await expect(page.getByRole("button", { name: "Filters" })).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(206));
  });

  test("desktop: Clear all removes every filter", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "desktop chips only");
    await openFeed(page);
    await applyFilters(page, false, { city: "Mumbai", experience: "Fresher" });
    await page.getByRole("button", { name: "Clear all" }).click();
    await expect(
      page.getByRole("button", { name: "City", exact: true }),
    ).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(206));
  });

  test("search and filters work together", async ({ page, isMobile }) => {
    await openFeed(page);
    await searchBox(page).fill("product");
    await searchBox(page).press("Enter");
    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/ }).click();
      const sheet = page.getByRole("dialog", { name: "Filters" });
      await sheet
        .getByRole("checkbox", { name: "Bengaluru", exact: true })
        .check();
      await sheet.getByRole("button", { name: "Show jobs" }).click();
    } else {
      await page.getByRole("button", { name: "City", exact: true }).click();
      await page
        .getByRole("checkbox", { name: "Bengaluru", exact: true })
        .check();
      await page.keyboard.press("Escape");
    }
    await expect(headerCount(page)).toHaveText(
      formatCount(
        countMatching(
          (j) => matchesText("product")(j) && j.city === "Bengaluru",
        ),
      ),
    );
  });

  test("keyboard only: filter with Tab, Space and Enter", async ({
    page,
    isMobile,
  }) => {
    await openFeed(page);
    await searchBox(page).focus();

    if (isMobile) {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("button", { name: "Filters" })).toBeFocused();
      await page.keyboard.press("Enter");
      const sheet = page.getByRole("dialog", { name: "Filters" });
      await expect(sheet).toBeVisible();

      const pune = sheet.getByRole("checkbox", { name: "Pune", exact: true });
      for (
        let i = 0;
        i < 12 && !(await pune.evaluate((el) => el === document.activeElement));
        i++
      ) {
        await page.keyboard.press("Tab");
      }
      await expect(pune).toBeFocused();
      await page.keyboard.press("Space");
      await expect(pune).toBeChecked();

      // Esc discards the draft and returns focus to the trigger.
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
      await expect(page.getByRole("button", { name: "Filters" })).toBeFocused();

      // Again, this time applying with Show jobs.
      await page.keyboard.press("Enter");
      await expect(sheet).toBeVisible();
      for (
        let i = 0;
        i < 12 && !(await pune.evaluate((el) => el === document.activeElement));
        i++
      ) {
        await page.keyboard.press("Tab");
      }
      await page.keyboard.press("Space");
      const show = sheet.getByRole("button", { name: "Show jobs" });
      for (
        let i = 0;
        i < 30 && !(await show.evaluate((el) => el === document.activeElement));
        i++
      ) {
        await page.keyboard.press("Tab");
      }
      await page.keyboard.press("Enter");
      await expect(
        page.getByRole("button", { name: "Filters, 1 active" }),
      ).toBeVisible();
    } else {
      // The "Fresher only" switch comes first; Space toggles it.
      await page.keyboard.press("Tab");
      const fresherOnly = page.getByRole("switch", { name: "Fresher only" });
      await expect(fresherOnly).toBeFocused();
      await page.keyboard.press("Space");
      await expect(fresherOnly).not.toBeChecked();
      await page.keyboard.press("Space");
      await expect(fresherOnly).toBeChecked();

      await page.keyboard.press("Tab");
      const city = page.getByRole("button", { name: "City", exact: true });
      await expect(city).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(city).toHaveAttribute("aria-expanded", "true");

      await page.keyboard.press("Tab");
      const firstCity = page.getByRole("checkbox").first();
      await expect(firstCity).toBeFocused();
      await page.keyboard.press("Space");
      await expect(firstCity).toBeChecked();

      await page.keyboard.press("Escape");
      const active = page.getByRole("button", { name: "City, 1 active" });
      await expect(active).toBeFocused();
      await expect(active).toHaveAttribute("aria-expanded", "false");
    }
    await expect(headerCount(page)).not.toHaveText(formatCount(206));
  });
});

test.describe("URL", () => {
  test("search and filters are kept in the URL and survive a reload", async ({
    page,
    isMobile,
  }) => {
    await openFeed(page);
    await searchBox(page).fill("product");
    await searchBox(page).press("Enter");
    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/ }).click();
      const sheet = page.getByRole("dialog", { name: "Filters" });
      await sheet
        .getByRole("checkbox", { name: "Bengaluru", exact: true })
        .check();
      await sheet.getByRole("button", { name: "Show jobs" }).click();
    } else {
      await page.getByRole("button", { name: "City", exact: true }).click();
      await page
        .getByRole("checkbox", { name: "Bengaluru", exact: true })
        .check();
      await page.keyboard.press("Escape");
    }
    await expect(page).toHaveURL(/\?q=product&city=Bengaluru$/);

    const expected = formatCount(
      countMatching((j) => matchesText("product")(j) && j.city === "Bengaluru"),
    );
    await expect(headerCount(page)).toHaveText(expected);

    await page.reload();
    await expect(searchBox(page)).toHaveValue("product");
    await expect(headerCount(page)).toHaveText(expected);
    await expect(
      page.getByRole("button", {
        name: isMobile ? "Filters, 1 active" : "City, 1 active",
      }),
    ).toBeVisible();
  });

  test("a shared link opens with its search and filters", async ({ page }) => {
    await page.goto("/?q=analyst&city=Pune");
    await expect(searchBox(page)).toHaveValue("analyst");
    await expect(headerCount(page)).toHaveText(
      formatCount(
        countMatching((j) => matchesText("analyst")(j) && j.city === "Pune"),
      ),
    );
  });
});

test.describe("Fresher only", () => {
  test("is on by default; switching it off shows every job and is kept in the URL", async ({
    page,
    isMobile,
  }) => {
    await openFeed(page);
    await expect(headerCount(page)).toHaveText(formatCount(206));

    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/ }).click();
      const sheet = page.getByRole("dialog", { name: "Filters" });
      const toggle = sheet.getByRole("switch", { name: "Fresher only" });
      await expect(toggle).toBeChecked();
      await toggle.click();
      await sheet.getByRole("button", { name: "Show jobs" }).click();
    } else {
      const toggle = page.getByRole("switch", { name: "Fresher only" });
      await expect(toggle).toBeChecked();
      await toggle.click();
      await expect(toggle).not.toBeChecked();
    }

    await expect(headerCount(page)).toHaveText(formatCount(300));
    await expect(page).toHaveURL(/\?fresher_only=false$/);

    await page.reload();
    await expect(headerCount(page)).toHaveText(formatCount(300));
  });
});

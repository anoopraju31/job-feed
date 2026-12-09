import {
  liveRegion,
  ALL_JOBS,
  countMatching,
  FRESHER_JOBS,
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

const filtersButton = (page: Page, name: string | RegExp = /^Filters/) =>
  page.getByRole("button", { name });
const sheet = (page: Page) => page.getByRole("dialog", { name: "Filters" });

/** Opens the filter sheet, picks cities (and Fresher only), shows jobs. */
async function applyFilters(
  page: Page,
  {
    cities = [],
    fresherOnly = false,
  }: { cities?: string[]; fresherOnly?: boolean },
) {
  await filtersButton(page).click();
  const dialog = sheet(page);
  for (const city of cities) {
    await dialog.getByRole("checkbox", { name: city, exact: true }).check();
  }
  if (fresherOnly) {
    await dialog.getByRole("switch", { name: "Fresher only" }).click();
  }
  await dialog.getByRole("button", { name: "Show jobs" }).click();
  await expect(dialog).toBeHidden();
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
  test("filters apply, show their count and appear as bubbles", async ({
    page,
  }) => {
    await openFeed(page);
    await applyFilters(page, { cities: ["Pune"], fresherOnly: true });

    await expect(headerCount(page)).toHaveText(
      formatCount(FRESHER_JOBS.filter((j) => j.city === "Pune").length),
    );
    await expect(filtersButton(page, "Filters, 2 active")).toBeVisible();
    const bubbles = page.getByRole("list", { name: "Active filters" });
    await expect(bubbles.getByRole("listitem")).toHaveText([
      "Fresher only",
      "Pune",
    ]);

    // A bubble's cross removes that filter at once.
    await page
      .getByRole("button", { name: "Remove filter: Fresher only" })
      .click();
    await expect(filtersButton(page, "Filters, 1 active")).toBeVisible();
    await expect(headerCount(page)).toHaveText(
      formatCount(countMatching((j) => j.city === "Pune")),
    );
  });

  test("a custom city can be added in the sheet", async ({ page }) => {
    await openFeed(page);
    await filtersButton(page).click();
    const dialog = sheet(page);
    await dialog
      .getByRole("textbox", { name: "Add city" })
      .fill("Kochi, Chennai");
    await dialog.getByRole("button", { name: "Add city" }).click();
    await expect(
      dialog.getByRole("list", { name: "Selected city" }).getByRole("checkbox"),
    ).toHaveCount(2);
    await dialog.getByRole("button", { name: "Show jobs" }).click();
    await expect(page).toHaveURL(/\?city=Chennai&city=Kochi$/);
    await expect(filtersButton(page, "Filters, 2 active")).toBeVisible();
  });

  test("roles filter by job title, can be custom, and show as bubbles", async ({
    page,
  }) => {
    await openFeed(page);
    await filtersButton(page).click();
    const dialog = sheet(page);
    await dialog
      .getByRole("checkbox", { name: "Data Analyst", exact: true })
      .check();
    await dialog
      .getByRole("textbox", { name: "Add role" })
      .fill("Marketing Intern");
    await dialog.getByRole("button", { name: "Add role" }).click();
    await dialog.getByRole("button", { name: "Show jobs" }).click();

    await expect(page).toHaveURL(
      /\?role=Data\+Analyst&role=Marketing\+Intern$/,
    );
    await expect(filtersButton(page, "Filters, 2 active")).toBeVisible();
    await expect(headerCount(page)).toHaveText(
      formatCount(
        countMatching((j) => /data analyst|marketing intern/i.test(j.title)),
      ),
    );
    await page
      .getByRole("button", { name: "Remove role filter: Data Analyst" })
      .click();
    await expect(page).toHaveURL(/\?role=Marketing\+Intern$/);
  });

  test("closing the sheet without Show jobs changes nothing", async ({
    page,
  }) => {
    await openFeed(page);
    await filtersButton(page).click();
    await sheet(page)
      .getByRole("checkbox", { name: "Pune", exact: true })
      .check();
    await sheet(page)
      .getByRole("button", { name: "Close", exact: true })
      .click();

    await expect(sheet(page)).toBeHidden();
    await expect(filtersButton(page, "Filters")).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(ALL_JOBS.length));
  });

  test("dragging the handle down closes the sheet; a short drag springs back", async ({
    page,
  }) => {
    await openFeed(page);
    await filtersButton(page).click();
    const dialog = sheet(page);
    await expect(
      dialog.getByRole("button", { name: "Close", exact: true }),
    ).toBeFocused();
    const handle = dialog.getByRole("button", { name: "Drag down to close" });
    await page.waitForTimeout(300); // let the slide up finish

    const drag = async (distance: number) => {
      const box = await handle.boundingBox();
      if (!box) throw new Error("no handle");
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      // Slow steps, so the release isn't a fast flick.
      for (let i = 1; i <= 10; i++) {
        await page.mouse.move(x, y + (distance * i) / 10);
        await page.waitForTimeout(30);
      }
      await page.waitForTimeout(100);
      await page.mouse.up();
    };

    const panelTop = () =>
      handle.evaluate((el) => el.parentElement!.getBoundingClientRect().top);
    const restingTop = await panelTop();

    await drag(40);
    await expect(dialog).toBeVisible();
    await expect.poll(panelTop).toBeCloseTo(restingTop, 0);

    await drag(200);
    await expect(dialog).toBeHidden();
    await expect(filtersButton(page)).toBeFocused();
  });

  test("Clear all in the sheet removes every filter", async ({ page }) => {
    await openFeed(page);
    await applyFilters(page, { cities: ["Mumbai"], fresherOnly: true });
    await filtersButton(page).click();
    await sheet(page).getByRole("button", { name: "Clear all" }).click();
    await sheet(page).getByRole("button", { name: "Show jobs" }).click();
    await expect(filtersButton(page, "Filters")).toBeVisible();
    await expect(headerCount(page)).toHaveText(formatCount(ALL_JOBS.length));
  });

  test("search and filters work together", async ({ page }) => {
    await openFeed(page);
    await searchBox(page).fill("product");
    await searchBox(page).press("Enter");
    await applyFilters(page, { cities: ["Bengaluru"] });
    await expect(headerCount(page)).toHaveText(
      formatCount(
        countMatching(
          (j) => matchesText("product")(j) && j.city === "Bengaluru",
        ),
      ),
    );
  });

  test("keyboard only: filter with Tab, Space and Enter", async ({ page }) => {
    await openFeed(page);
    await searchBox(page).focus();

    await page.keyboard.press("Tab");
    await expect(filtersButton(page, "Filters")).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = sheet(page);
    await expect(dialog).toBeVisible();

    const pune = dialog.getByRole("checkbox", { name: "Pune", exact: true });
    const tabTo = async (target: typeof pune, max: number) => {
      for (
        let i = 0;
        i < max &&
        !(await target.evaluate((el) => el === document.activeElement));
        i++
      ) {
        await page.keyboard.press("Tab");
      }
    };
    await tabTo(pune, 15);
    await expect(pune).toBeFocused();
    await page.keyboard.press("Space");
    await expect(pune).toBeChecked();

    // Esc discards the draft and returns focus to the trigger.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(filtersButton(page, "Filters")).toBeFocused();

    // Again, this time applying with Show jobs.
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await tabTo(pune, 15);
    await page.keyboard.press("Space");
    const show = dialog.getByRole("button", { name: "Show jobs" });
    await tabTo(show, 60);
    await page.keyboard.press("Enter");
    await expect(filtersButton(page, "Filters, 1 active")).toBeVisible();
    await expect(headerCount(page)).not.toHaveText(
      formatCount(ALL_JOBS.length),
    );
  });
});

test.describe("URL", () => {
  test("search and filters are kept in the URL and survive a reload", async ({
    page,
  }) => {
    await openFeed(page);
    await searchBox(page).fill("product");
    await searchBox(page).press("Enter");
    await applyFilters(page, { cities: ["Bengaluru"] });
    await expect(page).toHaveURL(/\?q=product&city=Bengaluru$/);

    const expected = formatCount(
      countMatching((j) => matchesText("product")(j) && j.city === "Bengaluru"),
    );
    await expect(headerCount(page)).toHaveText(expected);

    await page.reload();
    await expect(searchBox(page)).toHaveValue("product");
    await expect(headerCount(page)).toHaveText(expected);
    await expect(filtersButton(page, "Filters, 1 active")).toBeVisible();
  });

  test("filters are saved and come back on a plain visit; the URL wins", async ({
    page,
  }) => {
    await openFeed(page);
    await applyFilters(page, { cities: ["Pune"] });
    await expect(page).toHaveURL(/\?city=Pune$/);

    // A visit without filters in the URL gets the saved ones.
    await openFeed(page, "/");
    await expect(page).toHaveURL(/\?city=Pune$/);
    await expect(filtersButton(page, "Filters, 1 active")).toBeVisible();

    // A link with its own city wins over the saved one.
    await openFeed(page, "/?city=Mumbai");
    await expect(page).toHaveURL(/\?city=Mumbai$/);
    await expect(headerCount(page)).toHaveText(
      formatCount(countMatching((j) => j.city === "Mumbai")),
    );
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
  test("is off by default; switching it on shows fresher jobs and is kept in the URL", async ({
    page,
  }) => {
    await openFeed(page);
    await expect(headerCount(page)).toHaveText(formatCount(ALL_JOBS.length));

    await filtersButton(page).click();
    const toggle = sheet(page).getByRole("switch", { name: "Fresher only" });
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await sheet(page).getByRole("button", { name: "Show jobs" }).click();

    await expect(headerCount(page)).toHaveText(
      formatCount(FRESHER_JOBS.length),
    );
    await expect(page).toHaveURL(/\?fresher_only=true$/);

    await page.reload();
    await expect(headerCount(page)).toHaveText(
      formatCount(FRESHER_JOBS.length),
    );
  });
});

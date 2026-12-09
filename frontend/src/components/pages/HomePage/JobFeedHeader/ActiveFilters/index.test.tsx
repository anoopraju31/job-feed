import { describe, expect, it } from "vitest";

import { renderWithStore, screen, within } from "@/test/utils";

import { ActiveFilters } from ".";

const withFilters = (
  city: string[],
  experience: string[] = [],
  fresherOnly = false,
) => ({
  preloadedState: {
    jobFeed: {
      search: "",
      filters: { city, experience, role: [] },
      fresherOnly,
    },
  },
});

describe("ActiveFilters", () => {
  it("renders nothing when no filter is applied", () => {
    renderWithStore(<ActiveFilters />);
    expect(
      screen.queryByRole("list", { name: "Active filters" }),
    ).not.toBeInTheDocument();
  });

  it("shows a bubble for every city and experience value, custom ones included", () => {
    renderWithStore(
      <ActiveFilters />,
      withFilters(["Pune", "Kochi"], ["0 - 1 years"]),
    );
    const list = screen.getByRole("list", { name: "Active filters" });
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Pune", "Kochi", "0 - 1 years"]);
  });

  it("removes a filter with its cross button and moves focus to the next bubble", async () => {
    const { user, store } = renderWithStore(
      <ActiveFilters />,
      withFilters(["Pune", "Kochi"], ["0 - 1 years"]),
    );
    await user.click(
      screen.getByRole("button", { name: "Remove city filter: Pune" }),
    );
    expect(store.getState().jobFeed.filters).toEqual({
      city: ["Kochi"],
      experience: ["0 - 1 years"],
      role: [],
    });
    expect(
      screen.getByRole("button", { name: "Remove city filter: Kochi" }),
    ).toHaveFocus();

    await user.click(
      screen.getByRole("button", {
        name: "Remove experience filter: 0 - 1 years",
      }),
    );
    // The last one went: focus the one before it.
    expect(
      screen.getByRole("button", { name: "Remove city filter: Kochi" }),
    ).toHaveFocus();
  });

  it("shows Fresher only first when it's on, and its cross turns it off", async () => {
    const { user, store } = renderWithStore(
      <ActiveFilters />,
      withFilters(["Pune"], [], true),
    );
    expect(
      within(screen.getByRole("list", { name: "Active filters" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Fresher only", "Pune"]);

    await user.click(
      screen.getByRole("button", { name: "Remove filter: Fresher only" }),
    );
    expect(store.getState().jobFeed.fresherOnly).toBe(false);
    expect(
      screen.getByRole("button", { name: "Remove city filter: Pune" }),
    ).toHaveFocus();
  });

  it("shows role bubbles after cities, and removes them", async () => {
    const { user, store } = renderWithStore(<ActiveFilters />, {
      preloadedState: {
        jobFeed: {
          search: "",
          filters: {
            city: ["Pune"],
            experience: ["0 - 1 years"],
            role: ["Data Analyst"],
          },
          fresherOnly: false,
        },
      },
    });
    expect(
      within(screen.getByRole("list", { name: "Active filters" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Pune", "Data Analyst", "0 - 1 years"]);
    await user.click(
      screen.getByRole("button", { name: "Remove role filter: Data Analyst" }),
    );
    expect(store.getState().jobFeed.filters.role).toEqual([]);
  });
});

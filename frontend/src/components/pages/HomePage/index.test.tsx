import { describe, expect, it } from "vitest";

import fixture from "@/mocks/fixtures/jobs-all.json";
import { renderWithStore, screen, waitFor } from "@/test/utils";

import { HomePage } from ".";
import { SEARCH_DEBOUNCE_MS } from "./JobFeedHeader/JobSearch";

const searchBox = () => screen.getByRole("searchbox", { name: "Search jobs" });
const noResults = () =>
  screen.queryByRole("heading", { name: "No jobs match your search" });
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("HomePage: empty-state reset", () => {
  it("resets a search that finds nothing: all jobs back and the search box empty", async () => {
    const { user, store } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");

    await user.type(searchBox(), "zzzz-no-such-job{Enter}");
    expect(
      await screen.findByRole("heading", { name: "No jobs match your search" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "No jobs match your search",
    );

    await user.click(
      screen.getByRole("button", { name: "Clear search & filters" }),
    );

    expect(searchBox()).toHaveValue("");
    expect(store.getState().jobFeed).toEqual({
      search: "",
      filters: { city: [], experience: [], role: [] },
      fresherOnly: false,
    });
    await waitFor(() => expect(noResults()).toBeNull());
    expect(
      await screen.findByText(`${fixture.length} jobs`),
    ).toBeInTheDocument();

    // The old text doesn't come back once the debounce runs.
    await wait(SEARCH_DEBOUNCE_MS + 50);
    expect(searchBox()).toHaveValue("");
    expect(store.getState().jobFeed.search).toBe("");
  });

  it("resets search and filters together", async () => {
    const { user, store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "zzzz-no-such-job",
          filters: { city: ["Pune"], experience: ["Internship"], role: [] },
          fresherOnly: true,
        },
      },
    });
    expect(searchBox()).toHaveValue("zzzz-no-such-job");

    await user.click(
      await screen.findByRole("button", { name: "Clear search & filters" }),
    );
    expect(searchBox()).toHaveValue("");
    expect(store.getState().jobFeed.filters).toEqual({
      city: [],
      experience: [],
      role: [],
    });
    expect(screen.getByRole("button", { name: "Filters" })).toBeInTheDocument();
  });

  it("shows the no-results state for filters alone", async () => {
    renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "",
          // A combination with no jobs in the fixture.
          filters: { city: ["Remote"], experience: ["zzzz-level"], role: [] },
          fresherOnly: true,
        },
      },
    });
    expect(
      await screen.findByRole("heading", { name: "No jobs match your search" }),
    ).toBeInTheDocument();
  });

  it("keeps what's being typed when its own search arrives in the store", async () => {
    const { user } = renderWithStore(<HomePage />);
    await user.type(searchBox(), "analyst{Enter}");
    await user.type(searchBox(), " lead");
    await wait(SEARCH_DEBOUNCE_MS / 2);
    expect(searchBox()).toHaveValue("analyst lead");
  });
});

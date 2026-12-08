import { afterEach, describe, expect, it } from "vitest";

import { JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { renderWithStore, screen, waitFor, within } from "@/test/utils";

import { HomePage } from "../..";

const stopRecording: Array<() => void> = [];

/** Records the filter params of every /jobs request. */
function recordFilters() {
  const requests: Array<{ city: string[]; experience: string[] }> = [];
  const listener = ({ request }: { request: Request }) => {
    const url = new URL(request.url);
    if (url.href.startsWith(JOBS_URL)) {
      requests.push({
        city: url.searchParams.getAll("city"),
        experience: url.searchParams.getAll("experience"),
      });
    }
  };
  server.events.on("request:start", listener);
  stopRecording.push(() =>
    server.events.removeListener("request:start", listener),
  );
  return requests;
}

const filtersButton = (name: string | RegExp = /^Filters/) =>
  screen.getByRole("button", { name });
const sheet = () => screen.queryByRole("dialog", { name: "Filters" });

describe("JobFilter (mobile sheet)", () => {
  afterEach(() => {
    stopRecording.splice(0).forEach((stop) => stop());
  });

  it("opens the filter sheet with City and Experience groups", async () => {
    const { user } = renderWithStore(<HomePage />);
    await user.click(filtersButton("Filters"));

    const dialog = sheet();
    expect(dialog).not.toBeNull();
    const scoped = within(dialog as HTMLElement);
    expect(scoped.getByRole("group", { name: "City" })).toBeInTheDocument();
    expect(
      scoped.getByRole("group", { name: "Experience" }),
    ).toBeInTheDocument();
    expect(scoped.getByRole("button", { name: "Internship" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("changes nothing when choices are made and the sheet is closed", async () => {
    const { user, store } = renderWithStore(<HomePage />);
    await user.click(filtersButton());
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    await user.click(screen.getByRole("button", { name: "Internship" }));

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(sheet()).toBeNull();
    expect(store.getState().jobFeed.filters).toEqual({
      city: [],
      experience: [],
    });

    // Reopening starts from the applied filters, not the discarded draft.
    await user.click(filtersButton());
    expect(screen.getByRole("checkbox", { name: "Pune" })).not.toBeChecked();
  });

  it("applies the choices with Show jobs and sends them to the API", async () => {
    const requests = recordFilters();
    const { user, store } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");

    await user.click(filtersButton());
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    await user.click(screen.getByRole("checkbox", { name: "Gurugram" }));
    await user.click(screen.getByRole("button", { name: "Internship" }));
    await user.click(screen.getByRole("button", { name: "Show jobs" }));

    expect(sheet()).toBeNull();
    expect(store.getState().jobFeed.filters).toEqual({
      city: ["Pune", "Gurugram"],
      experience: ["Internship"],
    });
    await waitFor(() =>
      expect(requests).toContainEqual({
        city: ["Gurugram", "Pune"],
        experience: ["Internship"],
      }),
    );
  });

  it("shows the active count on the button and in its accessible name", async () => {
    const { user } = renderWithStore(<HomePage />);
    await user.click(filtersButton("Filters"));
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    await user.click(screen.getByRole("button", { name: "Fresher" }));
    await user.click(screen.getByRole("button", { name: "Show jobs" }));

    const button = filtersButton("Filters, 2 active");
    expect(within(button).getByText("2")).toHaveClass("tabular-nums");
  });

  it("keeps applied filters as the starting draft, and Clear all empties the draft", async () => {
    const { user, store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "",
          filters: { city: ["Pune"], experience: ["Internship"] },
        },
      },
    });
    await user.click(filtersButton("Filters, 2 active"));
    expect(screen.getByRole("checkbox", { name: "Pune" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Internship" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Both layouts are in the DOM in tests (CSS hides one in a browser).
    const inSheet = within(sheet() as HTMLElement);
    await user.click(inSheet.getByRole("button", { name: "Clear all" }));
    expect(inSheet.getByRole("checkbox", { name: "Pune" })).not.toBeChecked();
    expect(inSheet.getByRole("button", { name: "Clear all" })).toBeDisabled();
    // Only the draft is cleared until Show jobs.
    expect(store.getState().jobFeed.filters.city).toEqual(["Pune"]);

    await user.click(screen.getByRole("button", { name: "Show jobs" }));
    expect(store.getState().jobFeed.filters).toEqual({
      city: [],
      experience: [],
    });
    expect(filtersButton("Filters")).toBeInTheDocument();
  });

  it("works together with search", async () => {
    const { user, store } = renderWithStore(<HomePage />);
    await user.type(
      screen.getByRole("searchbox", { name: "Search jobs" }),
      "analyst{Enter}",
    );
    await user.click(filtersButton());
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    await user.click(screen.getByRole("button", { name: "Show jobs" }));

    expect(store.getState().jobFeed).toEqual({
      search: "analyst",
      filters: { city: ["Pune"], experience: [] },
    });
  });
});

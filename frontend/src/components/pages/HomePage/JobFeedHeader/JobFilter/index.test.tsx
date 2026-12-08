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
          fresherOnly: true,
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
      fresherOnly: true,
    });
  });
});

describe("Fresher only", () => {
  /** Records the fresher_only param of every /jobs request (null = left out). */
  function recordFresherOnly() {
    const values: Array<string | null> = [];
    const listener = ({ request }: { request: Request }) => {
      if (request.url.startsWith(JOBS_URL)) {
        values.push(new URL(request.url).searchParams.get("fresher_only"));
      }
    };
    server.events.on("request:start", listener);
    stopRecording.push(() =>
      server.events.removeListener("request:start", listener),
    );
    return values;
  }

  afterEach(() => {
    stopRecording.splice(0).forEach((stop) => stop());
  });

  it("starts on, leaving the backend's default in place", async () => {
    const requests = recordFresherOnly();
    renderWithStore(<HomePage />);
    expect(screen.getByRole("switch", { name: "Fresher only" })).toBeChecked();
    expect(await screen.findByText("206 jobs")).toBeInTheDocument();
    expect(requests.every((value) => value === null)).toBe(true);
  });

  it("desktop: switching it off shows every job and sends fresher_only=false", async () => {
    const requests = recordFresherOnly();
    const { user, store } = renderWithStore(<HomePage />);
    await screen.findByText("206 jobs");

    await user.click(screen.getByRole("switch", { name: "Fresher only" }));
    expect(store.getState().jobFeed.fresherOnly).toBe(false);
    expect(await screen.findByText("300 jobs")).toBeInTheDocument();
    expect(requests.at(-1)).toBe("false");
    // It widens the feed, so it isn't counted as an active filter.
    expect(filtersButton("Filters")).toBeInTheDocument();
  });

  it("mobile: the sheet's switch is a draft, applied with Show jobs", async () => {
    const { user, store } = renderWithStore(<HomePage />);
    await user.click(filtersButton());
    const scoped = within(sheet() as HTMLElement);
    const toggle = scoped.getByRole("switch", { name: "Fresher only" });
    expect(toggle).toHaveAccessibleDescription(
      "0 to 1 year of experience, internships included",
    );

    await user.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(store.getState().jobFeed.fresherOnly).toBe(true);

    await user.click(scoped.getByRole("button", { name: "Show jobs" }));
    expect(store.getState().jobFeed.fresherOnly).toBe(false);
    expect(await screen.findByText("300 jobs")).toBeInTheDocument();
  });

  it("mobile: Clear all in the sheet turns it back on", async () => {
    const { user } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "",
          filters: { city: [], experience: [] },
          fresherOnly: false,
        },
      },
    });
    await user.click(filtersButton());
    const scoped = within(sheet() as HTMLElement);
    await user.click(scoped.getByRole("button", { name: "Clear all" }));
    expect(scoped.getByRole("switch", { name: "Fresher only" })).toBeChecked();
  });

  it("desktop: Clear all turns it back on with the other filters", async () => {
    const { user, store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "",
          filters: { city: ["Pune"], experience: [] },
          fresherOnly: false,
        },
      },
    });
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    await waitFor(() =>
      expect(store.getState().jobFeed.fresherOnly).toBe(true),
    );
  });
});

import { act } from "react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { renderWithStore, screen, waitFor, within } from "@/test/utils";

import { HomePage } from "../../..";

const stopRecording: Array<() => void> = [];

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

/** A matchMedia whose answer the test can flip, like resizing the window. */
function mockScreenWidth(isDesktop: boolean) {
  let matches = isDesktop;
  const listeners = new Set<() => void>();
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return matches;
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
  return {
    resize(nextIsDesktop: boolean) {
      matches = nextIsDesktop;
      listeners.forEach((fn) => fn());
    },
  };
}

const chip = (name: string | RegExp) => screen.getByRole("button", { name });

describe("FilterPopover (desktop chips)", () => {
  afterEach(() => {
    stopRecording.splice(0).forEach((stop) => stop());
    vi.unstubAllGlobals();
  });

  it("applies a choice straight away and sends it to the API", async () => {
    const requests = recordFilters();
    const { user, store } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");

    await user.click(chip("City"));
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));

    expect(store.getState().jobFeed.filters.city).toEqual(["Pune"]);
    await waitFor(() =>
      expect(requests).toContainEqual({ city: ["Pune"], experience: [] }),
    );
    // Still open for more choices.
    expect(chip(/^City/)).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the count on the chip and in its accessible name", async () => {
    const { user } = renderWithStore(<HomePage />);
    await user.click(chip("Experience"));
    await user.click(screen.getByRole("checkbox", { name: "Internship" }));
    await user.click(screen.getByRole("checkbox", { name: "Fresher" }));

    const experience = chip("Experience, 2 active");
    expect(within(experience).getByText("· 2")).toHaveClass("tabular-nums");
    expect(experience).toHaveClass("bg-primary-tint");
    expect(chip("City")).not.toHaveClass("bg-primary-tint");
  });

  it("unchecking a value removes it", async () => {
    const { user, store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "",
          filters: { city: ["Pune"], experience: [] },
          fresherOnly: true,
        },
      },
    });
    await user.click(chip("City, 1 active"));
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    expect(store.getState().jobFeed.filters.city).toEqual([]);
    expect(chip(/^City/)).toHaveAccessibleName("City");
  });

  it("shows Clear all only when a filter is active, and it resets both groups", async () => {
    const { user, store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "analyst",
          filters: { city: ["Pune"], experience: ["Internship"] },
          fresherOnly: true,
        },
      },
    });

    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(store.getState().jobFeed).toEqual({
      search: "analyst",
      filters: { city: [], experience: [] },
      fresherOnly: true,
    });
    expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();
  });

  it("closes an open filter sheet when the window grows to desktop, keeping applied filters", async () => {
    const screenWidth = mockScreenWidth(false);
    const { user, store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "",
          filters: { city: ["Pune"], experience: [] },
          fresherOnly: true,
        },
      },
    });

    await user.click(chip("Filters, 1 active"));
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();

    act(() => screenWidth.resize(true));
    // Removed once its slide down has finished.
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Filters" })).toBeNull(),
    );
    expect(store.getState().jobFeed.filters.city).toEqual(["Pune"]);

    // Back to mobile: the sheet stays closed.
    act(() => screenWidth.resize(false));
    expect(screen.queryByRole("dialog", { name: "Filters" })).toBeNull();
  });

  it("hides the mobile button from md and the chips below md", () => {
    renderWithStore(<HomePage />);
    expect(chip("Filters")).toHaveClass("md:hidden");
    expect(chip("City").closest("div.hidden")).toHaveClass("md:flex");
  });
});

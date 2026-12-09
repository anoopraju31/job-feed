import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import fixture from "@/mocks/fixtures/jobs-all.json";
import { createJobsHandler, JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { act, renderWithStore, screen, waitFor } from "@/test/utils";

import { JobFeedHeader } from ".";

/** A fake IntersectionObserver that reports the title row's position on demand. */
function mockTitleObserver() {
  let report: (top: number, visible: boolean) => void = () => {};
  class FakeObserver {
    constructor(callback: IntersectionObserverCallback) {
      report = (top, visible) =>
        callback(
          [
            {
              isIntersecting: visible,
              boundingClientRect: { top } as DOMRectReadOnly,
            } as IntersectionObserverEntry,
          ],
          this as unknown as IntersectionObserver,
        );
    }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  return { report: (top: number, visible: boolean) => report(top, visible) };
}

describe("JobFeedHeader", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the page title as the only h1 in a banner", () => {
    renderWithStore(<JobFeedHeader />);
    const banner = screen.getByRole("banner");
    expect(banner).toContainElement(
      screen.getByRole("heading", { level: 1, name: "Job Feed" }),
    );
  });

  it("hides the count while the first page loads, then shows it with tabular numbers", async () => {
    renderWithStore(<JobFeedHeader />);
    expect(screen.queryByText(/\d+ jobs?$/)).toBeNull();

    const count = await screen.findByText(`${fixture.length} jobs`);
    expect(count).toHaveClass("tabular-nums");
  });

  it("uses the singular for one job", async () => {
    server.use(createJobsHandler(fixture.slice(0, 1)));
    renderWithStore(<JobFeedHeader />);
    expect(await screen.findByText("1 job")).toBeInTheDocument();
  });

  it("shows no count when the first page fails", async () => {
    server.use(
      http.get(JOBS_URL, () => HttpResponse.json({}, { status: 500 })),
    );
    const { store } = renderWithStore(<JobFeedHeader />);
    await waitFor(() =>
      expect(
        Object.values(store.getState().jobsApi.queries).some(
          (q) => q?.status === "rejected",
        ),
      ).toBe(true),
    );
    expect(screen.queryByText(/\d+ jobs?$/)).toBeNull();
  });

  it("has the search box in its controls row", () => {
    renderWithStore(<JobFeedHeader />);
    expect(screen.getByRole("banner")).toContainElement(
      screen.getByRole("searchbox", { name: "Search jobs" }),
    );
  });

  it("is sticky, with the title row scrolling away on mobile only", () => {
    renderWithStore(<JobFeedHeader />);
    expect(screen.getByRole("banner")).toHaveClass(
      "sticky",
      "-top-13",
      "md:top-0",
    );
    // The title row is exactly the height the header hides on mobile.
    expect(screen.getByRole("heading", { level: 1 }).parentElement).toHaveClass(
      "h-13",
      "md:h-auto",
    );
    // Once stuck, the controls keep space above them.
    expect(
      screen.getByRole("searchbox").closest("form")?.parentElement
        ?.parentElement,
    ).toHaveClass("pt-3", "md:pt-0");
  });

  it("shows the bottom border only after the title scrolls away", () => {
    const io = mockTitleObserver();
    renderWithStore(<JobFeedHeader />);
    const banner = screen.getByRole("banner");
    expect(banner).toHaveClass("border-b", "border-transparent");

    act(() => io.report(-64, false));
    expect(banner).toHaveClass("border-border");
    expect(banner).not.toHaveClass("border-transparent");

    act(() => io.report(0, true));
    expect(banner).toHaveClass("border-transparent");
  });
});

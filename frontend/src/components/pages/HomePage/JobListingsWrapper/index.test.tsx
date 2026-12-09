import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import fixture from "@/mocks/fixtures/jobs-all.json";
import { createJobsHandler, JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { mockIntersectionObserver } from "@/test/intersectionObserver";
import { act, renderWithStore, screen, waitFor } from "@/test/utils";

import { JobListingsWrapper } from ".";

const stopRecording: Array<() => void> = [];

/** Records the page number of every /jobs request made during this test. */
function recordPages() {
  const pages: string[] = [];
  const listener = ({ request }: { request: Request }) => {
    const url = new URL(request.url);
    if (url.href.startsWith(JOBS_URL)) {
      pages.push(url.searchParams.get("page") ?? "");
    }
  };
  server.events.on("request:start", listener);
  stopRecording.push(() =>
    server.events.removeListener("request:start", listener),
  );
  return pages;
}

const fail = () => HttpResponse.json({ detail: "boom" }, { status: 500 });

describe("JobListingsWrapper", () => {
  let io: ReturnType<typeof mockIntersectionObserver>;

  beforeEach(() => {
    io = mockIntersectionObserver();
  });

  afterEach(() => {
    io.restore();
    stopRecording.splice(0).forEach((stop) => stop());
  });

  /** Jobs loaded into the list. The list is virtualized, so fewer are rendered. */
  const loaded = () =>
    Number(
      screen.queryAllByRole("listitem")[0]?.getAttribute("aria-setsize") ?? 0,
    );
  const status = () => screen.getByRole("status");

  it("shows skeletons, then the first page of cards", async () => {
    renderWithStore(<JobListingsWrapper />);

    expect(screen.getAllByTestId("skeleton-job-listing-card")).toHaveLength(4);
    expect(status()).toHaveTextContent("Loading jobs");

    await waitFor(() => expect(loaded()).toBe(20));
    expect(screen.queryByTestId("skeleton-job-listing-card")).toBeNull();
    expect(status()).toHaveTextContent(`${fixture.length} jobs found`);
  });

  it("loads the next page when the sentinel comes into view, one request at a time", async () => {
    // Page 2 waits until the test releases it, so its loading state can be checked.
    let releasePage2 = () => {};
    const page2Released = new Promise<void>((resolve) => {
      releasePage2 = resolve;
    });
    const realHandler = createJobsHandler();
    server.use(
      http.get(JOBS_URL, async (info) => {
        if (new URL(info.request.url).searchParams.get("page") === "2") {
          await page2Released;
        }
        return realHandler.run(info).then((r) => r?.response);
      }),
    );
    const pages = recordPages();
    renderWithStore(<JobListingsWrapper />);
    await waitFor(() => expect(loaded()).toBe(20));

    act(() => io.setVisible(true));
    expect(
      await screen.findAllByTestId("skeleton-job-listing-card"),
    ).toHaveLength(2);
    // The sentinel is still visible while page 2 loads: no second request.
    act(() => io.setVisible(true));
    expect(pages).toEqual(["1", "2"]);

    releasePage2();
    await waitFor(() => expect(loaded()).toBeGreaterThanOrEqual(40));
    // Still visible after page 2 (a short page on a tall screen): page 3 follows.
    await waitFor(() => expect(loaded()).toBe(60));
    expect(pages.slice(0, 3)).toEqual(["1", "2", "3"]);
    expect(new Set(pages).size).toBe(pages.length);
  });

  it("shows the end of the list after the last page and stops loading", async () => {
    server.use(createJobsHandler(fixture.slice(0, 25)));
    const pages = recordPages();
    renderWithStore(<JobListingsWrapper />);
    await waitFor(() => expect(loaded()).toBe(20));

    act(() => io.setVisible(true));
    expect(
      await screen.findByText("You've reached the end · 25 jobs"),
    ).toBeInTheDocument();
    expect(loaded()).toBe(25);
    expect(pages).toEqual(["1", "2"]);
  });

  it("shows the end message straight away when everything fits on one page", async () => {
    server.use(createJobsHandler(fixture.slice(0, 3)));
    renderWithStore(<JobListingsWrapper />);
    expect(
      await screen.findByText("You've reached the end · 3 jobs"),
    ).toBeInTheDocument();
  });

  it("shows an error when the first page fails, and Retry loads it", async () => {
    server.use(http.get(JOBS_URL, fail, { once: true }));
    const { user } = renderWithStore(<JobListingsWrapper />);

    expect(
      await screen.findByRole("heading", { name: "Something went wrong" }),
    ).toBeInTheDocument();
    expect(status()).toHaveTextContent("Something went wrong");

    await user.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(loaded()).toBe(20));
    expect(
      screen.queryByRole("heading", { name: "Something went wrong" }),
    ).toBeNull();
  });

  it("keeps loaded cards when the next page fails, and Retry loads it", async () => {
    server.use(
      http.get(
        JOBS_URL,
        ({ request }) =>
          new URL(request.url).searchParams.get("page") === "2"
            ? fail()
            : undefined,
        { once: false },
      ),
    );
    const { user } = renderWithStore(<JobListingsWrapper />);
    await waitFor(() => expect(loaded()).toBe(20));

    act(() => io.setVisible(true));
    expect(
      await screen.findByText("Couldn't load more jobs.", { selector: "p" }),
    ).toBeInTheDocument();
    expect(loaded()).toBe(20);
    expect(status()).toHaveTextContent("Couldn't load more jobs.");

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(loaded()).toBeGreaterThanOrEqual(40));
    expect(
      screen.queryByText("Couldn't load more jobs.", { selector: "p" }),
    ).toBeNull();
  });

  it("doesn't retry a failed next page on its own", async () => {
    server.use(
      http.get(JOBS_URL, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? fail()
          : undefined,
      ),
    );
    const pages = recordPages();
    renderWithStore(<JobListingsWrapper />);
    await waitFor(() => expect(loaded()).toBe(20));

    act(() => io.setVisible(true));
    await screen.findByText("Couldn't load more jobs.", { selector: "p" });
    act(() => io.setVisible(true));
    expect(pages).toEqual(["1", "2"]);
  });

  it("shows the no-jobs state when the feed is empty", async () => {
    server.use(createJobsHandler([]));
    renderWithStore(<JobListingsWrapper />);

    expect(
      await screen.findByRole("heading", { name: "No jobs posted yet" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(status()).toHaveTextContent("No jobs posted yet");
  });

  it("shows the no-results state with a reset button when a search finds nothing", async () => {
    server.use(createJobsHandler([]));
    const { user, store } = renderWithStore(<JobListingsWrapper />, {
      preloadedState: {
        jobFeed: {
          search: "zzz",
          filters: { city: [], experience: [], role: [] },
          fresherOnly: true,
        },
      },
    });

    await user.click(
      await screen.findByRole("button", { name: "Clear search & filters" }),
    );
    expect(store.getState().jobFeed.search).toBe("");
  });

  it("shows each job once when pages overlap", async () => {
    const [a, b, c] = fixture;
    server.use(
      http.get(JOBS_URL, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get("page"));
        return HttpResponse.json({
          jobs: page === 1 ? [a, b] : [b, c],
          total_jobs: 3,
          page,
          limit: 20,
          total_pages: 2,
        });
      }),
    );
    renderWithStore(<JobListingsWrapper />);
    await waitFor(() => expect(loaded()).toBe(2));

    act(() => io.setVisible(true));
    await screen.findByText("You've reached the end · 3 jobs");
    expect(loaded()).toBe(3);
  });
});

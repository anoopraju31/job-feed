import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import fixture from "@/mocks/fixtures/jobs.json";
import { createJobsHandler, JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { selectJobsQueryArgs } from "@/store/slices/jobFeedSlice";
import { act, renderHookWithStore, waitFor } from "@/test/utils";

import {
  getNextPageParam,
  jobsApi,
  PAGE_SIZE,
  useGetJobsInfiniteQuery,
} from "./jobsApi";

import type { JobsQueryArgs, JobsResponse } from "@/types/job";

const allJobs: JobsQueryArgs = { q: "", city: [], experience: [], role: [] };

/** Records every request URL MSW sees (handlers still answer them). */
function recordRequests() {
  const urls: URL[] = [];
  server.events.on("request:start", ({ request }) => {
    urls.push(new URL(request.url));
  });
  return urls;
}

describe("getNextPageParam", () => {
  const page = (n: number, total: number) =>
    ({ page: n, total_pages: total }) as JobsResponse;

  it("returns the next page number", () => {
    expect(getNextPageParam(page(1, 11))).toBe(2);
  });

  it("returns undefined on the last page and when there are no results", () => {
    expect(getNextPageParam(page(11, 11))).toBeUndefined();
    expect(getNextPageParam(page(1, 0))).toBeUndefined();
  });
});

describe("useGetJobsInfiniteQuery", () => {
  it("loads page 1, then page 2, then reports no more pages after the last", async () => {
    server.use(createJobsHandler(fixture.slice(0, 45))); // 3 pages of 20
    const { result } = renderHookWithStore(() =>
      useGetJobsInfiniteQuery(allJobs),
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.pages).toHaveLength(1);
    expect(result.current.data?.pages[0]?.jobs).toHaveLength(PAGE_SIZE);
    expect(result.current.hasNextPage).toBe(true);

    // fetchNextPage resolves before the hook re-renders, so wait for the hook.
    await act(() => result.current.fetchNextPage());
    await waitFor(() =>
      expect(result.current.data?.pages.map((p) => p.page)).toEqual([1, 2]),
    );

    await act(() => result.current.fetchNextPage());
    await waitFor(() =>
      expect(result.current.data?.pages.map((p) => p.jobs.length)).toEqual([
        20, 20, 5,
      ]),
    );
    expect(result.current.hasNextPage).toBe(false);
  });

  it("sends page, limit, text and repeated filters", async () => {
    const urls = recordRequests();
    const args: JobsQueryArgs = {
      q: "manager",
      city: ["Pune", "Gurugram"],
      experience: ["Internship"],
      role: [],
    };
    const { result } = renderHookWithStore(() => useGetJobsInfiniteQuery(args));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const sent = urls[0]!.searchParams;
    expect(sent.get("page")).toBe("1");
    expect(sent.get("limit")).toBe(String(PAGE_SIZE));
    expect(sent.get("text")).toBe("manager");
    expect(sent.getAll("city")).toEqual(["Gurugram", "Pune"]);
    expect(sent.getAll("experience")).toEqual(["Internship"]);
  });

  it("keeps a separate cache entry for different args", async () => {
    const { store } = renderHookWithStore(() =>
      useGetJobsInfiniteQuery(allJobs),
    );
    await act(() =>
      store.dispatch(
        jobsApi.endpoints.getJobs.initiate({ ...allJobs, city: ["Pune"] }),
      ),
    );
    await waitFor(() =>
      expect(Object.keys(store.getState().jobsApi.queries)).toHaveLength(2),
    );
  });

  it("reuses one cache entry for the same filters chosen in a different order", async () => {
    const urls = recordRequests();
    const argsA = selectJobsQueryArgs({
      jobFeed: {
        search: "",
        filters: { city: ["Remote", "Pune"], experience: [], role: [] },
        fresherOnly: true,
      },
    });
    const argsB = selectJobsQueryArgs({
      jobFeed: {
        search: "",
        filters: { city: ["Pune", "Remote"], experience: [], role: [] },
        fresherOnly: true,
      },
    });
    const { store } = renderHookWithStore(() => useGetJobsInfiniteQuery(argsA));

    await waitFor(() => expect(urls).toHaveLength(1));
    await act(() => store.dispatch(jobsApi.endpoints.getJobs.initiate(argsB)));

    expect(Object.keys(store.getState().jobsApi.queries)).toHaveLength(1);
    expect(urls).toHaveLength(1);
  });

  it("turns a response in the wrong shape into an error state, without console errors", async () => {
    const consoleError = vi.spyOn(console, "error");
    server.use(
      http.get(JOBS_URL, () => HttpResponse.json({ results: [], total: 0 })),
    );
    const { result } = renderHookWithStore(() =>
      useGetJobsInfiniteQuery(allJobs),
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ status: "PARSING_ERROR" });
    expect(result.current.data).toBeUndefined();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("reports a first-page server error", async () => {
    server.use(
      http.get(JOBS_URL, () =>
        HttpResponse.json({ detail: "boom" }, { status: 500 }),
      ),
    );
    const { result } = renderHookWithStore(() =>
      useGetJobsInfiniteQuery(allJobs),
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ status: 500 });
  });

  it("keeps loaded pages when the next page fails (__fail=next)", async () => {
    const urls = recordRequests();
    const { result } = renderHookWithStore(() =>
      useGetJobsInfiniteQuery(allJobs),
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    server.use(
      http.get(JOBS_URL, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "1"
          ? undefined
          : HttpResponse.json({ detail: "boom" }, { status: 500 }),
      ),
    );
    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.isFetchNextPageError).toBe(true));
    expect(result.current.data?.pages).toHaveLength(1);
    expect(urls.filter((u) => u.searchParams.get("page") === "2")).toHaveLength(
      1,
    );
  });
});

import { http } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createJobsHandler, JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { renderWithStore, screen, waitFor } from "@/test/utils";

import { SEARCH_DEBOUNCE_MS } from ".";
import { HomePage } from "../..";

const stopRecording: Array<() => void> = [];

/** Records the `text` param of every /jobs request ("" when not sent). */
function recordSearches() {
  const texts: string[] = [];
  const listener = ({ request }: { request: Request }) => {
    const url = new URL(request.url);
    if (url.href.startsWith(JOBS_URL)) {
      texts.push(url.searchParams.get("text") ?? "");
    }
  };
  server.events.on("request:start", listener);
  stopRecording.push(() =>
    server.events.removeListener("request:start", listener),
  );
  return texts;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const searchBox = () => screen.getByRole("searchbox", { name: "Search jobs" });

describe("JobSearch", () => {
  afterEach(() => {
    stopRecording.splice(0).forEach((stop) => stop());
    vi.restoreAllMocks();
  });

  it("sits in a search landmark with a label", () => {
    renderWithStore(<HomePage />);
    expect(screen.getByRole("search")).toContainElement(searchBox());
    expect(searchBox()).toHaveAttribute("enterkeyhint", "search");
    expect(searchBox()).toHaveClass("text-input");
  });

  it("starts from the committed search and keeps it on mount", async () => {
    const { store } = renderWithStore(<HomePage />, {
      preloadedState: {
        jobFeed: {
          search: "analyst",
          filters: { city: [], experience: [], role: [] },
          fresherOnly: true,
        },
      },
    });
    expect(searchBox()).toHaveValue("analyst");
    await wait(SEARCH_DEBOUNCE_MS + 50);
    expect(store.getState().jobFeed.search).toBe("analyst");
  });

  it("sends one request with the full text after typing stops", async () => {
    const texts = recordSearches();
    const { user, store } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");

    await user.type(searchBox(), "product");
    expect(store.getState().jobFeed.search).toBe("");

    await waitFor(() =>
      expect(store.getState().jobFeed.search).toBe("product"),
    );
    await waitFor(() => expect(texts).toContain("product"));
    await wait(SEARCH_DEBOUNCE_MS);
    expect(texts.filter(Boolean)).toEqual(["product"]);
  });

  it("applies the search straight away on Enter", async () => {
    const { user, store } = renderWithStore(<HomePage />);

    await user.type(searchBox(), "analyst{Enter}");
    expect(store.getState().jobFeed.search).toBe("analyst");
  });

  it("clears the search, shows all jobs and refocuses the input", async () => {
    const { user, store } = renderWithStore(<HomePage />);
    await user.type(searchBox(), "analyst{Enter}");

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(searchBox()).toHaveValue("");
    expect(searchBox()).toHaveFocus();
    expect(store.getState().jobFeed.search).toBe("");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("sends no search for spaces only", async () => {
    const texts = recordSearches();
    const { user, store } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");

    await user.type(searchBox(), "   {Enter}");
    await wait(SEARCH_DEBOUNCE_MS + 50);
    expect(store.getState().jobFeed.search).toBe("");
    expect(texts.filter(Boolean)).toEqual([]);
  });

  it("dims the list while new results load, then scrolls to the top", async () => {
    let release = () => {};
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    const realHandler = createJobsHandler();
    server.use(
      http.get(JOBS_URL, async (info) => {
        if (new URL(info.request.url).searchParams.get("text")) await released;
        return realHandler.run(info).then((r) => r?.response);
      }),
    );
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    Object.defineProperty(window, "scrollY", {
      value: 800,
      configurable: true,
    });

    const { user } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");
    // The virtualizer may scroll for its own measurements; only ours goes to 0.
    const toTop = { top: 0, behavior: "instant" };
    expect(scrollTo).not.toHaveBeenCalledWith(toTop);

    await user.type(searchBox(), "product{Enter}");
    await waitFor(() =>
      expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true"),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Loading jobs");

    release();
    await waitFor(() =>
      expect(screen.getByRole("list")).not.toHaveAttribute("aria-busy"),
    );
    expect(scrollTo).toHaveBeenCalledWith(toTop);
    expect(screen.getByRole("status")).toHaveTextContent(/jobs? found/);

    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });
});

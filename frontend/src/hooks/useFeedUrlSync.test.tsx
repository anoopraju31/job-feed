import { act } from "react";

import { afterEach, describe, expect, it } from "vitest";

import { HomePage } from "@/components/pages/HomePage";
import { JOBS_URL } from "@/mocks/handlers";
import { server } from "@/mocks/server";
import { renderWithStore, screen, waitFor } from "@/test/utils";

const stopRecording: Array<() => void> = [];
afterEach(() => stopRecording.splice(0).forEach((stop) => stop()));

/** Records the query of every /jobs request made during this test. */
function recordRequests() {
  const queries: URLSearchParams[] = [];
  const listener = ({ request }: { request: Request }) => {
    if (request.url.startsWith(JOBS_URL)) {
      queries.push(new URL(request.url).searchParams);
    }
  };
  server.events.on("request:start", listener);
  stopRecording.push(() =>
    server.events.removeListener("request:start", listener),
  );
  return queries;
}

const searchBox = () => screen.getByRole("searchbox", { name: "Search jobs" });
const query = () => window.location.search;

describe("search and filters in the URL", () => {
  it("restores them from the URL on load, and the first request already uses them", async () => {
    window.history.replaceState(
      null,
      "",
      "/?q=analyst&city=Pune&experience=Wizard",
    );
    const requests = recordRequests();
    const { store } = renderWithStore(<HomePage />);

    expect(searchBox()).toHaveValue("analyst");
    expect(
      screen.getByRole("button", { name: "Filters, 1 active" }),
    ).toBeInTheDocument();
    // Unknown experience values are dropped (cities are free text).
    expect(store.getState().jobFeed.filters.city).toEqual(["Pune"]);

    await screen.findAllByRole("article");
    expect(requests.length).toBeGreaterThan(0);
    for (const params of requests) {
      expect(params.get("text")).toBe("analyst");
      expect(params.getAll("city")).toEqual(["Pune"]);
    }
    // The URL is rewritten without the unknown value.
    expect(query()).toBe("?q=analyst&city=Pune");
  });

  it("writes search and filter changes to the URL, keeping other params", async () => {
    window.history.replaceState(null, "", "/?ref=newsletter");
    const { user } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");
    const historyLength = window.history.length;

    await user.type(searchBox(), "product manager{Enter}");
    await waitFor(() =>
      expect(query()).toBe("?ref=newsletter&q=product+manager"),
    );

    await user.click(screen.getByRole("button", { name: /^Filters/ }));
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    await user.click(screen.getByRole("button", { name: "Show jobs" }));
    await waitFor(() =>
      expect(query()).toBe("?ref=newsletter&q=product+manager&city=Pune"),
    );
    // Replaced, not pushed: typing doesn't fill the history.
    expect(window.history.length).toBe(historyLength);
  });

  it("clears the URL when the feed is reset", async () => {
    window.history.replaceState(null, "", "/?q=zzzz-no-such-job");
    const { user } = renderWithStore(<HomePage />);
    await user.click(
      await screen.findByRole("button", { name: "Clear search & filters" }),
    );
    await waitFor(() => expect(query()).toBe(""));
    expect(searchBox()).toHaveValue("");
  });

  it("restores the state from the URL on back and forward", async () => {
    const { store } = renderWithStore(<HomePage />);
    await screen.findAllByRole("article");

    act(() => {
      window.history.pushState(null, "", "/?q=design&city=Remote");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(store.getState().jobFeed).toEqual({
      search: "design",
      filters: { city: ["Remote"], experience: [], role: [] },
      fresherOnly: false,
    });
    await waitFor(() => expect(searchBox()).toHaveValue("design"));

    act(() => {
      window.history.pushState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(store.getState().jobFeed.search).toBe("");
    await waitFor(() => expect(searchBox()).toHaveValue(""));
  });

  it("keeps fresher only on in the URL, and restores it", async () => {
    window.history.replaceState(null, "", "/?fresher_only=true");
    const { store, user } = renderWithStore(<HomePage />);
    expect(store.getState().jobFeed.fresherOnly).toBe(true);
    expect(await screen.findByText("206 jobs")).toBeInTheDocument();
    expect(query()).toBe("?fresher_only=true");
    await user.click(
      screen.getByRole("button", { name: /^Filters, 1 active/ }),
    );
    expect(screen.getByRole("switch", { name: "Fresher only" })).toBeChecked();
  });
});

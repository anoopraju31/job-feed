import { describe, expect, it } from "vitest";

import { act, render, renderWithStore, screen } from "@/test/utils";

import { useAppDispatch, useAppSelector } from "./hooks";
import { searchChanged } from "./slices/jobFeedSlice";
import { StoreProvider } from "./StoreProvider";

function SearchProbe() {
  const search = useAppSelector((state) => state.jobFeed.search);
  const dispatch = useAppDispatch();
  return (
    <button type="button" onClick={() => dispatch(searchChanged("analyst"))}>
      search: {search || "(none)"}
    </button>
  );
}

describe("StoreProvider", () => {
  it("gives children a working store", async () => {
    render(
      <StoreProvider>
        <SearchProbe />
      </StoreProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("search: (none)");

    await act(async () => screen.getByRole("button").click());

    expect(screen.getByRole("button")).toHaveTextContent("search: analyst");
  });

  it("creates a separate store for each provider", async () => {
    render(
      <>
        <StoreProvider>
          <SearchProbe />
        </StoreProvider>
        <StoreProvider>
          <SearchProbe />
        </StoreProvider>
      </>,
    );
    const [first, second] = screen.getAllByRole("button");

    await act(async () => first!.click());

    expect(first).toHaveTextContent("search: analyst");
    expect(second).toHaveTextContent("search: (none)");
  });
});

describe("renderWithStore", () => {
  it("uses the preloaded state and returns the store", async () => {
    const { store, user } = renderWithStore(<SearchProbe />, {
      preloadedState: {
        jobFeed: {
          search: "pm",
          filters: { city: [], experience: [], role: [] },
          fresherOnly: true,
        },
      },
    });
    expect(screen.getByRole("button")).toHaveTextContent("search: pm");

    await user.click(screen.getByRole("button"));

    expect(store.getState().jobFeed.search).toBe("analyst");
  });
});

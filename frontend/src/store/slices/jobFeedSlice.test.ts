import { describe, expect, it } from "vitest";

import reducer, {
  feedReset,
  feedRestored,
  filtersApplied,
  filtersCleared,
  filterToggled,
  fresherOnlyChanged,
  initialState,
  searchChanged,
  selectActiveFilterCount,
  selectHasSearchOrFilters,
  selectJobsQueryArgs,
  type JobFeedState,
} from "./jobFeedSlice";

const withFilters = (
  city: string[],
  experience: string[],
  search = "",
): JobFeedState => ({
  search,
  filters: { city, experience, role: [] },
  fresherOnly: false,
});

describe("jobFeed reducer", () => {
  it("starts with no search and no filters", () => {
    expect(reducer(undefined, { type: "@@init" })).toEqual(initialState);
  });

  it("searchChanged stores the trimmed text", () => {
    expect(reducer(initialState, searchChanged("  pm ")).search).toBe("pm");
    expect(
      reducer(withFilters([], [], "pm"), searchChanged("   ")).search,
    ).toBe("");
  });

  it("filtersApplied replaces both groups, dropping blanks and duplicates", () => {
    const state = reducer(
      withFilters(["Pune"], ["Fresher"]),
      filtersApplied({
        city: ["Remote", " Remote ", ""],
        experience: [],
        role: [],
      }),
    );
    expect(state.filters).toEqual({
      city: ["Remote"],
      experience: [],
      role: [],
    });
  });

  it("filterToggled adds a value, then removes it", () => {
    const added = reducer(
      initialState,
      filterToggled({ key: "city", value: "Pune" }),
    );
    expect(added.filters.city).toEqual(["Pune"]);
    const removed = reducer(
      added,
      filterToggled({ key: "city", value: "Pune" }),
    );
    expect(removed.filters.city).toEqual([]);
  });

  it("filterToggled only touches its own group and ignores blank values", () => {
    const state = reducer(
      withFilters(["Pune"], []),
      filterToggled({ key: "experience", value: "Internship" }),
    );
    expect(state.filters).toEqual({
      city: ["Pune"],
      experience: ["Internship"],
      role: [],
    });
    expect(reducer(state, filterToggled({ key: "city", value: "  " }))).toEqual(
      state,
    );
  });

  it("filtersCleared resets filters but keeps the search", () => {
    expect(
      reducer(withFilters(["Pune"], ["Fresher"], "pm"), filtersCleared()),
    ).toEqual(withFilters([], [], "pm"));
  });

  it("starts with fresher only off, and fresherOnlyChanged switches it", () => {
    expect(initialState.fresherOnly).toBe(false);
    expect(reducer(initialState, fresherOnlyChanged(true)).fresherOnly).toBe(
      true,
    );
  });

  it("filtersCleared and feedReset turn fresher only off", () => {
    const on = { ...withFilters(["Pune"], []), fresherOnly: true };
    expect(reducer(on, filtersCleared()).fresherOnly).toBe(false);
    expect(reducer(on, feedReset()).fresherOnly).toBe(false);
  });

  it("selectJobsQueryArgs passes fresher only through, and it counts as an active filter when on", () => {
    const jobFeed = { ...withFilters([], []), fresherOnly: true };
    expect(selectJobsQueryArgs({ jobFeed }).fresherOnly).toBe(true);
    expect(selectActiveFilterCount({ jobFeed })).toBe(1);
    expect(
      selectActiveFilterCount({ jobFeed: { ...jobFeed, fresherOnly: false } }),
    ).toBe(0);
  });

  it("feedReset resets search and filters", () => {
    expect(
      reducer(withFilters(["Pune"], ["Fresher"], "pm"), feedReset()),
    ).toEqual(initialState);
  });

  it("feedRestored replaces search and filters, cleaned", () => {
    expect(
      reducer(
        withFilters(["Pune"], [], "old"),
        feedRestored(
          withFilters(["Remote", "Remote", " "], ["Fresher"], " pm "),
        ),
      ),
    ).toEqual(withFilters(["Remote"], ["Fresher"], "pm"));
  });
});

describe("jobFeed selectors", () => {
  it("selectJobsQueryArgs maps search to q and sorts the filter values", () => {
    const state = {
      jobFeed: withFilters(["Remote", "Pune"], ["Internship", "Fresher"], "pm"),
    };
    expect(selectJobsQueryArgs(state)).toEqual({
      q: "pm",
      city: ["Pune", "Remote"],
      experience: ["Fresher", "Internship"],
      role: [],
      fresherOnly: false,
    });
  });

  it("selectJobsQueryArgs returns the same object when unrelated state changes", () => {
    const jobFeed = withFilters(["Pune"], [], "pm");
    const first = selectJobsQueryArgs({ jobFeed });
    const second = selectJobsQueryArgs({ jobFeed, other: { anything: 1 } } as {
      jobFeed: JobFeedState;
    });
    expect(second).toBe(first);
  });

  it("selectJobsQueryArgs gives equal args for the same filters in a different order", () => {
    const a = selectJobsQueryArgs({
      jobFeed: withFilters(["Pune", "Remote"], []),
    });
    const b = selectJobsQueryArgs({
      jobFeed: withFilters(["Remote", "Pune"], []),
    });
    expect(b).toEqual(a);
  });

  it("selectActiveFilterCount counts values across both groups", () => {
    expect(selectActiveFilterCount({ jobFeed: initialState })).toBe(0);
    expect(
      selectActiveFilterCount({
        jobFeed: withFilters(["Pune", "Remote"], ["Fresher"]),
      }),
    ).toBe(3);
  });

  it("selectHasSearchOrFilters is true for a search or any filter", () => {
    expect(selectHasSearchOrFilters({ jobFeed: initialState })).toBe(false);
    expect(
      selectHasSearchOrFilters({ jobFeed: withFilters([], [], "pm") }),
    ).toBe(true);
    expect(
      selectHasSearchOrFilters({ jobFeed: withFilters([], ["Fresher"]) }),
    ).toBe(true);
  });
});

import {
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { JobsQueryArgs } from "@/types/job";

export type FilterKey = "city" | "experience";

export interface JobFeedFilters {
  city: string[]; // [] = all cities
  experience: string[]; // [] = all levels
}

export interface JobFeedState {
  /** Committed (debounced) search text, trimmed. */
  search: string;
  filters: JobFeedFilters;
}

export const initialState: JobFeedState = {
  search: "",
  filters: { city: [], experience: [] },
};

/** Trims, drops blanks and duplicates. */
function cleanValues(values: string[]): string[] {
  return [...new Set(values.map((v) => v.trim()).filter(Boolean))];
}

export const jobFeedSlice = createSlice({
  name: "jobFeed",
  initialState,
  reducers: {
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload.trim();
    },
    /** Replaces all filters (the mobile sheet's "Show jobs"). */
    filtersApplied(state, action: PayloadAction<JobFeedFilters>) {
      state.filters = {
        city: cleanValues(action.payload.city),
        experience: cleanValues(action.payload.experience),
      };
    },
    /** Adds or removes one value (desktop popovers). */
    filterToggled(
      state,
      action: PayloadAction<{ key: FilterKey; value: string }>,
    ) {
      const { key } = action.payload;
      const value = action.payload.value.trim();
      if (!value) return;
      const values = state.filters[key];
      state.filters[key] = values.includes(value)
        ? values.filter((v) => v !== value)
        : [...values, value];
    },
    filtersCleared(state) {
      state.filters = initialState.filters;
    },
    /** Resets search and filters (empty-state button). */
    feedReset() {
      return initialState;
    },
    /** Replaces search and filters, from the page URL (load, back/forward). */
    feedRestored(state, action: PayloadAction<JobFeedState>) {
      state.search = action.payload.search.trim();
      state.filters = {
        city: cleanValues(action.payload.filters.city),
        experience: cleanValues(action.payload.filters.experience),
      };
    },
  },
});

export const {
  searchChanged,
  filtersApplied,
  filterToggled,
  filtersCleared,
  feedReset,
  feedRestored,
} = jobFeedSlice.actions;

export default jobFeedSlice.reducer;

// Selectors take the root state's `jobFeed` part, so this file doesn't
// depend on the store (which imports this file).
type WithJobFeed = { jobFeed: JobFeedState };

export const selectSearch = (state: WithJobFeed) => state.jobFeed.search;
export const selectFilters = (state: WithJobFeed) => state.jobFeed.filters;

/**
 * Args for the jobs query. Memoized, so it returns the same object until
 * search or filters change. Arrays are sorted because RTK Query's cache key
 * comes from this object: the same filters picked in a different order must
 * give an equal object (ARCHITECTURE.md Section 6.3).
 */
export const selectJobsQueryArgs = createSelector(
  [selectSearch, selectFilters],
  (search, filters): JobsQueryArgs => ({
    q: search,
    city: [...filters.city].sort(),
    experience: [...filters.experience].sort(),
  }),
);

export const selectActiveFilterCount = createSelector(
  [selectFilters],
  (filters) => filters.city.length + filters.experience.length,
);

/** True when a search or any filter is active (picks the empty-state variant). */
export const selectHasSearchOrFilters = createSelector(
  [selectSearch, selectActiveFilterCount],
  (search, count) => search !== "" || count > 0,
);

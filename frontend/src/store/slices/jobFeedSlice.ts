import {
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { JobsQueryArgs } from "@/types/job";

export type FilterKey = "city" | "experience" | "role";

export interface JobFeedFilters {
  city: string[]; // [] = all cities
  experience: string[]; // [] = all levels
  role: string[]; // [] = all roles (matched against job titles)
}

export interface JobFeedState {
  /** Committed (debounced) search text, trimmed. */
  search: string;
  filters: JobFeedFilters;
  /**
   * Only posts open to freshers (0 to 1 year). Off by default, so every post
   * shows (the backend's own default is on, so off is always sent). Counts as
   * an active filter when on.
   */
  fresherOnly: boolean;
}

export const initialState: JobFeedState = {
  search: "",
  filters: { city: [], experience: [], role: [] },
  fresherOnly: false,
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
        role: cleanValues(action.payload.role),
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
    fresherOnlyChanged(state, action: PayloadAction<boolean>) {
      state.fresherOnly = action.payload;
    },
    /** Clears city, experience and role, and turns "Fresher only" off. */
    filtersCleared(state) {
      state.filters = initialState.filters;
      state.fresherOnly = initialState.fresherOnly;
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
        role: cleanValues(action.payload.filters.role),
      };
      state.fresherOnly = action.payload.fresherOnly;
    },
  },
});

export const {
  searchChanged,
  filtersApplied,
  filterToggled,
  filtersCleared,
  fresherOnlyChanged,
  feedReset,
  feedRestored,
} = jobFeedSlice.actions;

export default jobFeedSlice.reducer;

// Selectors take the root state's `jobFeed` part, so this file doesn't
// depend on the store (which imports this file).
type WithJobFeed = { jobFeed: JobFeedState };

export const selectSearch = (state: WithJobFeed) => state.jobFeed.search;
export const selectFilters = (state: WithJobFeed) => state.jobFeed.filters;
export const selectFresherOnly = (state: WithJobFeed) =>
  state.jobFeed.fresherOnly;

/**
 * Args for the jobs query. Memoized, so it returns the same object until
 * search or filters change. Arrays are sorted because RTK Query's cache key
 * comes from this object: the same filters picked in a different order must
 * give an equal object (ARCHITECTURE.md Section 6.3).
 */
export const selectJobsQueryArgs = createSelector(
  [selectSearch, selectFilters, selectFresherOnly],
  (search, filters, fresherOnly): JobsQueryArgs => ({
    q: search,
    city: [...filters.city].sort(),
    experience: [...filters.experience].sort(),
    role: [...filters.role].sort(),
    fresherOnly,
  }),
);

export const selectActiveFilterCount = createSelector(
  [selectFilters, selectFresherOnly],
  (filters, fresherOnly) =>
    filters.city.length +
    filters.experience.length +
    filters.role.length +
    (fresherOnly ? 1 : 0),
);

/** True when a search or any filter is active (picks the empty-state variant). */
export const selectHasSearchOrFilters = createSelector(
  [selectSearch, selectActiveFilterCount],
  (search, count) => search !== "" || count > 0,
);

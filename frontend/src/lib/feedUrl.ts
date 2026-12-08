import { CITY_OPTIONS, EXPERIENCE_OPTIONS } from "@/lib/filterOptions";

import type { JobFeedFilters } from "@/store/slices/jobFeedSlice";

/** Search and filters as they appear in the page URL. */
export interface FeedUrlState {
  search: string;
  filters: JobFeedFilters;
}

// ?q=analyst&city=Pune&city=Mumbai&experience=Internship
const SEARCH_PARAM = "q";
const CITY_PARAM = "city";
const EXPERIENCE_PARAM = "experience";

/** Keeps known options only, in the URL's order, without duplicates. */
function known(values: string[], options: readonly string[]): string[] {
  return [...new Set(values.map((v) => v.trim()))].filter((v) =>
    options.includes(v),
  );
}

/**
 * Reads search and filters from a query string (`window.location.search`).
 * Values that aren't filter options are dropped, so a stale or hand-edited
 * link can't put unknown filters in the store.
 */
export function parseFeedUrl(query: string): FeedUrlState {
  const params = new URLSearchParams(query);
  return {
    search: (params.get(SEARCH_PARAM) ?? "").trim(),
    filters: {
      city: known(params.getAll(CITY_PARAM), CITY_OPTIONS),
      experience: known(params.getAll(EXPERIENCE_PARAM), EXPERIENCE_OPTIONS),
    },
  };
}

/** Whether a query string has any search or filter params. */
export function hasFeedParams(query: string): boolean {
  const params = new URLSearchParams(query);
  return [SEARCH_PARAM, CITY_PARAM, EXPERIENCE_PARAM].some((key) =>
    params.has(key),
  );
}

/**
 * The query string for `state`, starting from `currentQuery` so other
 * parameters on the page URL are kept. Empty search and filters are left
 * out, so the default feed has a clean URL. Filters are sorted, so the same
 * filters always give the same URL. Returns "" when there's nothing to add.
 */
export function buildFeedQuery(state: FeedUrlState, currentQuery = ""): string {
  const params = new URLSearchParams(currentQuery);
  params.delete(SEARCH_PARAM);
  params.delete(CITY_PARAM);
  params.delete(EXPERIENCE_PARAM);

  if (state.search) params.set(SEARCH_PARAM, state.search);
  for (const city of [...state.filters.city].sort()) {
    params.append(CITY_PARAM, city);
  }
  for (const level of [...state.filters.experience].sort()) {
    params.append(EXPERIENCE_PARAM, level);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

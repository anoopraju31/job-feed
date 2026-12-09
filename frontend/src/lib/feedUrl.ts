import { EXPERIENCE_OPTIONS, MAX_CUSTOM_LENGTH } from "@/lib/filterOptions";

import type { JobFeedState } from "@/store/slices/jobFeedSlice";

/** Search and filters as they appear in the page URL. */
export type FeedUrlState = JobFeedState;

// ?q=analyst&city=Pune&city=Mumbai&experience=Internship&role=Data+Analyst&fresher_only=true
const SEARCH_PARAM = "q";
const CITY_PARAM = "city";
const EXPERIENCE_PARAM = "experience";
const ROLE_PARAM = "role";
// Only written when on; missing means off (the default).
const FRESHER_PARAM = "fresher_only";
const TRUE_VALUES = new Set(["true", "1", "yes", "on"]);

/** Keeps known options only, in the URL's order, without duplicates. */
function known(values: string[], options: readonly string[]): string[] {
  return [...new Set(values.map((v) => v.trim()))].filter((v) =>
    options.includes(v),
  );
}

/**
 * Free-text values such as cities and roles (users can add their own), within
 * reason, without case-insensitive duplicates.
 */
function freeText(values: string[]): string[] {
  const seen = new Set<string>();
  return values
    .map((v) => v.trim().replace(/\s+/g, " "))
    .filter((v) => {
      const key = v.toLowerCase();
      if (!v || v.length > MAX_CUSTOM_LENGTH || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/**
 * Reads search and filters from a query string (`window.location.search`).
 * Experience values that aren't options are dropped, so a stale or
 * hand-edited link can't put unknown filters in the store. Cities and roles
 * are free text, since users can add their own.
 */
export function parseFeedUrl(query: string): FeedUrlState {
  const params = new URLSearchParams(query);
  return {
    search: (params.get(SEARCH_PARAM) ?? "").trim(),
    filters: {
      city: freeText(params.getAll(CITY_PARAM)),
      experience: known(params.getAll(EXPERIENCE_PARAM), EXPERIENCE_OPTIONS),
      role: freeText(params.getAll(ROLE_PARAM)),
    },
    fresherOnly: TRUE_VALUES.has(
      (params.get(FRESHER_PARAM) ?? "").trim().toLowerCase(),
    ),
  };
}

/** Whether a query string has any search or filter params. */
export function hasFeedParams(query: string): boolean {
  const params = new URLSearchParams(query);
  return [
    SEARCH_PARAM,
    CITY_PARAM,
    EXPERIENCE_PARAM,
    ROLE_PARAM,
    FRESHER_PARAM,
  ].some((key) => params.has(key));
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
  params.delete(ROLE_PARAM);
  params.delete(FRESHER_PARAM);

  if (state.search) params.set(SEARCH_PARAM, state.search);
  for (const city of [...state.filters.city].sort()) {
    params.append(CITY_PARAM, city);
  }
  for (const level of [...state.filters.experience].sort()) {
    params.append(EXPERIENCE_PARAM, level);
  }
  for (const role of [...state.filters.role].sort()) {
    params.append(ROLE_PARAM, role);
  }
  if (state.fresherOnly) params.set(FRESHER_PARAM, "true");

  const query = params.toString();
  return query ? `?${query}` : "";
}

/** The filter params, which can also come from saved filters. */
const FILTER_PARAMS = [CITY_PARAM, EXPERIENCE_PARAM, ROLE_PARAM, FRESHER_PARAM];

/**
 * The filters in `state` as a query string, without search ("" for the
 * default filters). The form saved in local storage.
 */
export function buildFilterQuery(state: FeedUrlState): string {
  return buildFeedQuery({ ...state, search: "" }).replace(/^\?/, "");
}

/**
 * `urlQuery` with each filter it doesn't mention taken from `savedQuery`
 * (the URL wins, filter by filter). Search comes from the URL only.
 * "?city=Pune" with saved "role=Chef&city=Mumbai" gives "?city=Pune&role=Chef".
 */
export function withSavedFilters(urlQuery: string, savedQuery: string): string {
  const url = new URLSearchParams(urlQuery);
  const saved = new URLSearchParams(savedQuery);
  for (const key of FILTER_PARAMS) {
    if (url.has(key)) continue;
    for (const value of saved.getAll(key)) url.append(key, value);
  }
  const query = url.toString();
  return query ? `?${query}` : "";
}

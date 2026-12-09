// Saved filters (city, experience, role, "Fresher only") in local storage,
// so they come back on the next visit even when the URL has none. Stored as
// a query string ("city=Pune&role=Data+Analyst") and read back through
// parseFeedUrl, so a stale or edited value is cleaned like a URL would be.

const STORAGE_KEY = "jobFeed.filters";

/** The saved filters as a query string, or "" (none, or storage blocked). */
export function readSavedFilters(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    // Storage can be disabled (privacy settings) or unavailable.
    return "";
  }
}

/** Saves the filters; the default filters ("") clear the saved value. */
export function saveFilters(query: string): void {
  try {
    if (query) window.localStorage.setItem(STORAGE_KEY, query);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Full or blocked storage: the URL still keeps the filters.
  }
}

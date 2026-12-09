import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";

import { readSavedFilters, saveFilters } from "@/lib/feedStorage";
import {
  buildFeedQuery,
  buildFilterQuery,
  hasFeedParams,
  parseFeedUrl,
  withSavedFilters,
} from "@/lib/feedUrl";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  feedRestored,
  selectFilters,
  selectFresherOnly,
  selectSearch,
} from "@/store/slices/jobFeedSlice";

/**
 * Whether the feed may load jobs. False on the page's first render, until
 * the search and filters from the URL are in the store, so the first request
 * is already the right one. Components outside HomePage (and tests that
 * render them alone) get the default, true.
 */
export const FeedReadyContext = createContext(true);

export function useFeedReady(): boolean {
  return useContext(FeedReadyContext);
}

// useLayoutEffect warns when rendered on the server; it never runs there.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Keeps search and filters in the page URL, and the filters in local storage
 * too (ARCHITECTURE.md Section 5.3). Redux stays the source of truth; the URL
 * and storage mirror it.
 *
 * - On mount, reads the URL into the store, before the first paint and before
 *   any request. Each filter the URL doesn't mention comes from the saved
 *   filters (the URL wins, filter by filter); search comes from the URL only.
 *   Not during render: the page is prerendered without the URL, and the
 *   first render in the browser must match it.
 * - On each change, writes the URL with `history.replaceState` (Next.js
 *   supports the native History API), so typing doesn't add history entries
 *   and other query params are kept, and saves the filters.
 * - Back and forward restore the state from the URL alone, so going back to
 *   a page without filters shows it without them.
 *
 * Returns whether the URL has been read (provide it as `FeedReadyContext`).
 */
export function useFeedUrlSync(): boolean {
  const dispatch = useAppDispatch();
  const search = useAppSelector(selectSearch);
  const filters = useAppSelector(selectFilters);
  const fresherOnly = useAppSelector(selectFresherOnly);
  const [ready, setReady] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const restore = () =>
      dispatch(feedRestored(parseFeedUrl(window.location.search)));
    // On load, with nothing in the URL or saved, the store is left as it is
    // (the default feed, unless something set it earlier); the write below
    // then mirrors the store into the URL. Back and forward always restore.
    const initial = withSavedFilters(
      window.location.search,
      readSavedFilters(),
    );
    if (hasFeedParams(initial)) dispatch(feedRestored(parseFeedUrl(initial)));
    setReady(true);
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [dispatch]);

  useEffect(() => {
    if (!ready) return;
    const { pathname, search: currentQuery, hash } = window.location;
    const query = buildFeedQuery(
      { search, filters, fresherOnly },
      currentQuery,
    );
    if (query !== currentQuery) {
      window.history.replaceState(null, "", `${pathname}${query}${hash}`);
    }
    saveFilters(buildFilterQuery({ search, filters, fresherOnly }));
  }, [ready, search, filters, fresherOnly]);

  return ready;
}

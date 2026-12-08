import { useEffect, useRef, type RefObject } from "react";

export interface UseInfiniteScrollOptions {
  /** The sentinel element after the last card. */
  ref: RefObject<Element | null>;
  /** False while a page is loading, after a next-page error, or on the last page. */
  enabled: boolean;
  onLoadMore: () => void;
  /** How far before the sentinel enters the screen to start loading. */
  rootMargin?: string;
}

/**
 * Calls `onLoadMore` when the sentinel comes within `rootMargin` of the
 * screen (ARCHITECTURE.md Section 7). Uses IntersectionObserver, not scroll
 * events.
 *
 * The observer exists only while `enabled`. A new observer always reports
 * the sentinel's current visibility, so when `enabled` turns true again while
 * the sentinel is still on screen (a page that doesn't fill a tall screen),
 * the next page loads straight away.
 */
export function useInfiniteScroll({
  ref,
  enabled,
  onLoadMore,
  rootMargin = "400px",
}: UseInfiniteScrollOptions): void {
  // The latest callback, so a new function each render doesn't re-observe.
  const onLoadMoreRef = useRef(onLoadMore);
  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const sentinel = ref.current;
    if (!enabled || !sentinel || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [ref, enabled, rootMargin]);
}

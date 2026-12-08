import { useEffect, useMemo, useRef } from "react";

import { LiveRegion } from "@/components/ui/LiveRegion";
import { useFeedReady } from "@/hooks/useFeedUrlSync";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { combineJobPages } from "@/lib/combineJobPages";
import { formatJobCount } from "@/lib/formatJobCount";
import { useGetJobsInfiniteQuery } from "@/store/api/jobsApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  feedReset,
  selectHasSearchOrFilters,
  selectJobsQueryArgs,
} from "@/store/slices/jobFeedSlice";

import { JobListings } from "./JobListings";
import { JobListingsError } from "./JobListingsError";
import { JobListingsLoading } from "./JobListingsLoading";
import { NoJobListings } from "./NoJobListings";

import type { ListFooterProps } from "./JobListings/ListFooter";
import type { ReactNode } from "react";

/**
 * Reads the jobs query and shows the matching state (ARCHITECTURE.md
 * Section 8). Owns the feed's one live region, so it stays mounted while the
 * states below it change.
 */
export function JobListingsWrapper() {
  const dispatch = useAppDispatch();
  const args = useAppSelector(selectJobsQueryArgs);
  // Waits until HomePage has read search and filters from the URL.
  const feedReady = useFeedReady();
  const hasSearchOrFilters = useAppSelector(selectHasSearchOrFilters);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    data,
    currentData,
    isFetching,
    isError,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useGetJobsInfiniteQuery(args, { skip: !feedReady });

  const jobs = useMemo(() => combineJobPages(data?.pages ?? []), [data]);

  // When results for a new search or filter arrive, go back to the top of
  // the list (AC-3.4). `args` is memoized, so a new object means new criteria;
  // loading more pages keeps the same args and doesn't scroll.
  const shownArgsRef = useRef<typeof args | null>(null);
  useEffect(() => {
    if (currentData === undefined || shownArgsRef.current === args) return;
    const isFirstResults = shownArgsRef.current === null;
    shownArgsRef.current = args;
    if (!isFirstResults && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [args, currentData]);
  const totalJobs = data?.pages[0]?.total_jobs ?? 0;
  // `data` still holds the previous search's results while a new one loads.
  const isShowingOldResults = data !== undefined && currentData === undefined;

  useInfiniteScroll({
    ref: sentinelRef,
    enabled:
      currentData !== undefined &&
      hasNextPage &&
      !isFetchingNextPage &&
      !isFetchNextPageError,
    onLoadMore: () => void fetchNextPage(),
  });

  let content: ReactNode;
  let message: string;

  if (isError && currentData === undefined && !isFetching) {
    // The first page failed. Retry shows skeletons again while it loads.
    content = <JobListingsError onRetry={() => void refetch()} />;
    message = "Something went wrong. We couldn't load jobs.";
  } else if (data === undefined || (jobs.length === 0 && !currentData)) {
    content = <JobListingsLoading count={4} />;
    message = "Loading jobs";
  } else if (jobs.length === 0) {
    content = hasSearchOrFilters ? (
      <NoJobListings
        variant="no-results"
        onReset={() => dispatch(feedReset())}
      />
    ) : (
      <NoJobListings variant="no-jobs" />
    );
    message = hasSearchOrFilters
      ? "No jobs match your search"
      : "No jobs posted yet";
  } else {
    // Old results show no footer: their paging state belongs to the old search.
    let footer: ListFooterProps = { state: "idle" };
    if (isShowingOldResults) {
      // keep idle
    } else if (isFetchingNextPage) footer = { state: "loading" };
    else if (isFetchNextPageError)
      footer = { state: "error", onRetry: () => void fetchNextPage() };
    else if (!hasNextPage) footer = { state: "end", totalJobs };

    content = (
      <JobListings
        jobs={jobs}
        sentinelRef={sentinelRef}
        footer={footer}
        isDimmed={isShowingOldResults}
      />
    );
    // Loading more pages isn't announced: it would repeat on every page.
    message = isShowingOldResults
      ? "Loading jobs"
      : isFetchNextPageError
        ? "Couldn't load more jobs."
        : `${formatJobCount(totalJobs)} found`;
  }

  return (
    <>
      <LiveRegion message={message} />
      {content}
    </>
  );
}

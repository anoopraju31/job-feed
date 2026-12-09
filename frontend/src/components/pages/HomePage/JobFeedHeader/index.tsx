import { useEffect, useRef, useState } from "react";

import { useFeedReady } from "@/hooks/useFeedUrlSync";
import { cn } from "@/lib/cn";
import { formatJobCount } from "@/lib/formatJobCount";
import { useGetJobsInfiniteQuery } from "@/store/api/jobsApi";
import { useAppSelector } from "@/store/hooks";
import { selectJobsQueryArgs } from "@/store/slices/jobFeedSlice";

import { ActiveFilters } from "./ActiveFilters";
import { JobFilter } from "./JobFilter";
import { JobSearch } from "./JobSearch";

/**
 * True once `ref` has scrolled fully above the top of the screen. Used only
 * to show the header's bottom border, so it never changes any height.
 */
function useScrolledPast(ref: React.RefObject<HTMLElement | null>): boolean {
  const [scrolledPast, setScrolledPast] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      setScrolledPast(
        !entry.isIntersecting && entry.boundingClientRect.top < 0,
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return scrolledPast;
}

/**
 * The sticky page header (DESIGN.md Section 5.2): title, result count and the
 * controls row.
 *
 * On mobile the header sticks at `-top-13`, the height of the title row, so
 * the title scrolls away and only the controls row stays. The controls row
 * has its own top padding, so once stuck it keeps space above it. The header's height
 * in the page never changes, so nothing below it jumps. From `md` the whole
 * header sticks at the top.
 */
export function JobFeedHeader() {
  const args = useAppSelector(selectJobsQueryArgs);
  // Waits until HomePage has read search and filters from the URL.
  const feedReady = useFeedReady();
  const { data, currentData } = useGetJobsInfiniteQuery(args, {
    skip: !feedReady,
  });
  const totalJobs = data?.pages[0]?.total_jobs;
  // While a new search loads, the old count stays, dimmed like the old list.
  const isStale = data !== undefined && currentData === undefined;

  const titleRowRef = useRef<HTMLDivElement>(null);
  const titleScrolledAway = useScrolledPast(titleRowRef);

  return (
    <header
      className={cn(
        "sticky -top-13 z-10 border-b bg-background md:top-0",
        titleScrolledAway ? "border-border" : "border-transparent",
      )}
    >
      <div className="mx-auto max-w-feed px-4 md:px-6 lg:px-8">
        <div
          ref={titleRowRef}
          className="flex h-13 items-center justify-between gap-3 md:h-auto md:pt-8 md:pb-4"
        >
          <h1 className="min-w-0 truncate font-display text-page-title font-medium tracking-display text-ink">
            Job Feed
          </h1>
          {totalJobs !== undefined && (
            <p
              className={cn(
                "shrink-0 text-small text-muted tabular-nums motion-safe:transition-opacity motion-safe:duration-150",
                isStale && "opacity-50",
              )}
            >
              {formatJobCount(totalJobs)}
            </p>
          )}
        </div>
        {/* Controls row: search, then filters. */}
        <div className="flex items-start gap-2 pt-3 pb-3 md:items-center md:gap-3 md:pt-0 md:pb-4">
          <div className="min-w-0 flex-1">
            <JobSearch />
          </div>
          <JobFilter />
        </div>
        {/* The applied filters, each removable. */}
        <ActiveFilters />
      </div>
    </header>
  );
}

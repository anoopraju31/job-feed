import { useCallback, useLayoutEffect, useRef, useState } from "react";

import {
  defaultRangeExtractor,
  useWindowVirtualizer,
  type Range,
} from "@tanstack/react-virtual";

import { cn } from "@/lib/cn";

import { JobListingCard } from "./JobListingCard";
import { ListFooter, type ListFooterProps } from "./ListFooter";

import type { Job } from "@/types/job";
import type { FocusEvent, Ref } from "react";

/** A card's height before it's measured: one-line title, mobile padding. */
const ESTIMATED_CARD_HEIGHT = 240;
/** Cards rendered beyond each edge of the screen, so fast scrolls don't show gaps. */
const OVERSCAN = 5;

export interface JobListingsProps {
  jobs: Job[];
  /** Attached to the element after the last card that triggers the next page. */
  sentinelRef?: Ref<HTMLDivElement>;
  /** What to show below the list. */
  footer: ListFooterProps;
  /** Dims the list while results for a new search or filter load. */
  isDimmed?: boolean;
}

/**
 * The list's distance from the top of the page. Re-measured on resize and
 * whenever the page's layout changes size (for example a font swap in the
 * header), so the virtualizer's `scrollMargin` stays right.
 */
function useOffsetTop(ref: React.RefObject<HTMLElement | null>): number {
  const [offsetTop, setOffsetTop] = useState(0);
  useLayoutEffect(() => {
    const update = () => {
      const el = ref.current;
      if (el) setOffsetTop(el.getBoundingClientRect().top + window.scrollY);
    };
    update();
    window.addEventListener("resize", update);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(document.body);
    return () => {
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [ref]);
  return offsetTop;
}

/**
 * The list of job cards, the scroll sentinel and the footer (DESIGN.md 5.7,
 * 5.9). Virtualized against the window (ARCHITECTURE.md Section 11): only
 * the cards on or near the screen are in the DOM, so the page stays fast
 * however many jobs are loaded. The list keeps its full height, so the
 * sentinel after it still triggers the next page.
 */
export function JobListings({
  jobs,
  sentinelRef,
  footer,
  isDimmed = false,
}: JobListingsProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const scrollMargin = useOffsetTop(listRef);
  // The card holding keyboard focus stays rendered when it scrolls away,
  // so focus isn't dropped to <body>.
  const focusedIndexRef = useRef<number | null>(null);

  const rangeExtractor = useCallback((range: Range) => {
    const indexes = defaultRangeExtractor(range);
    const focused = focusedIndexRef.current;
    if (
      focused !== null &&
      focused < range.count &&
      !indexes.includes(focused)
    ) {
      return [...indexes, focused].sort((a, b) => a - b);
    }
    return indexes;
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: jobs.length,
    estimateSize: () => ESTIMATED_CARD_HEIGHT,
    overscan: OVERSCAN,
    scrollMargin,
    getItemKey: (index) => jobs[index]?.id ?? index,
    rangeExtractor,
  });

  const handleFocus = (index: number) => () => {
    focusedIndexRef.current = index;
  };
  const handleBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      focusedIndexRef.current = null;
    }
  };

  return (
    <div>
      <ul
        ref={listRef}
        role="list"
        aria-busy={isDimmed || undefined}
        className={cn(
          "relative motion-safe:transition-opacity motion-safe:duration-150",
          isDimmed && "opacity-50",
        )}
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((item) => {
          const job = jobs[item.index];
          if (!job) return null;
          return (
            <li
              key={item.key}
              ref={virtualizer.measureElement}
              data-index={item.index}
              aria-setsize={jobs.length}
              aria-posinset={item.index + 1}
              onFocus={handleFocus(item.index)}
              onBlur={handleBlur}
              // The gap is padding, so it's part of the measured height and
              // can change with the breakpoint.
              className="absolute top-0 left-0 w-full pb-3 md:pb-4"
              style={{
                transform: `translateY(${item.start - scrollMargin}px)`,
              }}
            >
              <JobListingCard job={job} />
            </li>
          );
        })}
      </ul>
      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
      <ListFooter {...footer} />
    </div>
  );
}

import { cn } from "@/lib/cn";

import { JobListingCard } from "./JobListingCard";
import { ListFooter, type ListFooterProps } from "./ListFooter";

import type { Job } from "@/types/job";
import type { Ref } from "react";

export interface JobListingsProps {
  jobs: Job[];
  /** Attached to the element after the last card that triggers the next page. */
  sentinelRef?: Ref<HTMLDivElement>;
  /** What to show below the list. */
  footer: ListFooterProps;
  /** Dims the list while results for a new search or filter load. */
  isDimmed?: boolean;
}

/** The list of job cards, the scroll sentinel and the footer (DESIGN.md 5.7, 5.9). */
export function JobListings({
  jobs,
  sentinelRef,
  footer,
  isDimmed = false,
}: JobListingsProps) {
  return (
    <div>
      <ul
        role="list"
        aria-busy={isDimmed || undefined}
        className={cn(
          "flex flex-col gap-3 motion-safe:transition-opacity motion-safe:duration-150 md:gap-4",
          isDimmed && "opacity-50",
        )}
      >
        {jobs.map((job) => (
          <li key={job.id}>
            <JobListingCard job={job} />
          </li>
        ))}
      </ul>
      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
      <ListFooter {...footer} />
    </div>
  );
}

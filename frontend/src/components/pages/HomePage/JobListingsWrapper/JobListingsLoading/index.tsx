import { VisuallyHidden } from "@/components/ui/VisuallyHidden";

import { SkeletonJobListingCard } from "./SkeletonJobListingCard";

export interface JobListingsLoadingProps {
  /** 4 for the first load, 2 below the list while the next page loads. */
  count: 4 | 2;
}

/**
 * A stack of skeleton cards with the list's spacing (DESIGN.md Sections 5.6
 * and 5.7). The cards are hidden from screen readers; a visually hidden
 * status says "Loading jobs" instead.
 */
export function JobListingsLoading({ count }: JobListingsLoadingProps) {
  return (
    <div>
      <div aria-hidden="true" className="flex flex-col gap-3 md:gap-4">
        {Array.from({ length: count }, (_, i) => (
          <SkeletonJobListingCard key={i} />
        ))}
      </div>
      <VisuallyHidden role="status">Loading jobs</VisuallyHidden>
    </div>
  );
}

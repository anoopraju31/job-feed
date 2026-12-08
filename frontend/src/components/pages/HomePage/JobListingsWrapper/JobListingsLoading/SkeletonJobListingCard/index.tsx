import { cn } from "@/lib/cn";

/** A shimmering placeholder block. Static under reduced motion. */
function Block({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "block rounded-tag bg-linear-to-r from-tag via-card to-tag bg-size-[200%_100%] motion-safe:animate-shimmer",
        className,
      )}
    />
  );
}

/**
 * A loading placeholder shaped like JobListingCard (DESIGN.md Section 5.6).
 * Each row uses the card's own type size and `h-lh`, so it is exactly one
 * line of the real text tall and the layout doesn't shift when cards arrive.
 * Decorative: the parent hides it from screen readers.
 */
export function SkeletonJobListingCard() {
  return (
    <div
      data-testid="skeleton-job-listing-card"
      className="flex flex-col gap-4 rounded-card border border-border bg-card p-4 shadow-card md:p-6"
    >
      <div className="flex items-center gap-3">
        <Block className="size-10 shrink-0 rounded-full" />
        <div className="flex h-lh items-center text-small">
          <Block className="h-3 w-30" />
        </div>
      </div>

      <div className="flex h-lh items-center text-card-title">
        <Block className="h-5.5 w-3/4" />
      </div>

      <div className="flex gap-2 text-label">
        <Block className="box-content h-lh w-20 py-1" />
        <Block className="box-content h-lh w-16 py-1" />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex h-lh w-full items-center text-small">
          <Block className="h-3.25 w-[35%]" />
        </div>
        <Block className="h-12 w-30 shrink-0 rounded-button md:h-11" />
      </div>
    </div>
  );
}

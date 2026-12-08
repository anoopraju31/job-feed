import { JobListingsLoading } from "@/components/pages/HomePage/JobListingsWrapper/JobListingsLoading";
import { Button } from "@/components/ui/Button";
import { formatJobCount } from "@/lib/formatJobCount";

export type ListFooterProps =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error"; onRetry: () => void }
  | { state: "end"; totalJobs: number };

/** What sits below the last card while scrolling (DESIGN.md Section 5.9). */
export function ListFooter(props: ListFooterProps) {
  switch (props.state) {
    case "idle":
      return null;

    case "loading":
      // No top margin: each list item already ends with the list's gap.
      return <JobListingsLoading count={2} />;

    case "error":
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 py-6">
          <p className="text-body text-danger">Couldn&apos;t load more jobs.</p>
          <Button variant="secondary" onClick={props.onRetry}>
            Retry
          </Button>
        </div>
      );

    case "end":
      return (
        <p className="py-6 text-center text-small text-muted tabular-nums">
          You&apos;ve reached the end · {formatJobCount(props.totalJobs)}
        </p>
      );
  }
}

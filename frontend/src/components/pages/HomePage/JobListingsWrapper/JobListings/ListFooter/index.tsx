import { JobListingsLoading } from "@/components/pages/HomePage/JobListingsWrapper/JobListingsLoading";
import { Button } from "@/components/ui/Button";

export type ListFooterProps =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error"; onRetry: () => void }
  | { state: "end"; totalJobs: number };

const countFormat = new Intl.NumberFormat("en-US");

/** What sits below the last card while scrolling (DESIGN.md Section 5.9). */
export function ListFooter(props: ListFooterProps) {
  switch (props.state) {
    case "idle":
      return null;

    case "loading":
      return (
        <div className="mt-3 md:mt-4">
          <JobListingsLoading count={2} />
        </div>
      );

    case "error":
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 py-6">
          <p className="text-body text-danger">Couldn&apos;t load more jobs.</p>
          <Button variant="secondary" onClick={props.onRetry}>
            Retry
          </Button>
        </div>
      );

    case "end": {
      const count = countFormat.format(props.totalJobs);
      const noun = props.totalJobs === 1 ? "job" : "jobs";
      return (
        <p className="py-6 text-center text-small text-muted tabular-nums">
          You&apos;ve reached the end · {count} {noun}
        </p>
      );
    }
  }
}

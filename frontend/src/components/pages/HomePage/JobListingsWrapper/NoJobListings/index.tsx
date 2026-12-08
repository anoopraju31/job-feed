import { SearchX } from "lucide-react";

import { FeedMessage } from "@/components/pages/HomePage/JobListingsWrapper/FeedMessage";
import { Button } from "@/components/ui/Button";

export type NoJobListingsProps =
  | {
      /** A search or filter is active and nothing matches it. */
      variant: "no-results";
      /** Clears the search and every filter. */
      onReset: () => void;
    }
  | {
      /** No search or filter, and the feed itself is empty. */
      variant: "no-jobs";
    };

/** The empty state (DESIGN.md Section 5.8). */
export function NoJobListings(props: NoJobListingsProps) {
  if (props.variant === "no-results") {
    return (
      <FeedMessage
        icon={SearchX}
        heading="No jobs match your search"
        body="Try different keywords or remove a filter."
        action={
          <Button variant="secondary" onClick={props.onReset}>
            Clear search & filters
          </Button>
        }
      />
    );
  }

  return (
    <FeedMessage
      icon={SearchX}
      heading="No jobs posted yet"
      body="New openings will show up here."
    />
  );
}

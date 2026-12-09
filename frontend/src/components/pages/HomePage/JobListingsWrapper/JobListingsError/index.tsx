import { CircleAlert } from "lucide-react";

import { FeedMessage } from "@/components/pages/HomePage/JobListingsWrapper/FeedMessage";
import { Button } from "@/components/ui/Button";

export interface JobListingsErrorProps {
  /** Loads the first page again. */
  onRetry: () => void;
}

/** Shown when the first page fails and nothing is loaded (DESIGN.md Section 5.9). */
export function JobListingsError({ onRetry }: JobListingsErrorProps) {
  return (
    <FeedMessage
      icon={CircleAlert}
      heading="Something went wrong"
      body="We couldn't load jobs. Check your connection and try again."
      action={<Button onClick={onRetry}>Retry</Button>}
    />
  );
}

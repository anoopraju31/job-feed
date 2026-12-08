"use client";

import { FeedReadyContext, useFeedUrlSync } from "@/hooks/useFeedUrlSync";

import { JobFeedHeader } from "./JobFeedHeader";
import { JobListingsWrapper } from "./JobListingsWrapper";

/**
 * The job feed page (DESIGN.md Section 5.1). Search and filters are kept in
 * the page URL; jobs load once they've been read from it.
 */
export function HomePage() {
  const feedReady = useFeedUrlSync();
  return (
    <FeedReadyContext value={feedReady}>
      <JobFeedHeader />
      <main className="mx-auto max-w-feed px-4 pt-2 pb-10 md:px-6 md:pt-4 lg:px-8">
        <JobListingsWrapper />
      </main>
    </FeedReadyContext>
  );
}

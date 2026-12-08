"use client";

import { JobFeedHeader } from "./JobFeedHeader";
import { JobListingsWrapper } from "./JobListingsWrapper";

/** The job feed page (DESIGN.md Section 5.1). */
export function HomePage() {
  return (
    <>
      <JobFeedHeader />
      <main className="mx-auto max-w-feed px-4 pt-2 pb-10 md:px-6 md:pt-4 lg:px-8">
        <JobListingsWrapper />
      </main>
    </>
  );
}

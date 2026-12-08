"use client";

import { JobListingsWrapper } from "./JobListingsWrapper";

/** The job feed page (DESIGN.md Section 5.1). */
export function HomePage() {
  return (
    <>
      {/* Placeholder until JobFeedHeader (P1-S17). */}
      <header className="mx-auto max-w-feed px-4 pt-8 pb-6 md:px-6 lg:px-8">
        <h1 className="font-display text-page-title font-medium tracking-display text-ink">
          Job Feed
        </h1>
      </header>
      <main className="mx-auto max-w-feed px-4 pb-10 md:px-6 lg:px-8">
        <JobListingsWrapper />
      </main>
    </>
  );
}

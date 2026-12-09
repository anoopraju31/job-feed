import type { Job, JobsResponse } from "@/types/job";

/**
 * Joins the loaded pages into one list, keeping the first copy of each job
 * `id` (ARCHITECTURE.md Section 6.4). A job added on the server between
 * requests shifts later pages, so the same job can arrive twice.
 */
export function combineJobPages(pages: readonly JobsResponse[]): Job[] {
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.jobs)
    .filter((job) => {
      if (seen.has(job.id)) return false;
      seen.add(job.id);
      return true;
    });
}

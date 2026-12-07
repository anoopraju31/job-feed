import type { Job, JobsResponse } from "@/types/job";
import type { StandardSchemaV1 } from "@standard-schema/spec";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0;

function isJob(value: unknown): value is Job {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.company === "string" &&
    typeof value.city === "string" &&
    typeof value.experience === "string" &&
    typeof value.posted_on === "string" &&
    typeof value.url === "string"
  );
}

/** Lists what's wrong with a response, or nothing if it's a valid JobsResponse. */
export function findJobsResponseIssues(value: unknown): string[] {
  if (!isRecord(value)) return ["Response is not an object"];
  const issues: string[] = [];
  if (!Array.isArray(value.jobs))
    issues.push("`jobs` is missing or not an array");
  else if (!value.jobs.every(isJob))
    issues.push("`jobs` contains an item that isn't a job");
  for (const key of ["total_jobs", "page", "limit", "total_pages"] as const) {
    if (!isCount(value[key]))
      issues.push(`\`${key}\` is missing or not a whole number`);
  }
  return issues;
}

/**
 * Checks each page of GET /jobs (ARCHITECTURE.md Section 9.4). A Standard
 * Schema object, so RTK Query can turn a failure into a normal error state
 * through `catchSchemaFailure` instead of an unhandled error.
 */
export const jobsResponseSchema: StandardSchemaV1<JobsResponse> = {
  "~standard": {
    version: 1,
    vendor: "job-feed",
    validate(value) {
      const issues = findJobsResponseIssues(value);
      return issues.length === 0
        ? { value: value as JobsResponse }
        : { issues: issues.map((message) => ({ message })) };
    },
  },
};

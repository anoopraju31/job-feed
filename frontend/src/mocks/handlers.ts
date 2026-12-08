import { http, HttpResponse, type AnyHandler } from "msw";

import { env } from "@/config/env";

import fixtureJobs from "./fixtures/jobs.json";

import type { Job, JobsResponse } from "@/types/job";

// Mirrors the backend's GET /jobs contract (ARCHITECTURE.md Section 9.1).
// Update together with src/lib/buildJobsQuery.ts and ../jobfeed/api.py.

export const JOBS_URL = `${env.apiBaseUrl}/jobs`;

const lower = (s: string) => s.trim().toLowerCase();

/**
 * Failure switch for checking error states (ARCHITECTURE.md Section 9.5):
 * `__fail=1` fails every page, `__fail=next` fails pages after the first.
 * Read from the API request, or from the page URL when running in the
 * browser (for example http://localhost:3000/?__fail=next).
 */
function getFailMode(url: URL): string | null {
  const pageUrl =
    typeof window === "undefined" ? null : new URL(window.location.href);
  return (
    url.searchParams.get("__fail") ??
    pageUrl?.searchParams.get("__fail") ??
    null
  );
}

function parsePositiveInt(
  value: string | null,
  fallback: number,
): number | null {
  if (value === null) return fallback;
  return /^\d+$/.test(value) ? Number(value) : null;
}

/** Filters and pages `jobs` the way the backend does. Exported for tests. */
export function queryJobs(jobs: Job[], url: URL): JobsResponse | null {
  const page = parsePositiveInt(url.searchParams.get("page"), 1);
  const limit = parsePositiveInt(url.searchParams.get("limit"), 25);
  if (page === null || limit === null || page < 1 || limit < 1 || limit > 100)
    return null;

  const text = lower(url.searchParams.get("text") ?? "");
  const cities = new Set(
    url.searchParams.getAll("city").map(lower).filter(Boolean),
  );
  const levels = new Set(
    url.searchParams.getAll("experience").map(lower).filter(Boolean),
  );

  const matches = jobs.filter(
    (job) =>
      (!text ||
        lower(job.title).includes(text) ||
        lower(job.company).includes(text)) &&
      (cities.size === 0 || cities.has(lower(job.city))) &&
      (levels.size === 0 || levels.has(lower(job.experience))),
  );

  const start = (page - 1) * limit;
  return {
    jobs: matches.slice(start, start + limit),
    total_jobs: matches.length,
    page,
    limit,
    total_pages: Math.ceil(matches.length / limit),
  };
}

/** A GET /jobs handler over the given jobs (the 206-job fixture by default). */
export function createJobsHandler(jobs: Job[] = fixtureJobs) {
  return http.get(JOBS_URL, ({ request }) => {
    const url = new URL(request.url);
    const failMode = getFailMode(url);
    const page = url.searchParams.get("page") ?? "1";
    if (failMode === "1" || (failMode === "next" && page !== "1")) {
      return HttpResponse.json(
        { detail: "Mock failure (__fail)" },
        { status: 500 },
      );
    }

    const body = queryJobs(jobs, url);
    if (!body)
      return HttpResponse.json(
        { detail: "Invalid page or limit" },
        { status: 422 },
      );
    return HttpResponse.json(body);
  });
}

export const handlers: AnyHandler[] = [createJobsHandler()];

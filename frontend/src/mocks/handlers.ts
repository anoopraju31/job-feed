import { http, HttpResponse, type AnyHandler } from "msw";

import { env } from "@/config/env";

import allFixtureJobs from "./fixtures/jobs-all.json";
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

/** The fewest years a post accepts, like the backend's `min_years`. */
export function minYears(experience: string): number | null {
  const e = experience.toLowerCase();
  if (e.includes("fresher") || e.includes("intern")) return 0;
  const nums = e.match(/\d+/g);
  return nums ? Math.min(...nums.map(Number)) : null;
}

type YearsRange = [low: number, high: number];

/**
 * An experience filter value as an inclusive range of years, like the
 * backend's `experience_range`: "0 - 1 years" → [0, 1], "10+ years" →
 * [10, ∞], "3 years" → [3, 3]. Anything else (such as "Internship") → null,
 * matched as exact text.
 */
export function experienceRange(value: string): YearsRange | null {
  const v = lower(value);
  const range = /^(\d+)\s*(?:-|–|to)\s*(\d+)\s*(?:years?|yrs?)?$/.exec(v);
  if (range) {
    const [a, b] = [Number(range[1]), Number(range[2])];
    return [Math.min(a, b), Math.max(a, b)];
  }
  const atLeast = /^(\d+)\s*\+\s*(?:years?|yrs?)?$/.exec(v);
  if (atLeast) return [Number(atLeast[1]), Infinity];
  const exact = /^(\d+)\s*(?:years?|yrs?)$/.exec(v);
  if (exact) return [Number(exact[1]), Number(exact[1])];
  return null;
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
  // Year ranges match on the fewest years a post accepts; other values
  // must equal the job's experience text (like the backend's search()).
  const levelValues = url.searchParams
    .getAll("experience")
    .map(lower)
    .filter(Boolean);
  const ranges = levelValues
    .map(experienceRange)
    .filter((r): r is YearsRange => r !== null);
  const levels = new Set(levelValues.filter((v) => !experienceRange(v)));
  const matchesExperience = (experience: string) => {
    if (levels.has(lower(experience))) return true;
    const years = minYears(experience);
    return (
      years !== null &&
      ranges.some(([low, high]) => low <= years && years <= high)
    );
  };

  // A role matches titles that contain it (spaces collapsed), like the backend.
  const squash = (v: string) => lower(v).split(/\s+/).join(" ");
  const roles = url.searchParams.getAll("role").map(squash).filter(Boolean);

  const matches = jobs.filter(
    (job) =>
      (!text ||
        lower(job.title).includes(text) ||
        lower(job.company).includes(text)) &&
      (cities.size === 0 || cities.has(lower(job.city))) &&
      (levelValues.length === 0 || matchesExperience(job.experience)) &&
      (roles.length === 0 ||
        roles.some((role) => squash(job.title).includes(role))),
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

/** The backend's bool parsing for `fresher_only`: these mean false. */
const FALSE_VALUES = new Set(["false", "0", "no", "off", "f", "n"]);

/**
 * A GET /jobs handler. Like the backend, it serves fresher posts only unless
 * the request has `fresher_only=false`: `jobs` by default (the 206-job
 * fixture), `allJobs` then (the 300-job fixture, which includes them).
 * A test that passes its own `jobs` gets the same list either way.
 */
export function createJobsHandler(
  jobs: Job[] = fixtureJobs,
  allJobs: Job[] = jobs === fixtureJobs ? allFixtureJobs : jobs,
) {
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

    const fresherOnly = !FALSE_VALUES.has(
      lower(url.searchParams.get("fresher_only") ?? "true"),
    );
    const body = queryJobs(fresherOnly ? jobs : allJobs, url);
    if (!body)
      return HttpResponse.json(
        { detail: "Invalid page or limit" },
        { status: 422 },
      );
    return HttpResponse.json(body);
  });
}

export const handlers: AnyHandler[] = [createJobsHandler()];

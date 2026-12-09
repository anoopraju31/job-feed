import type { JobsQueryArgs } from "@/types/job";

// The only place that knows the backend's query parameter names
// (ARCHITECTURE.md Section 9.1). Change them here and in the MSW handlers.

/** Trims, drops blanks and duplicates, and sorts, so equal filters give equal URLs. */
function normalizeValues(values: string[]): string[] {
  return [...new Set(values.map((v) => v.trim()).filter(Boolean))].sort();
}

/**
 * Builds the query string for GET /jobs, without the leading "?".
 * Example: page=1&limit=20&text=product&city=Gurugram&city=Pune&experience=Internship&role=Data+Analyst
 */
export function buildJobsQuery(
  args: JobsQueryArgs,
  page: number,
  limit: number,
): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));

  // The search box matches title or company: that's the backend's `text`
  // param. (`q` exists too, but matches titles only.)
  const search = args.q.trim();
  if (search) params.set("text", search);

  for (const city of normalizeValues(args.city)) params.append("city", city);
  for (const level of normalizeValues(args.experience))
    params.append("experience", level);
  for (const role of normalizeValues(args.role)) params.append("role", role);

  // The backend defaults to fresher posts only; only turning that off is sent.
  if (args.fresherOnly === false) params.set("fresher_only", "false");

  return params.toString();
}

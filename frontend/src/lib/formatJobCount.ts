const countFormat = new Intl.NumberFormat("en-US");

/** 1248 → "1,248 jobs", 1 → "1 job". */
export function formatJobCount(count: number): string {
  return `${countFormat.format(count)} ${count === 1 ? "job" : "jobs"}`;
}

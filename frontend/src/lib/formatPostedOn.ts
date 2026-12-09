const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;
const DAY_MS = 24 * 60 * 60 * 1000;
const RELATIVE_UP_TO_DAYS = 30;

/** Parses "YYYY-MM-DD" as a calendar date (UTC midnight). Returns null if invalid. */
function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, y, m, d] = match.map(Number) as [number, number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  // Rejects dates like 2026-02-30, which Date.UTC would roll over.
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date : null;
}

/** "2026-11-30" → "30 Nov 2026". Returns null when `postedOn` isn't a valid "YYYY-MM-DD" date. */
export function formatFullDate(postedOn: string): string | null {
  const posted = parseIsoDate(postedOn);
  if (!posted) return null;
  const month = MONTHS[posted.getUTCMonth()];
  return `${posted.getUTCDate()} ${month} ${posted.getUTCFullYear()}`;
}

/**
 * "Posted today", "Posted yesterday", "Posted N days ago" up to 30 days,
 * then "Posted 30 Nov 2026". Future dates also show the full date.
 * `today` is a parameter so results don't depend on the clock in tests.
 * Returns null when `postedOn` isn't a valid "YYYY-MM-DD" date.
 */
export function formatPostedOn(postedOn: string, today: Date): string | null {
  const posted = parseIsoDate(postedOn);
  if (!posted) return null;

  // Compare calendar days in the user's time zone.
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const days = Math.round((todayUtc - posted.getTime()) / DAY_MS);

  if (days === 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days > 1 && days <= RELATIVE_UP_TO_DAYS) return `Posted ${days} days ago`;

  return `Posted ${formatFullDate(postedOn)}`;
}

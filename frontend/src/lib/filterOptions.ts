// Filter options until the backend provides a source for them
// (ARCHITECTURE.md Section 14, items 4 and 5). Taken from the fixture data,
// which matches what the backend's GET /jobs returns by default.

/** Cities as the backend returns them (it normalizes aliases like "Gurgaon"). */
export const CITY_OPTIONS = [
  "Bengaluru",
  "Gurugram",
  "Hyderabad",
  "Mumbai",
  "New Delhi",
  "Pune",
  "Remote",
] as const;

/** The longest custom city a user can add, to keep URLs and requests sane. */
export const MAX_CUSTOM_LENGTH = 50;

/**
 * Experience values exactly as the backend stores them, ordered from least to
 * most experience. ❓ Assumption: the backend has no experience filter yet,
 * and these free-text values may be grouped before the filter UI is built.
 */
export const EXPERIENCE_OPTIONS = [
  // "Internship",
  // "Fresher",
  // "Freshers welcome",
  "0 - 1 years",
  // "0 to 1 year",
  "0 - 2 years",
  "1 - 3 years",
  "3 - 5 years",
  "5 - 10 years",
  "10+ years",
] as const;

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

/** The longest custom city or role a user can add, to keep URLs and requests sane. */
export const MAX_CUSTOM_LENGTH = 50;

/**
 * Popular roles. A role matches job titles that contain it, so "Software
 * Engineer" covers "Software Engineer Intern" and "Senior Software Engineer".
 * Taken from the backend's job titles; users can add their own.
 */
export const ROLE_OPTIONS = [
  "Business Development",
  "Backend Engineer",
  "Data Analyst",
  "Frontend Developer",
  "Graphic Designer",
  "Marketing",
  "Product Manager",
  "Sales Executive",
  "Software Engineer",
] as const;

/**
 * Experience filter options, ordered from least to most experience. Each is a
 * year range ("0 - 1 years") or a minimum ("10+ years"): the API matches it on
 * the fewest years a post accepts, so "0 - 1 years" includes freshers and
 * internships, and "10+ years" posts needing 10 or more.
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

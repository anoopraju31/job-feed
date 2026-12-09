// Shapes of the jobs API (ARCHITECTURE.md Section 6.1).
// Field names stay snake_case to match the API exactly.

export interface Job {
  id: string; // "J051"
  title: string;
  company: string;
  city: string;
  experience: string; // free text from the backend, for example "0-1 years"
  posted_on: string; // ISO date "YYYY-MM-DD"
  url: string;
}

export interface JobsResponse {
  jobs: Job[];
  total_jobs: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface JobsQueryArgs {
  q: string;
  city: string[];
  experience: string[];
  /** Roles: a job matches if its title contains any of them. */
  role: string[];
  /** Only posts open to freshers. The backend's default (true) when left out. */
  fresherOnly?: boolean;
}

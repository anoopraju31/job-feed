import {
  createApi,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { env } from "@/config/env";
import { buildJobsQuery } from "@/lib/buildJobsQuery";
import { waitForMocking } from "@/mocks/mockingReady";

import { jobsResponseSchema } from "./jobsResponseSchema";

import type { JobsQueryArgs, JobsResponse } from "@/types/job";

export const PAGE_SIZE = 20;
export const REQUEST_TIMEOUT_MS = 10_000;

/** Next page number, or undefined after the last page (ends infinite scroll). */
export const getNextPageParam = (lastPage: JobsResponse): number | undefined =>
  lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined;

const fetchJobs = fetchBaseQuery({
  baseUrl: env.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
});

/** Waits for API mocking to be ready (development only; at once otherwise). */
const baseQuery: typeof fetchJobs = async (args, api, extraOptions) => {
  await waitForMocking();
  return fetchJobs(args, api, extraOptions);
};

export const jobsApi = createApi({
  reducerPath: "jobsApi",
  baseQuery,
  endpoints: (build) => ({
    getJobs: build.infiniteQuery<JobsResponse, JobsQueryArgs, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam,
      },
      query: ({ queryArg, pageParam }) =>
        `jobs?${buildJobsQuery(queryArg, pageParam, PAGE_SIZE)}`,
      // A response in the wrong shape becomes a normal error state (with
      // Retry), not a crash or an unhandled error (AC-5.4).
      responseSchema: jobsResponseSchema,
      catchSchemaFailure: (error): FetchBaseQueryError => {
        if (process.env.NODE_ENV === "development") {
          console.warn(
            "[jobsApi] Unexpected /jobs response:",
            error.issues.map((i) => i.message).join("; "),
          );
        }
        return {
          status: "PARSING_ERROR",
          originalStatus: 200,
          data: "",
          error: error.message,
        };
      },
    }),
  }),
});

export const { useGetJobsInfiniteQuery } = jobsApi;

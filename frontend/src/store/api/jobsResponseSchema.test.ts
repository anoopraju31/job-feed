import { describe, expect, it } from "vitest";

import fixture from "@/mocks/fixtures/jobs.json";

import {
  findJobsResponseIssues,
  jobsResponseSchema,
} from "./jobsResponseSchema";

const valid = {
  jobs: fixture.slice(0, 2),
  total_jobs: 206,
  page: 1,
  limit: 2,
  total_pages: 103,
};

describe("jobsResponseSchema", () => {
  it("accepts a valid response, including an empty page", () => {
    expect(findJobsResponseIssues(valid)).toEqual([]);
    expect(
      findJobsResponseIssues({
        jobs: [],
        total_jobs: 0,
        page: 1,
        limit: 20,
        total_pages: 0,
      }),
    ).toEqual([]);
  });

  it.each([
    [
      "missing jobs",
      { ...valid, jobs: undefined },
      "`jobs` is missing or not an array",
    ],
    [
      "missing total_pages",
      { ...valid, total_pages: undefined },
      "`total_pages` is missing or not a whole number",
    ],
    [
      "text total_jobs",
      { ...valid, total_jobs: "206" },
      "`total_jobs` is missing or not a whole number",
    ],
    [
      "a job without an id",
      { ...valid, jobs: [{ ...fixture[0], id: 51 }] },
      "`jobs` contains an item that isn't a job",
    ],
  ])("rejects a response with %s", (_, value, issue) => {
    expect(findJobsResponseIssues(value)).toContain(issue);
  });

  it.each([null, "ok", [], 42])(
    "rejects a non-object response (%j)",
    (value) => {
      expect(findJobsResponseIssues(value)).toEqual([
        "Response is not an object",
      ]);
    },
  );

  it("reports issues through the Standard Schema interface", () => {
    expect(jobsResponseSchema["~standard"].validate(valid)).toEqual({
      value: valid,
    });
    expect(jobsResponseSchema["~standard"].validate({})).toHaveProperty(
      "issues",
    );
  });
});

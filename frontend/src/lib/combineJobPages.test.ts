import { describe, expect, it } from "vitest";

import { combineJobPages } from "./combineJobPages";

import type { Job, JobsResponse } from "@/types/job";

const job = (id: string) => ({ id, title: id }) as Job;
const page = (n: number, jobs: Job[]) =>
  ({ jobs, page: n, total_pages: 2, total_jobs: 4, limit: 2 }) as JobsResponse;

describe("combineJobPages", () => {
  it("joins pages in order", () => {
    const jobs = combineJobPages([
      page(1, [job("J1"), job("J2")]),
      page(2, [job("J3"), job("J4")]),
    ]);
    expect(jobs.map((j) => j.id)).toEqual(["J1", "J2", "J3", "J4"]);
  });

  it("keeps only the first copy of a job that appears on two pages", () => {
    const jobs = combineJobPages([
      page(1, [job("J1"), job("J2")]),
      page(2, [job("J2"), job("J3")]),
    ]);
    expect(jobs.map((j) => j.id)).toEqual(["J1", "J2", "J3"]);
  });

  it("returns an empty list for no pages", () => {
    expect(combineJobPages([])).toEqual([]);
  });
});

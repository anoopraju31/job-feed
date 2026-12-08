import { describe, expect, it } from "vitest";

import { CITY_OPTIONS, EXPERIENCE_OPTIONS } from "@/lib/filterOptions";

import allJobs from "./jobs-all.json";
import jobs from "./jobs.json";

import type { Job } from "@/types/job";

const fixture: Job[] = jobs;

describe("jobs fixture", () => {
  it("has 206 jobs with unique ids", () => {
    expect(fixture).toHaveLength(206);
    expect(new Set(fixture.map((job) => job.id)).size).toBe(206);
  });

  it("has exactly the API's fields, with ISO dates", () => {
    for (const job of fixture) {
      expect(Object.keys(job).sort()).toEqual([
        "city",
        "company",
        "experience",
        "id",
        "posted_on",
        "title",
        "url",
      ]);
      expect(job.posted_on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("is sorted newest first", () => {
    const dates = fixture.map((job) => job.posted_on);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("uses only the cities and experience values in filterOptions, and all of them", () => {
    expect(new Set(fixture.map((job) => job.city))).toEqual(
      new Set(CITY_OPTIONS),
    );
    expect(new Set(fixture.map((job) => job.experience))).toEqual(
      new Set(EXPERIENCE_OPTIONS),
    );
  });
});

describe("all-jobs fixture (fresher_only=false)", () => {
  const all: Job[] = allJobs;

  it("has 300 jobs with unique ids, sorted newest first", () => {
    expect(all).toHaveLength(300);
    expect(new Set(all.map((job) => job.id)).size).toBe(300);
    const dates = all.map((job) => job.posted_on);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("contains every fresher job unchanged", () => {
    const byId = new Map(all.map((job) => [job.id, job]));
    for (const job of fixture) expect(byId.get(job.id)).toEqual(job);
  });
});

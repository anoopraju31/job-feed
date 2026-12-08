import { afterEach, describe, expect, it } from "vitest";

import fixture from "./fixtures/jobs.json";
import { JOBS_URL, queryJobs } from "./handlers";

const query = (params: string) =>
  queryJobs(fixture, new URL(`${JOBS_URL}?${params}`));

describe("MSW queryJobs (mirrors the backend)", () => {
  it("pages the fixture in order", () => {
    const first = query("page=1&limit=20")!;
    expect(first).toMatchObject({
      total_jobs: 206,
      page: 1,
      limit: 20,
      total_pages: 11,
    });
    expect(first.jobs.map((j) => j.id)).toEqual(
      fixture.slice(0, 20).map((j) => j.id),
    );
    expect(query("page=11&limit=20")!.jobs).toHaveLength(6);
  });

  it("returns an empty page past the last one", () => {
    expect(query("page=12&limit=20")!.jobs).toEqual([]);
  });

  it("matches `text` against title or company, case-insensitively", () => {
    const byCompany = query("text=ORBIT&limit=100")!;
    expect(byCompany.total_jobs).toBeGreaterThan(0);
    expect(
      byCompany.jobs.every((j) => /orbit/i.test(j.title + j.company)),
    ).toBe(true);
    const byTitle = query("text=analyst&limit=100")!;
    expect(
      byTitle.jobs.every((j) => /analyst/i.test(j.title + j.company)),
    ).toBe(true);
  });

  it("matches any of several cities and experience values", () => {
    const res = query(
      "city=Pune&city=Remote&experience=Internship&experience=Fresher&limit=100",
    )!;
    expect(res.total_jobs).toBe(
      fixture.filter(
        (j) =>
          ["Pune", "Remote"].includes(j.city) &&
          ["Internship", "Fresher"].includes(j.experience),
      ).length,
    );
    expect(new Set(res.jobs.map((j) => j.city))).toEqual(
      new Set(["Pune", "Remote"]),
    );
  });

  it("returns zero totals when nothing matches", () => {
    expect(query("text=zzz-no-match")).toMatchObject({
      jobs: [],
      total_jobs: 0,
      total_pages: 0,
    });
  });

  it.each(["page=0", "limit=0", "limit=101", "page=abc"])(
    "rejects %s like the backend (422)",
    (params) => {
      expect(query(params)).toBeNull();
    },
  );
});

describe("MSW jobs handler failure switch (__fail)", () => {
  const status = async (params: string) =>
    (await fetch(`${JOBS_URL}?${params}`)).status;

  afterEach(() => window.history.replaceState(null, "", "/"));

  it("__fail=1 on the request fails every page", async () => {
    expect(await status("page=1&__fail=1")).toBe(500);
    expect(await status("page=2&__fail=1")).toBe(500);
  });

  it("__fail=next on the request fails only pages after the first", async () => {
    expect(await status("page=1&__fail=next")).toBe(200);
    expect(await status("page=2&__fail=next")).toBe(500);
  });

  it("also reads __fail from the page URL, for manual checks in the browser", async () => {
    window.history.replaceState(null, "", "/?__fail=next");
    expect(await status("page=1")).toBe(200);
    expect(await status("page=2")).toBe(500);
  });

  it("answers 422 for an invalid page, like the backend", async () => {
    expect(await status("page=0")).toBe(422);
  });
});

describe("MSW jobs handler fresher_only", () => {
  const total = async (params: string) =>
    (
      (await (await fetch(`${JOBS_URL}?${params}`)).json()) as {
        total_jobs: number;
      }
    ).total_jobs;

  it("serves fresher posts only by default, like the backend", async () => {
    expect(await total("page=1")).toBe(206);
    expect(await total("page=1&fresher_only=true")).toBe(206);
  });

  it("serves every post with fresher_only=false", async () => {
    expect(await total("page=1&fresher_only=false")).toBe(300);
    expect(await total("page=1&fresher_only=0")).toBe(300);
  });
});

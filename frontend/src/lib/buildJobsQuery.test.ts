import { describe, expect, it } from "vitest";

import { buildJobsQuery } from "./buildJobsQuery";

import type { JobsQueryArgs } from "@/types/job";

const empty: JobsQueryArgs = { q: "", city: [], experience: [], role: [] };

function parse(query: string) {
  const params = new URLSearchParams(query);
  return {
    keys: [...new Set(params.keys())],
    text: params.get("text"),
    city: params.getAll("city"),
    experience: params.getAll("experience"),
  };
}

describe("buildJobsQuery", () => {
  it("always sends page and limit", () => {
    expect(buildJobsQuery(empty, 1, 20)).toBe("page=1&limit=20");
    expect(buildJobsQuery(empty, 3, 20)).toBe("page=3&limit=20");
  });

  it("sends the search as `text`, trimmed", () => {
    expect(buildJobsQuery({ ...empty, q: "  product  " }, 1, 20)).toBe(
      "page=1&limit=20&text=product",
    );
  });

  it("leaves out an empty or spaces-only search", () => {
    expect(parse(buildJobsQuery({ ...empty, q: "   " }, 1, 20)).keys).toEqual([
      "page",
      "limit",
    ]);
  });

  it("never sends `q`", () => {
    expect(
      parse(buildJobsQuery({ ...empty, q: "analyst" }, 1, 20)).keys,
    ).not.toContain("q");
  });

  it("repeats city and experience for each value", () => {
    const query = buildJobsQuery(
      {
        q: "",
        city: ["Pune", "Gurugram"],
        experience: ["Internship"],
        role: [],
      },
      1,
      20,
    );
    expect(query).toBe(
      "page=1&limit=20&city=Gurugram&city=Pune&experience=Internship",
    );
  });

  it("repeats role for each value, encoding spaces", () => {
    const query = buildJobsQuery(
      { ...empty, role: ["Data Analyst", "Sales Executive"] },
      1,
      20,
    );
    expect(new URLSearchParams(query).getAll("role")).toEqual([
      "Data Analyst",
      "Sales Executive",
    ]);
    expect(query).toContain("role=Data+Analyst");
  });

  it("gives the same string for the same filters in a different order", () => {
    const a = buildJobsQuery(
      {
        q: "x",
        city: ["Pune", "Remote"],
        experience: ["Fresher", "Internship"],
        role: [],
      },
      2,
      20,
    );
    const b = buildJobsQuery(
      {
        q: "x",
        city: ["Remote", "Pune"],
        experience: ["Internship", "Fresher"],
        role: [],
      },
      2,
      20,
    );
    expect(a).toBe(b);
  });

  it("drops blank and duplicate filter values", () => {
    const parsed = parse(
      buildJobsQuery(
        {
          q: "",
          city: ["Pune", " ", "Pune", ""],
          experience: [" 0-1 years "],
          role: [],
        },
        1,
        20,
      ),
    );
    expect(parsed.city).toEqual(["Pune"]);
    expect(parsed.experience).toEqual(["0-1 years"]);
  });

  it("encodes special characters so they arrive unchanged", () => {
    const search = "C++ & Go / 100% #1?";
    const query = buildJobsQuery(
      { q: search, city: ["New Delhi"], experience: ["0 to 1 year"], role: [] },
      1,
      20,
    );
    expect(query).not.toContain(" ");
    expect(query).not.toContain("#");
    const parsed = parse(query);
    expect(parsed.text).toBe(search);
    expect(parsed.city).toEqual(["New Delhi"]);
    expect(parsed.experience).toEqual(["0 to 1 year"]);
  });

  it("sends fresher_only=false only when fresher only is off", () => {
    expect(buildJobsQuery(empty, 1, 20)).not.toContain("fresher_only");
    expect(
      buildJobsQuery({ ...empty, fresherOnly: true }, 1, 20),
    ).not.toContain("fresher_only");
    expect(
      new URLSearchParams(
        buildJobsQuery({ ...empty, fresherOnly: false }, 1, 20),
      ).get("fresher_only"),
    ).toBe("false");
  });
});

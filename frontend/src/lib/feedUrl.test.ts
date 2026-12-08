import { describe, expect, it } from "vitest";

import { buildFeedQuery, hasFeedParams, parseFeedUrl } from "./feedUrl";
import { CITY_OPTIONS, EXPERIENCE_OPTIONS } from "./filterOptions";

const [cityA = "", cityB = ""] = CITY_OPTIONS;
const [levelA = ""] = EXPERIENCE_OPTIONS;
const empty = {
  search: "",
  filters: { city: [], experience: [] },
  fresherOnly: true,
};

describe("parseFeedUrl", () => {
  it("reads search and repeated filter params", () => {
    const query = `?q=+data+analyst+&city=${cityA}&city=${cityB}&experience=${levelA}`;
    expect(parseFeedUrl(query)).toEqual({
      search: "data analyst",
      filters: { city: [cityA, cityB], experience: [levelA] },
      fresherOnly: true,
    });
  });

  it("reads fresher_only=false, and anything else as the default (on)", () => {
    expect(parseFeedUrl("?fresher_only=false").fresherOnly).toBe(false);
    expect(parseFeedUrl("?fresher_only=0").fresherOnly).toBe(false);
    expect(parseFeedUrl("?fresher_only=true").fresherOnly).toBe(true);
    expect(parseFeedUrl("?fresher_only=maybe").fresherOnly).toBe(true);
  });

  it("gives the default feed for no query", () => {
    expect(parseFeedUrl("")).toEqual(empty);
  });

  it("drops unknown filter values and duplicates", () => {
    const query = `?city=Atlantis&city=${cityA}&city=${cityA}&experience=Wizard`;
    expect(parseFeedUrl(query).filters).toEqual({
      city: [cityA],
      experience: [],
    });
  });

  it("reads back what buildFeedQuery writes, including spaces", () => {
    const state = {
      search: "frontend & design",
      filters: { city: [cityA], experience: [levelA] },
      fresherOnly: true,
    };
    expect(parseFeedUrl(buildFeedQuery(state))).toEqual(state);
  });
});

describe("buildFeedQuery", () => {
  it("is empty for the default feed", () => {
    expect(buildFeedQuery(empty)).toBe("");
  });

  it("writes fresher_only=false only when it's off", () => {
    expect(buildFeedQuery({ ...empty, fresherOnly: false })).toBe(
      "?fresher_only=false",
    );
  });

  it("sorts filters so the same choice gives the same URL", () => {
    const a = buildFeedQuery({
      search: "",
      filters: { city: [cityB, cityA], experience: [] },
      fresherOnly: true,
    });
    const b = buildFeedQuery({
      search: "",
      filters: { city: [cityA, cityB], experience: [] },
      fresherOnly: true,
    });
    expect(a).toBe(b);
  });

  it("keeps other params and replaces its own", () => {
    expect(
      buildFeedQuery(
        {
          search: "pm",
          filters: { city: [], experience: [] },
          fresherOnly: true,
        },
        `?__fail=next&q=old&city=${cityA}`,
      ),
    ).toBe("?__fail=next&q=pm");
  });
});

describe("hasFeedParams", () => {
  it("is true only with a search or filter param", () => {
    expect(hasFeedParams("")).toBe(false);
    expect(hasFeedParams("?__fail=1")).toBe(false);
    expect(hasFeedParams("?q=")).toBe(true);
    expect(hasFeedParams(`?city=${cityA}`)).toBe(true);
    expect(hasFeedParams("?fresher_only=false")).toBe(true);
  });
});

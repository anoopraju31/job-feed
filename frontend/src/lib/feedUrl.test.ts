import { describe, expect, it } from "vitest";

import {
  buildFeedQuery,
  buildFilterQuery,
  hasFeedParams,
  parseFeedUrl,
  withSavedFilters,
} from "./feedUrl";
import { CITY_OPTIONS, EXPERIENCE_OPTIONS } from "./filterOptions";

const [cityA = "", cityB = ""] = CITY_OPTIONS;
const [levelA = ""] = EXPERIENCE_OPTIONS;
const empty = {
  search: "",
  filters: { city: [], experience: [], role: [] },
  fresherOnly: false,
};

describe("parseFeedUrl", () => {
  it("reads search and repeated filter params", () => {
    const query = `?q=+data+analyst+&city=${cityA}&city=${cityB}&experience=${levelA}`;
    expect(parseFeedUrl(query)).toEqual({
      search: "data analyst",
      filters: { city: [cityA, cityB], experience: [levelA], role: [] },
      fresherOnly: false,
    });
  });

  it("reads fresher_only=true, and anything else as the default (off)", () => {
    expect(parseFeedUrl("?fresher_only=true").fresherOnly).toBe(true);
    expect(parseFeedUrl("?fresher_only=1").fresherOnly).toBe(true);
    expect(parseFeedUrl("?fresher_only=false").fresherOnly).toBe(false);
    expect(parseFeedUrl("?fresher_only=maybe").fresherOnly).toBe(false);
  });

  it("gives the default feed for no query", () => {
    expect(parseFeedUrl("")).toEqual(empty);
  });

  it("drops unknown experience values and duplicates", () => {
    const query = `?city=${cityA}&city=${cityA}&experience=Wizard`;
    expect(parseFeedUrl(query).filters).toEqual({
      city: [cityA],
      experience: [],
      role: [],
    });
  });

  it("keeps custom cities, dropping blanks, case duplicates and very long ones", () => {
    const long = "x".repeat(51);
    const query = `?city=Kochi&city=kochi&city=+&city=${long}&city=${cityA}`;
    expect(parseFeedUrl(query).filters.city).toEqual(["Kochi", cityA]);
  });

  it("keeps roles as free text, like cities", () => {
    const query = "?role=Data+Analyst&role=data+analyst&role=Chef&role=+";
    expect(parseFeedUrl(query).filters.role).toEqual(["Data Analyst", "Chef"]);
    expect(
      buildFeedQuery({
        ...empty,
        filters: {
          ...empty.filters,
          role: ["Sales Executive", "Data Analyst"],
        },
      }),
    ).toBe("?role=Data+Analyst&role=Sales+Executive");
    expect(hasFeedParams("?role=Chef")).toBe(true);
  });

  it("reads back what buildFeedQuery writes, including spaces", () => {
    const state = {
      search: "frontend & design",
      filters: { city: [cityA], experience: [levelA], role: [] },
      fresherOnly: false,
    };
    expect(parseFeedUrl(buildFeedQuery(state))).toEqual(state);
  });
});

describe("buildFeedQuery", () => {
  it("is empty for the default feed", () => {
    expect(buildFeedQuery(empty)).toBe("");
  });

  it("writes fresher_only=true only when it's on", () => {
    expect(buildFeedQuery({ ...empty, fresherOnly: true })).toBe(
      "?fresher_only=true",
    );
  });

  it("sorts filters so the same choice gives the same URL", () => {
    const a = buildFeedQuery({
      search: "",
      filters: { city: [cityB, cityA], experience: [], role: [] },
      fresherOnly: false,
    });
    const b = buildFeedQuery({
      search: "",
      filters: { city: [cityA, cityB], experience: [], role: [] },
      fresherOnly: false,
    });
    expect(a).toBe(b);
  });

  it("keeps other params and replaces its own", () => {
    expect(
      buildFeedQuery(
        {
          search: "pm",
          filters: { city: [], experience: [], role: [] },
          fresherOnly: false,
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
    expect(hasFeedParams("?fresher_only=true")).toBe(true);
  });
});

describe("withSavedFilters", () => {
  it("fills in each filter the URL doesn't mention", () => {
    expect(withSavedFilters("?city=Pune", "city=Mumbai&role=Chef")).toBe(
      "?city=Pune&role=Chef",
    );
    expect(withSavedFilters("", "role=Chef&fresher_only=true")).toBe(
      "?role=Chef&fresher_only=true",
    );
    expect(withSavedFilters("?fresher_only=false", "fresher_only=true")).toBe(
      "?fresher_only=false",
    );
  });

  it("never takes search or other params from the saved value", () => {
    expect(withSavedFilters("?ref=mail", "q=pm&utm=x&city=Pune")).toBe(
      "?ref=mail&city=Pune",
    );
    expect(withSavedFilters("", "")).toBe("");
  });
});

describe("buildFilterQuery", () => {
  it("writes the filters without search or a leading ?", () => {
    expect(
      buildFilterQuery({
        search: "pm",
        filters: { city: ["Pune"], experience: [], role: ["Chef"] },
        fresherOnly: true,
      }),
    ).toBe("city=Pune&role=Chef&fresher_only=true");
    expect(buildFilterQuery(empty)).toBe("");
  });
});

import { describe, expect, it } from "vitest";

import { formatFullDate, formatPostedOn } from "./formatPostedOn";

// 8 Dec 2026, 10:00 local time
const today = new Date(2026, 11, 8, 10, 0);

describe("formatPostedOn", () => {
  it.each([
    ["2026-12-08", "Posted today"],
    ["2026-12-07", "Posted yesterday"],
    ["2026-12-06", "Posted 2 days ago"],
    ["2026-12-01", "Posted 7 days ago"],
    ["2026-11-08", "Posted 30 days ago"],
    ["2026-11-07", "Posted 7 Nov 2026"],
    ["2025-09-03", "Posted 3 Sep 2025"],
  ])("formats %s as %j", (postedOn, expected) => {
    expect(formatPostedOn(postedOn, today)).toBe(expected);
  });

  it("uses the calendar day, not hours elapsed", () => {
    expect(formatPostedOn("2026-12-08", new Date(2026, 11, 8, 23, 59))).toBe(
      "Posted today",
    );
    expect(formatPostedOn("2026-12-07", new Date(2026, 11, 8, 0, 1))).toBe(
      "Posted yesterday",
    );
  });

  it("counts across month and year boundaries", () => {
    expect(formatPostedOn("2025-12-31", new Date(2026, 0, 2))).toBe(
      "Posted 2 days ago",
    );
    expect(formatPostedOn("2024-02-29", new Date(2024, 2, 1))).toBe(
      "Posted yesterday",
    );
  });

  it("shows the full date for a future date", () => {
    expect(formatPostedOn("2026-12-09", today)).toBe("Posted 9 Dec 2026");
  });

  it.each([
    "",
    "2026-02-30",
    "2026-13-01",
    "30/11/2026",
    "2026-1-5",
    "not a date",
  ])("returns null for an invalid date (%j)", (postedOn) => {
    expect(formatPostedOn(postedOn, today)).toBeNull();
  });
});

describe("formatFullDate", () => {
  it("formats a date as day, short month and year", () => {
    expect(formatFullDate("2026-11-30")).toBe("30 Nov 2026");
    expect(formatFullDate("2027-01-05")).toBe("5 Jan 2027");
  });

  it("returns null for an invalid date", () => {
    expect(formatFullDate("2026-02-30")).toBeNull();
    expect(formatFullDate("yesterday")).toBeNull();
  });
});

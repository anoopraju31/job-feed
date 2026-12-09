import { describe, expect, it } from "vitest";

import { getInitials } from "./getInitials";

describe("getInitials", () => {
  it.each([
    ["Orbit Retail", "OR"],
    ["Acme", "A"],
    ["  quanta   ai  ", "QA"],
    ["Kite Finance Private Limited", "KF"],
    ["", ""],
    ["   ", ""],
  ])("%j → %j", (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });

  it("keeps characters outside the basic plane whole", () => {
    expect(getInitials("𝒜cme Labs")).toBe("𝒜L");
  });
});

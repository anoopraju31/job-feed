import { describe, expect, it } from "vitest";

import { formatJobCount } from "./formatJobCount";

describe("formatJobCount", () => {
  it("adds thousands separators and the plural", () => {
    expect(formatJobCount(1248)).toBe("1,248 jobs");
    expect(formatJobCount(206)).toBe("206 jobs");
  });

  it("uses the singular for one job and the plural for none", () => {
    expect(formatJobCount(1)).toBe("1 job");
    expect(formatJobCount(0)).toBe("0 jobs");
  });
});

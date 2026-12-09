import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("keeps a custom font size and a color together", () => {
    expect(cn("text-card-title", "text-ink")).toBe("text-card-title text-ink");
  });

  it("lets a later font size override an earlier one", () => {
    expect(cn("text-body", "text-small")).toBe("text-small");
  });

  it("lets a later color override an earlier one", () => {
    expect(cn("text-ink", "text-muted")).toBe("text-muted");
  });

  it("lets a later spacing class override an earlier one", () => {
    expect(cn("p-4", "p-6")).toBe("p-6");
  });

  it("keeps responsive variants separate", () => {
    expect(cn("p-4 md:p-6", "p-5")).toBe("md:p-6 p-5");
  });

  it("drops falsy values", () => {
    expect(
      cn("bg-card", false, undefined, null, "", {
        "opacity-50": true,
        "aria-busy": false,
      }),
    ).toBe("bg-card opacity-50");
  });
});

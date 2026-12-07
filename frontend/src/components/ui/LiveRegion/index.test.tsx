import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { LiveRegion } from ".";

describe("LiveRegion", () => {
  it("is a polite, atomic, visually hidden status region", () => {
    renderUi(<LiveRegion message="Loading jobs" />);
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "true");
    expect(region).toHaveClass("sr-only");
    expect(region).toHaveTextContent("Loading jobs");
  });

  it("updates its message in place, so the change is announced", () => {
    const { rerender } = renderUi(<LiveRegion message="Loading jobs" />);
    const region = screen.getByRole("status");
    rerender(<LiveRegion message="206 jobs found" />);
    expect(screen.getByRole("status")).toBe(region);
    expect(region).toHaveTextContent("206 jobs found");
  });
});

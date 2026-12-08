import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { SkeletonJobListingCard } from ".";

describe("SkeletonJobListingCard", () => {
  it("uses the same container, padding and radius as the job card", () => {
    renderUi(<SkeletonJobListingCard />);
    expect(screen.getByTestId("skeleton-job-listing-card")).toHaveClass(
      "rounded-card",
      "border",
      "bg-card",
      "p-4",
      "md:p-6",
      "shadow-card",
    );
  });

  it("shimmers only when motion is allowed", () => {
    const { container } = renderUi(<SkeletonJobListingCard />);
    const blocks = container.querySelectorAll(".bg-linear-to-r");
    expect(blocks.length).toBeGreaterThan(0);
    blocks.forEach((block) => {
      expect(block).toHaveClass("motion-safe:animate-shimmer");
      expect(block).not.toHaveClass("animate-shimmer");
    });
  });

  it("has no text content", () => {
    renderUi(<SkeletonJobListingCard />);
    expect(screen.getByTestId("skeleton-job-listing-card")).toHaveTextContent(
      /^$/,
    );
  });
});

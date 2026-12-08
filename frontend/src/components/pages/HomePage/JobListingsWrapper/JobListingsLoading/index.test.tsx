import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { JobListingsLoading } from ".";

describe("JobListingsLoading", () => {
  it.each([4, 2] as const)("renders %i skeleton cards", (count) => {
    renderUi(<JobListingsLoading count={count} />);
    expect(screen.getAllByTestId("skeleton-job-listing-card")).toHaveLength(
      count,
    );
  });

  it("hides the skeletons from screen readers", () => {
    renderUi(<JobListingsLoading count={4} />);
    const group = screen.getAllByTestId("skeleton-job-listing-card")[0]
      ?.parentElement;
    expect(group).toHaveAttribute("aria-hidden", "true");
  });

  it("has no status region of its own", () => {
    renderUi(<JobListingsLoading count={4} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

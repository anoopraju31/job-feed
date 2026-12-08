import { describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { NoJobListings } from ".";

describe("NoJobListings", () => {
  it("shows the no-results message with a reset button", async () => {
    const onReset = vi.fn();
    const { user } = renderUi(
      <NoJobListings variant="no-results" onReset={onReset} />,
    );

    expect(
      screen.getByRole("heading", { name: "No jobs match your search" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Try different keywords or remove a filter."),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Clear search & filters" }),
    );
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("shows the no-jobs message with no button", () => {
    renderUi(<NoJobListings variant="no-jobs" />);

    expect(
      screen.getByRole("heading", { name: "No jobs posted yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("New openings will show up here."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("hides the illustration from screen readers", () => {
    const { container } = renderUi(<NoJobListings variant="no-jobs" />);
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});

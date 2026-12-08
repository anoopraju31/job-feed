import { describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { JobListingsError } from ".";

describe("JobListingsError", () => {
  it("shows the error message", () => {
    renderUi(<JobListingsError onRetry={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Something went wrong" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "We couldn't load jobs. Check your connection and try again.",
      ),
    ).toBeInTheDocument();
  });

  it("calls onRetry when Retry is clicked", async () => {
    const onRetry = vi.fn();
    const { user } = renderUi(<JobListingsError onRetry={onRetry} />);

    const retry = screen.getByRole("button", { name: "Retry" });
    expect(retry).toHaveClass("bg-primary");
    await user.click(retry);
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

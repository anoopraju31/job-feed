import { describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { ListFooter } from ".";

describe("ListFooter", () => {
  it("renders nothing when idle", () => {
    const { container } = renderUi(<ListFooter state="idle" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows 2 skeleton cards while loading", () => {
    renderUi(<ListFooter state="loading" />);
    expect(screen.getAllByTestId("skeleton-job-listing-card")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent("Loading jobs");
  });

  it("shows an error with a Retry button", async () => {
    const onRetry = vi.fn();
    const { user } = renderUi(<ListFooter state="error" onRetry={onRetry} />);

    expect(screen.getByText("Couldn't load more jobs.")).toHaveClass(
      "text-danger",
    );
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("shows the end of the list with the job count", () => {
    renderUi(<ListFooter state="end" totalJobs={1248} />);
    expect(screen.getByText("You've reached the end · 1,248 jobs")).toHaveClass(
      "tabular-nums",
    );
  });

  it("uses the singular for one job", () => {
    renderUi(<ListFooter state="end" totalJobs={1} />);
    expect(
      screen.getByText("You've reached the end · 1 job"),
    ).toBeInTheDocument();
  });
});

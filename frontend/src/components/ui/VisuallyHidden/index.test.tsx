import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { VisuallyHidden } from ".";

describe("VisuallyHidden", () => {
  it("adds text to a link's accessible name without showing it", () => {
    renderUi(
      <a href="https://jobs.example.com/51">
        Associate Product Manager{" "}
        <VisuallyHidden>(opens in new tab)</VisuallyHidden>
      </a>,
    );
    expect(
      screen.getByRole("link", {
        name: "Associate Product Manager (opens in new tab)",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("(opens in new tab)")).toHaveClass("sr-only");
  });
});

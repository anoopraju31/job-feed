import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import Home from "./page";

describe("Home page", () => {
  it("renders the Job Feed heading", () => {
    renderUi(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Job Feed" }),
    ).toBeInTheDocument();
  });
});

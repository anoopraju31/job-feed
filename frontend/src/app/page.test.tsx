import { describe, expect, it } from "vitest";

import { renderWithStore, screen } from "@/test/utils";

import Home from "./page";

describe("Home page", () => {
  it("renders the job feed with its landmarks", async () => {
    renderWithStore(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Job Feed" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(await screen.findAllByRole("article")).not.toHaveLength(0);
  });
});

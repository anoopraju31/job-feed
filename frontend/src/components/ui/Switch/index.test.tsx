import { useState } from "react";

import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { Switch } from ".";

function Harness({ description }: { description?: string }) {
  const [on, setOn] = useState(true);
  return (
    <Switch
      checked={on}
      onCheckedChange={setOn}
      label="Fresher only"
      description={description}
    />
  );
}

describe("Switch", () => {
  it("is a switch named by its label, and toggles on click", async () => {
    const { user } = renderUi(<Harness />);
    const toggle = screen.getByRole("switch", { name: "Fresher only" });
    expect(toggle).toBeChecked();

    await user.click(toggle);
    expect(toggle).not.toBeChecked();
  });

  it("toggles with Space and Enter", async () => {
    const { user } = renderUi(<Harness />);
    const toggle = screen.getByRole("switch", { name: "Fresher only" });
    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).not.toBeChecked();
    await user.keyboard("{Enter}");
    expect(toggle).toBeChecked();
  });

  it("is described by its description", () => {
    renderUi(<Harness description="0 to 1 year, internships included" />);
    // The description isn't part of the name.
    expect(screen.getByRole("switch")).toHaveAccessibleName("Fresher only");
    expect(screen.getByRole("switch")).toHaveAccessibleDescription(
      "0 to 1 year, internships included",
    );
  });

  it("is at least 44px tall", () => {
    renderUi(<Harness />);
    expect(screen.getByRole("switch")).toHaveClass("min-h-11");
  });
});

import { describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { Chip } from ".";

describe("Chip", () => {
  it("is off: aria-pressed=false, neutral colors, no check icon", () => {
    const { container } = renderUi(<Chip pressed={false}>Internship</Chip>);
    const chip = screen.getByRole("button", {
      name: "Internship",
      pressed: false,
    });
    expect(chip).toHaveClass("bg-tag", "text-tag-text");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("is on: aria-pressed=true, primary tint and a decorative check icon", () => {
    const { container } = renderUi(<Chip pressed>Internship</Chip>);
    const chip = screen.getByRole("button", {
      name: "Internship",
      pressed: true,
    });
    expect(chip).toHaveClass("bg-primary-tint", "text-primary-tint-text");
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("calls onClick so the parent can toggle it", async () => {
    const onClick = vi.fn();
    const { user } = renderUi(
      <Chip pressed={false} onClick={onClick}>
        Fresher
      </Chip>,
    );
    await user.click(screen.getByRole("button", { name: "Fresher" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is 36px tall with a 44px touch area", () => {
    renderUi(<Chip pressed={false}>Fresher</Chip>);
    expect(screen.getByRole("button")).toHaveClass(
      "h-9",
      "relative",
      "after:-inset-y-1",
    );
  });

  it("lets a passed className override a default", () => {
    renderUi(
      <Chip pressed={false} className="px-4">
        Fresher
      </Chip>,
    );
    expect(screen.getByRole("button")).toHaveClass("px-4");
    expect(screen.getByRole("button")).not.toHaveClass("px-3");
  });
});

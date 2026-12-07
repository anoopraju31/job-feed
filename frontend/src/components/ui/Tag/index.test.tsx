import { MapPin } from "lucide-react";
import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { Tag } from ".";

describe("Tag", () => {
  it("uses the neutral tone by default", () => {
    renderUi(<Tag>0-1 years</Tag>);
    expect(screen.getByText("0-1 years")).toHaveClass(
      "bg-tag",
      "text-tag-text",
      "text-label",
    );
  });

  it("uses the primary tone", () => {
    renderUi(<Tag tone="primary">Internship</Tag>);
    const tag = screen.getByText("Internship");
    expect(tag).toHaveClass("bg-primary-tint", "text-primary-tint-text");
    expect(tag).not.toHaveClass("bg-tag");
  });

  it("renders an optional icon hidden from screen readers", () => {
    const { container } = renderUi(<Tag icon={MapPin}>Gurugram</Tag>);
    const icon = container.querySelector("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Gurugram")).toHaveTextContent(/^Gurugram$/);
  });

  it("lets a passed className override a default", () => {
    renderUi(<Tag className="px-3">Pune</Tag>);
    expect(screen.getByText("Pune")).toHaveClass("px-3");
    expect(screen.getByText("Pune")).not.toHaveClass("px-2");
  });
});

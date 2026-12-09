import { describe, expect, it, vi } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { Button } from ".";

describe("Button", () => {
  it("is a type=button primary button by default", () => {
    renderUi(<Button>Show jobs</Button>);
    const button = screen.getByRole("button", { name: "Show jobs" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass(
      "bg-primary",
      "text-on-primary",
      "h-12",
      "md:h-11",
    );
  });

  it.each([
    ["secondary", ["bg-card", "text-ink", "border-border-strong"]],
    ["text", ["bg-transparent", "text-primary"]],
  ] as const)("applies the %s variant", (variant, classes) => {
    renderUi(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(...classes);
    expect(screen.getByRole("button")).not.toHaveClass("bg-primary");
  });

  it("lets a passed className override a default", () => {
    renderUi(<Button className="h-10 w-full bg-card">Go</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("h-10", "w-full", "bg-card");
    expect(button).not.toHaveClass("h-12", "bg-primary");
  });

  it("calls onClick, and not when disabled", async () => {
    const onClick = vi.fn();
    const { user, rerender } = renderUi(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>,
    );
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps an explicit type", () => {
    renderUi(<Button type="submit">Search</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });
});

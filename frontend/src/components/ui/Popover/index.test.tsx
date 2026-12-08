import { describe, expect, it } from "vitest";

import { renderUi, screen } from "@/test/utils";

import { Popover } from ".";

function Harness() {
  return (
    <>
      <Popover label="City" triggerAriaLabel="City, 1 active">
        <label>
          <input type="checkbox" /> Pune
        </label>
      </Popover>
      <button type="button">Elsewhere</button>
    </>
  );
}

const trigger = () => screen.getByRole("button", { name: "City, 1 active" });
const checkbox = () => screen.queryByRole("checkbox", { name: "Pune" });

describe("Popover", () => {
  it("starts closed, with aria-expanded and aria-controls on the trigger", () => {
    renderUi(<Harness />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    const panelId = trigger().getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    expect(document.getElementById(panelId ?? "")).not.toBeVisible();
    expect(checkbox()).toBeNull();
  });

  it("opens and closes from the trigger", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(checkbox()).toBeVisible();

    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open while using its content", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(trigger());
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("closes on Esc and returns focus to the trigger", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(trigger());
    await user.click(screen.getByRole("checkbox", { name: "Pune" }));

    await user.keyboard("{Escape}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveFocus();
  });

  it("closes on a click outside", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(trigger());

    await user.click(document.body);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when focus leaves it", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(trigger());

    await user.tab(); // into the panel
    expect(screen.getByRole("checkbox", { name: "Pune" })).toHaveFocus();
    await user.tab(); // out to "Elsewhere"
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });
});

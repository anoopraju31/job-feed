import { StrictMode, useState } from "react";

import { describe, expect, it } from "vitest";

import { act, fireEvent, renderUi, screen, waitFor } from "@/test/utils";

import { Sheet } from ".";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Filters
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={<button type="button">Show jobs</button>}
      >
        <label>
          <input type="checkbox" /> Pune
        </label>
      </Sheet>
    </>
  );
}

/** Mounts the sheet already open, as FilterSheet does. */
function MountWhenOpenHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Filters
      </button>
      {open && (
        <Sheet open onClose={() => setOpen(false)} title="Filters">
          <p>Body</p>
        </Sheet>
      )}
    </>
  );
}

const sheet = () => screen.queryByRole("dialog", { name: "Filters" });

describe("Sheet", () => {
  it("is closed until opened", () => {
    renderUi(<Harness />);
    expect(sheet()).toBeNull();
  });

  it("opens as a modal dialog named by its title, with body and footer", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(screen.getByRole("button", { name: "Filters" }));

    const dialog = sheet();
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toContainElement(
      screen.getByRole("checkbox", { name: "Pune" }),
    );
    expect(dialog).toContainElement(
      screen.getByRole("button", { name: "Show jobs" }),
    );
  });

  it("can never scroll itself, so the slide shows no scrollbar and focus can't jump it", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    expect(sheet()).toHaveClass("overflow-clip");
  });

  it("hides the body's overflow and scrollbar while open", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
  });

  it("closes on Esc and returns focus to the trigger", async () => {
    const { user } = renderUi(<Harness />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);

    await user.keyboard("{Escape}");
    expect(sheet()).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes with the close button and returns focus to the trigger", async () => {
    const { user } = renderUi(<Harness />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(sheet()).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("has a drag handle that keyboard and screen reader users can activate to close", async () => {
    const { user } = renderUi(<Harness />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);

    const handle = screen.getByRole("button", { name: "Drag down to close" });
    // Not a tab stop, and opening focuses Close, not the handle.
    expect(handle).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();

    // A tap (a pointer click, detail 1) leaves the sheet open; dragging is
    // what closes it (checked in e2e: jsdom can't drag).
    fireEvent.click(handle, { detail: 1 });
    expect(sheet()).not.toBeNull();

    // Keyboard or screen reader activation (detail 0) closes it.
    fireEvent.click(handle, { detail: 0 });
    expect(sheet()).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes on a backdrop click but not on a click inside", async () => {
    const { user } = renderUi(<Harness />);
    await user.click(screen.getByRole("button", { name: "Filters" }));

    await user.click(screen.getByRole("checkbox", { name: "Pune" }));
    expect(sheet()).not.toBeNull();

    // A click on the backdrop targets the <dialog> element itself.
    const dialog = document.querySelector("dialog");
    if (!dialog) throw new Error("no dialog");
    await user.click(dialog);
    expect(sheet()).toBeNull();
  });

  it("stays open under Strict Mode, whose double effects close and reopen it", async () => {
    // Regression: in `next dev`, Strict Mode runs the open effect twice. The
    // close() in between queues a "close" event that arrives after the
    // dialog is open again; it must not close the sheet.
    const { user } = renderUi(
      <StrictMode>
        <MountWhenOpenHarness />
      </StrictMode>,
    );
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

    expect(sheet()).not.toBeNull();
    expect(sheet()).toHaveAttribute("open");
  });
});

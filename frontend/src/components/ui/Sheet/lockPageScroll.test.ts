import { afterEach, describe, expect, it, vi } from "vitest";

import { lockPageScroll } from "./lockPageScroll";

let unlock: () => void = () => {};
afterEach(() => unlock());

/** A scroll area 100px tall holding 300px of content, scrolled to `top`. */
function scrollArea(top: number) {
  const area = document.createElement("div");
  const inner = document.createElement("p");
  area.append(inner);
  document.body.append(area);
  Object.defineProperties(area, {
    scrollTop: { value: top },
    scrollHeight: { value: 300 },
    clientHeight: { value: 100 },
  });
  return { area, inner };
}

function wheel(target: EventTarget, deltaY: number) {
  const event = new WheelEvent("wheel", {
    deltaY,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

function touch(target: EventTarget, fromY: number, toY: number) {
  const at = (y: number) => [{ clientY: y } as Touch];
  target.dispatchEvent(
    new TouchEvent("touchstart", { touches: at(fromY), bubbles: true }),
  );
  const move = new TouchEvent("touchmove", {
    touches: at(toY),
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(move);
  return move.defaultPrevented;
}

describe("lockPageScroll", () => {
  it("cancels wheel scrolling outside the scroll area", () => {
    unlock = lockPageScroll(scrollArea(50).area);
    expect(wheel(document.body, 100)).toBe(true);
  });

  it("lets the scroll area scroll while it can, and cancels at its ends", () => {
    const middle = scrollArea(50);
    unlock = lockPageScroll(middle.area);
    expect(wheel(middle.inner, 100)).toBe(false);
    expect(wheel(middle.inner, -100)).toBe(false);
    unlock();

    const top = scrollArea(0);
    unlock = lockPageScroll(top.area);
    expect(wheel(top.inner, -100)).toBe(true);
    unlock();

    const bottom = scrollArea(200);
    unlock = lockPageScroll(bottom.area);
    expect(wheel(bottom.inner, 100)).toBe(true);
  });

  it("does the same for touch", () => {
    const { area, inner } = scrollArea(0);
    unlock = lockPageScroll(area);
    // Finger moves up: content scrolls down, which the area can take.
    expect(touch(inner, 300, 200)).toBe(false);
    // Finger moves down at the top: nothing to scroll, cancelled.
    expect(touch(inner, 200, 300)).toBe(true);
    expect(touch(document.body, 300, 200)).toBe(true);
  });

  it("puts the page back if it scrolls some other way", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    unlock = lockPageScroll(null);
    vi.spyOn(window, "scrollY", "get").mockReturnValue(400);
    window.dispatchEvent(new Event("scroll"));
    expect(scrollTo).toHaveBeenCalledWith({
      left: 0,
      top: 0,
      behavior: "instant",
    });
  });

  it("stops everything when unlocked", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    lockPageScroll(null)();
    expect(wheel(document.body, 100)).toBe(false);
    vi.spyOn(window, "scrollY", "get").mockReturnValue(400);
    window.dispatchEvent(new Event("scroll"));
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";

import { lockPageScroll } from "./lockPageScroll";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.removeAttribute("style");
});

describe("lockPageScroll", () => {
  it("hides the body's overflow, and its scrollbar, until unlocked", () => {
    const unlock = lockPageScroll();
    expect(document.body.style.overflow).toBe("hidden");
    unlock();
    expect(document.body.style.overflow).toBe("");
  });

  it("pads the body by the scrollbar's width so the page doesn't shift", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1000);
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(
      985,
    );
    const unlock = lockPageScroll();
    expect(document.body.style.paddingRight).toBe("15px");
    unlock();
    expect(document.body.style.paddingRight).toBe("");
  });

  it("adds no padding without a scrollbar, and restores earlier inline styles", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1000);
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(
      1000,
    );
    document.body.style.overflow = "auto";
    const unlock = lockPageScroll();
    expect(document.body.style.paddingRight).toBe("");
    unlock();
    expect(document.body.style.overflow).toBe("auto");
  });
});

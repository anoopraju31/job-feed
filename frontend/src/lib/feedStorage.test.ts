import { afterEach, describe, expect, it, vi } from "vitest";

import { readSavedFilters, saveFilters } from "./feedStorage";

describe("feedStorage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("saves and reads the filters, and removes them at the default", () => {
    expect(readSavedFilters()).toBe("");
    saveFilters("city=Pune");
    expect(readSavedFilters()).toBe("city=Pune");
    saveFilters("");
    expect(window.localStorage.getItem("jobFeed.filters")).toBeNull();
  });

  it("does nothing when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readSavedFilters()).toBe("");
    expect(() => saveFilters("city=Pune")).not.toThrow();
  });
});

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDebouncedValue } from "./useDebouncedValue";

describe("useDebouncedValue", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("returns the first value straight away", () => {
    const { result } = renderHook(() => useDebouncedValue("a", 300));
    expect(result.current).toBe("a");
  });

  it("updates only after the value stops changing for the delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "p" } },
    );

    rerender({ value: "pr" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "pro" });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("p");

    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe("pro");
  });
});

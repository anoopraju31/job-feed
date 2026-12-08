import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mockIntersectionObserver } from "@/test/intersectionObserver";

import { useInfiniteScroll } from "./useInfiniteScroll";

type Io = ReturnType<typeof mockIntersectionObserver>;

describe("useInfiniteScroll", () => {
  let io: Io;
  const sentinel = { current: document.createElement("div") };

  beforeEach(() => {
    io = mockIntersectionObserver();
  });

  afterEach(() => {
    io.restore();
  });

  function setup(enabled: boolean, onLoadMore = vi.fn()) {
    const hook = renderHook(
      (props: { enabled: boolean; onLoadMore: () => void }) =>
        useInfiniteScroll({ ref: sentinel, ...props }),
      { initialProps: { enabled, onLoadMore } },
    );
    return { ...hook, onLoadMore };
  }

  it("calls onLoadMore when the sentinel becomes visible and it's enabled", () => {
    const { onLoadMore } = setup(true);
    expect(onLoadMore).not.toHaveBeenCalled();

    act(() => io.setVisible(true));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("calls onLoadMore straight away if the sentinel is already visible", () => {
    io.setVisible(true);
    const { onLoadMore } = setup(true);
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("doesn't call onLoadMore when disabled", () => {
    io.setVisible(true);
    const { onLoadMore } = setup(false);

    act(() => io.setVisible(true));
    expect(onLoadMore).not.toHaveBeenCalled();
    expect(io.observers).toHaveLength(0);
  });

  it("checks again when enabled turns true while the sentinel is still visible", () => {
    io.setVisible(true);
    const { onLoadMore, rerender } = setup(true);
    expect(onLoadMore).toHaveBeenCalledOnce();

    // Page loading: disabled. The sentinel stays visible (page didn't fill the screen).
    rerender({ enabled: false, onLoadMore });
    rerender({ enabled: true, onLoadMore });
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it("doesn't call onLoadMore when the sentinel leaves the screen", () => {
    const { onLoadMore } = setup(true);
    act(() => io.setVisible(false));
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("observes with a 400px root margin by default", () => {
    setup(true);
    expect(io.observers[0]?.options).toEqual({ rootMargin: "400px" });
  });

  it("calls the latest onLoadMore without observing again", () => {
    const { rerender } = setup(true);
    const [observer] = io.observers;

    const latest = vi.fn();
    rerender({ enabled: true, onLoadMore: latest });
    expect(io.observers).toEqual([observer]);

    act(() => io.setVisible(true));
    expect(latest).toHaveBeenCalledOnce();
  });

  it("disconnects on unmount", () => {
    const { unmount, onLoadMore } = setup(true);
    expect(io.observers).toHaveLength(1);

    unmount();
    expect(io.observers).toHaveLength(0);

    act(() => io.setVisible(true));
    expect(onLoadMore).not.toHaveBeenCalled();
  });
});

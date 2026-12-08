import { vi } from "vitest";

/**
 * A fake IntersectionObserver for jsdom, which has none. Like a real one, it
 * reports the target's current visibility as soon as it starts observing.
 * Call `setVisible` to move the sentinel on or off screen.
 */
export function mockIntersectionObserver() {
  let visible = false;
  const observers = new Set<FakeObserver>();

  class FakeObserver {
    readonly targets = new Set<Element>();
    readonly options: IntersectionObserverInit | undefined;
    private readonly callback: IntersectionObserverCallback;

    constructor(
      callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit,
    ) {
      this.callback = callback;
      this.options = options;
      observers.add(this);
    }

    observe(target: Element) {
      this.targets.add(target);
      this.report();
    }

    unobserve(target: Element) {
      this.targets.delete(target);
    }

    disconnect() {
      this.targets.clear();
      observers.delete(this);
    }

    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }

    report() {
      const entries = [...this.targets].map(
        (target) =>
          ({ target, isIntersecting: visible }) as IntersectionObserverEntry,
      );
      if (entries.length > 0) {
        this.callback(entries, this as unknown as IntersectionObserver);
      }
    }
  }

  vi.stubGlobal("IntersectionObserver", FakeObserver);

  return {
    /** Observers that are still connected. */
    get observers() {
      return [...observers];
    },
    setVisible(next: boolean) {
      visible = next;
      observers.forEach((observer) => observer.report());
    },
    restore() {
      vi.unstubAllGlobals();
    },
  };
}

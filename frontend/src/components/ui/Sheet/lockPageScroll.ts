/**
 * Stops the page behind a sheet from scrolling, without hiding the page's
 * scrollbar. (`overflow: hidden` removes the scrollbar while the sheet is
 * open and brings it back on close, which flickers.)
 *
 * - Wheel and touch scrolling are cancelled, except inside `scrollArea` while
 *   it can still scroll that way. At its ends they're cancelled too, so the
 *   scroll doesn't carry through to the page.
 * - Anything else that scrolls the page (dragging the scrollbar, keys) is
 *   undone: the page is put back where it was.
 *
 * Returns the function that unlocks the page.
 */
export function lockPageScroll(scrollArea: HTMLElement | null): () => void {
  const x = window.scrollX;
  const y = window.scrollY;
  let touchY = 0;

  /** Whether `scrollArea` takes a scroll from `target` by `deltaY`. */
  function scrollAreaTakes(target: EventTarget | null, deltaY: number) {
    if (!scrollArea || !(target instanceof Node)) return false;
    if (!scrollArea.contains(target) || deltaY === 0) return false;
    const { scrollTop, scrollHeight, clientHeight } = scrollArea;
    return deltaY < 0
      ? scrollTop > 0
      : Math.ceil(scrollTop + clientHeight) < scrollHeight;
  }

  function onWheel(event: WheelEvent) {
    if (!scrollAreaTakes(event.target, event.deltaY)) event.preventDefault();
  }

  function onTouchStart(event: TouchEvent) {
    touchY = event.touches[0]?.clientY ?? 0;
  }

  function onTouchMove(event: TouchEvent) {
    const currentY = event.touches[0]?.clientY ?? touchY;
    // A finger moving up scrolls the content down.
    const deltaY = touchY - currentY;
    touchY = currentY;
    if (!scrollAreaTakes(event.target, deltaY)) event.preventDefault();
  }

  function onScroll() {
    if (window.scrollX !== x || window.scrollY !== y) {
      window.scrollTo({ left: x, top: y, behavior: "instant" });
    }
  }

  const active = { passive: false } as const;
  document.addEventListener("wheel", onWheel, active);
  document.addEventListener("touchstart", onTouchStart, { passive: true });
  document.addEventListener("touchmove", onTouchMove, active);
  window.addEventListener("scroll", onScroll);

  return () => {
    document.removeEventListener("wheel", onWheel);
    document.removeEventListener("touchstart", onTouchStart);
    document.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("scroll", onScroll);
  };
}

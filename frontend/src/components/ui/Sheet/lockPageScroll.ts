/**
 * Stops the page behind a sheet from scrolling by hiding the body's overflow,
 * which also hides the page's scrollbar while the sheet is open. The body
 * gets right padding as wide as the scrollbar was, so the page doesn't shift
 * sideways when the scrollbar goes away and comes back.
 *
 * Returns the function that unlocks the page, restoring the body's previous
 * inline styles.
 */
export function lockPageScroll(): () => void {
  const { body, documentElement } = document;
  const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
  const previous = {
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
  };

  body.style.overflow = "hidden";
  if (scrollbarWidth > 0) {
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${padding + scrollbarWidth}px`;
  }

  return () => {
    body.style.overflow = previous.overflow;
    body.style.paddingRight = previous.paddingRight;
  };
}

export interface LiveRegionProps {
  /** The message to announce. Changing it triggers an announcement. */
  message: string;
}

/**
 * A polite, visually hidden status region (DESIGN.md Section 6). Render it
 * once and keep it mounted: screen readers only announce changes to a
 * region that already exists.
 */
export function LiveRegion({ message }: LiveRegionProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
}

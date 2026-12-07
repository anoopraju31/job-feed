import type { ComponentProps } from "react";

/** Text for screen readers only, such as "(opens in new tab)". */
export function VisuallyHidden(props: ComponentProps<"span">) {
  return <span className="sr-only" {...props} />;
}

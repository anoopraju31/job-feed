import { Check } from "lucide-react";

import { cn } from "@/lib/cn";

import type { ComponentProps } from "react";

export interface ChipProps extends Omit<
  ComponentProps<"button">,
  "aria-pressed"
> {
  /** Whether the chip is on. Exposed to assistive tech as `aria-pressed`. */
  pressed: boolean;
}

/**
 * A toggle chip for multi-select filter options (DESIGN.md Section 5.4).
 * 36px tall, with a 44px touch area from an invisible pseudo-element.
 */
export function Chip({
  pressed,
  type = "button",
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        // layout: 36px visible, 44px hit area (4px above and below)
        "relative inline-flex h-9 items-center gap-1.5 rounded-tag px-3 text-label font-medium",
        "after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
        "ease-soft motion-safe:transition-colors motion-safe:duration-150",
        "disabled:cursor-not-allowed disabled:opacity-50",
        pressed
          ? "bg-primary-tint text-primary-tint-text"
          : "bg-tag text-tag-text hover:text-ink",
        className,
      )}
      {...props}
    >
      {pressed && (
        <Check
          aria-hidden="true"
          className="size-4 shrink-0"
          strokeWidth={1.5}
        />
      )}
      {children}
    </button>
  );
}

import { useId } from "react";

import { cn } from "@/lib/cn";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Visible label, also the switch's accessible name. */
  label: string;
  /** Optional line under the label, read as the switch's description. */
  description?: string;
  className?: string;
}

/**
 * An on/off switch (DESIGN.md Section 5.4): a `role="switch"` button with
 * `aria-checked`, its label on the left and a 40×24 track on the right.
 * The whole row is the button, at least 44px tall.
 */
export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  className,
}: SwitchProps) {
  const labelId = useId();
  const descriptionId = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      // Named by the label only; the description (also inside the button)
      // is its description, not part of its name.
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "inline-flex min-h-11 items-center gap-3 rounded-button text-left",
        className,
      )}
    >
      <span className="flex min-w-0 flex-col">
        <span id={labelId} className="text-label font-medium text-ink">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="text-small text-muted">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-10 shrink-0 items-center rounded-full ease-soft motion-safe:transition-colors motion-safe:duration-150",
          checked ? "bg-primary" : "bg-border-strong",
        )}
      >
        <span
          className={cn(
            "size-5 rounded-full bg-card shadow-card ease-soft motion-safe:transition-transform motion-safe:duration-150",
            checked ? "translate-x-4.5" : "translate-x-0.5",
          )}
        />
      </span>
    </button>
  );
}

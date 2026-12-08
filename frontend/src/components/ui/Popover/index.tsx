import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

export interface PopoverProps {
  /** What the trigger shows, for example "City". */
  label: ReactNode;
  /** The trigger's accessible name when it differs from `label` ("City, 2 active"). */
  triggerAriaLabel?: string;
  triggerClassName?: string;
  /** Which edge of the trigger the panel lines up with. */
  align?: "start" | "end";
  children: ReactNode;
}

/**
 * A trigger button with a panel below it (DESIGN.md Section 5.4, ≥ md).
 * A disclosure: the trigger has `aria-expanded` and `aria-controls`, and the
 * panel follows it in tab order. Closes on Esc (focus goes back to the
 * trigger), on a click outside, and when focus leaves it.
 */
export function Popover({
  label,
  triggerAriaLabel,
  triggerClassName,
  align = "start",
  children,
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative inline-block"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        // Focus moved to something outside. (A click on nothing focusable
        // gives no relatedTarget; the outside-click listener handles that.)
        const next = event.relatedTarget;
        if (open && next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={triggerAriaLabel}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "relative inline-flex h-9 items-center gap-1.5 rounded-tag bg-tag px-3 text-label font-medium text-tag-text hover:text-ink",
          "after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
          "ease-soft motion-safe:transition-colors motion-safe:duration-150",
          triggerClassName,
        )}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 ease-soft motion-safe:transition-transform motion-safe:duration-150",
            open && "rotate-180",
          )}
          strokeWidth={1.5}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className={cn(
          "absolute top-full z-20 mt-2 max-h-96 w-72 overflow-y-auto overscroll-contain rounded-card border border-border bg-card p-2 text-ink shadow-card",
          align === "start" ? "left-0" : "right-0",
        )}
      >
        {children}
      </div>
    </div>
  );
}

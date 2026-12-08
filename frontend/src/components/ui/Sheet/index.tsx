import { useEffect, useId, useRef, type ReactNode } from "react";

import { X } from "lucide-react";

export interface SheetProps {
  open: boolean;
  /** Called when the sheet asks to close: Esc, the close button or the backdrop. */
  onClose: () => void;
  /** The sheet's heading, also its accessible name. */
  title: string;
  children: ReactNode;
  /** Pinned below the scrolling body, for example the sheet's action buttons. */
  footer?: ReactNode;
}

/**
 * A bottom sheet (DESIGN.md Section 5.4) on the native `<dialog>`, opened with
 * `showModal()`: the browser traps focus, closes on Esc and draws the backdrop.
 * The sheet also locks page scroll while open and returns focus to whatever
 * opened it.
 */
export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;

    dialog.showModal();
    root.style.overflow = "hidden";

    return () => {
      dialog.close();
      root.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => {
        // The "close" event is queued, so it can arrive after the dialog was
        // opened again (Strict Mode's double effect in development closes
        // and reopens it). Only a dialog that is still closed was really
        // closed, for example by Esc.
        if (open && !dialogRef.current?.open) onClose();
      }}
      // The panel fills the dialog, so a click that lands on the dialog
      // itself is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="inset-x-0 top-auto bottom-0 m-0 w-full max-w-full bg-transparent p-0 ease-soft backdrop:bg-black/40 motion-safe:transition-transform motion-safe:duration-200 motion-safe:open:starting:translate-y-full"
    >
      <div className="flex max-h-[85dvh] flex-col rounded-t-card bg-card text-ink shadow-sheet">
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-border"
        />
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-2">
          <h2 id={titleId} className="text-body font-medium">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mr-2 flex size-11 items-center justify-center rounded-button text-muted hover:text-ink motion-safe:transition-colors motion-safe:duration-150"
          >
            <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-border px-4 py-3">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}

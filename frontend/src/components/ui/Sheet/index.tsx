import { useEffect, useId, useRef, type ReactNode } from "react";

import { LazyMotion, MotionConfig, m, type Transition } from "framer-motion";
import { X } from "lucide-react";

import { lockPageScroll } from "./lockPageScroll";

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

// DESIGN.md Section 3.5: 200ms with `ease-soft` to open; a little quicker
// and accelerating to close, so it gets out of the way.
const EASE_SOFT = [0.2, 0.8, 0.2, 1] as const;
const ENTER: Transition = { duration: 0.2, ease: EASE_SOFT };
const EXIT: Transition = { duration: 0.16, ease: [0.4, 0, 1, 1] };

/**
 * Loads the animation features as their own chunk. Call it early (the
 * Filters button does, after the page loads) so the first open slides.
 */
export const loadSheetMotion = () =>
  import("./motionFeatures").then((module) => module.default);

/**
 * A bottom sheet (DESIGN.md Section 5.4) on the native `<dialog>`, opened with
 * `showModal()`: the browser traps focus and makes the page inert. The sheet
 * also stops the page behind it from scrolling while open, hiding the
 * body's scrollbar (see ./lockPageScroll.ts), and returns focus to whatever
 * opened it.
 *
 * It slides up when mounted and slides down when removed, with Framer Motion.
 * The slide down needs the parent to render the sheet inside
 * `<AnimatePresence>`, which keeps it mounted (and the dialog open) until
 * the animation ends. The backdrop is a fading element of its own: the
 * native `::backdrop` can't be animated out. Under reduced motion
 * (`MotionConfig reducedMotion="user"`) nothing slides; the fades remain.
 * The animation code loads on its own (`LazyMotion`, see `loadSheetMotion`),
 * so it isn't part of the page's first JavaScript.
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
    dialog.showModal();
    const unlockPageScroll = lockPageScroll();

    return () => {
      dialog.close();
      unlockPageScroll();
      opener?.focus();
    };
  }, [open]);

  return (
    <LazyMotion features={loadSheetMotion} strict>
      <MotionConfig reducedMotion="user">
        <dialog
          ref={dialogRef}
          aria-labelledby={titleId}
          // Esc: ask the parent to close instead of letting the browser hide the
          // dialog at once, so the slide down can play.
          onCancel={(event) => {
            event.preventDefault();
            onClose();
          }}
          onClose={() => {
            // The "close" event is queued, so it can arrive after the dialog was
            // opened again (Strict Mode's double effect in development closes
            // and reopens it). Only a dialog that is still closed was really
            // closed, for example by a second Esc the browser didn't let us
            // cancel.
            if (open && !dialogRef.current?.open) onClose();
          }}
          // The dialog fills the screen; a click that lands on it (not on the
          // panel) is a click on the backdrop.
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          // overflow-clip: dialogs are `overflow: auto` by default. While the
          // panel slides it sticks out below the screen, which gave the dialog
          // a scrollbar, and showModal() focusing the Close button scrolled the
          // dialog to it, so the panel jumped up instead of sliding. `clip`
          // (unlike `hidden`) can't be scrolled at all, not even by focus.
          className="inset-0 m-0 h-full max-h-none w-full max-w-none overflow-clip bg-transparent p-0 backdrop:bg-transparent"
        >
          <m.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: ENTER }}
            exit={{ opacity: 0, transition: EXIT }}
            className="absolute inset-0 bg-black/40"
          />
          <m.div
            initial={{ y: "100%" }}
            animate={{ y: 0, transition: ENTER }}
            exit={{ y: "100%", transition: EXIT }}
            // From md: centred and no wider than max-w-3xl (768px), so it doesn't
            // stretch across a wide screen.
            className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-card bg-card text-ink shadow-sheet md:mx-auto md:max-w-3xl"
          >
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
          </m.div>
        </dialog>
      </MotionConfig>
    </LazyMotion>
  );
}

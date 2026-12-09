import { useEffect, useRef } from "react";

import { X } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  filterToggled,
  fresherOnlyChanged,
  selectFilters,
  selectFresherOnly,
} from "@/store/slices/jobFeedSlice";

interface Bubble {
  id: string;
  label: string;
  /** The cross button's accessible name. */
  removeLabel: string;
  remove: () => void;
}

/**
 * The applied filters as removable bubbles, in a row below the search and
 * Filters button (DESIGN.md Section 5.4): "Fresher only" when on, then each
 * city, role and experience value. Removing one applies at once. The bubbles wrap
 * onto more lines when they don't fit.
 */
export function ActiveFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);
  const fresherOnly = useAppSelector(selectFresherOnly);

  const bubbles: Bubble[] = [
    ...(fresherOnly
      ? [
          {
            id: "fresher-only",
            label: "Fresher only",
            removeLabel: "Remove filter: Fresher only",
            remove: () => dispatch(fresherOnlyChanged(false)),
          },
        ]
      : []),
    ...filters.city.map((value) => ({
      id: `city:${value}`,
      label: value,
      removeLabel: `Remove city filter: ${value}`,
      remove: () => dispatch(filterToggled({ key: "city", value })),
    })),
    ...filters.role.map((value) => ({
      id: `role:${value}`,
      label: value,
      removeLabel: `Remove role filter: ${value}`,
      remove: () => dispatch(filterToggled({ key: "role", value })),
    })),
    ...filters.experience.map((value) => ({
      id: `experience:${value}`,
      label: value,
      removeLabel: `Remove experience filter: ${value}`,
      remove: () => dispatch(filterToggled({ key: "experience", value })),
    })),
  ];

  // After a removal, focus the bubble that took its place (or the one
  // before it), so keyboard users aren't sent back to the top of the page.
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const focusIndexRef = useRef<number | null>(null);
  useEffect(() => {
    const index = focusIndexRef.current;
    if (index === null) return;
    focusIndexRef.current = null;
    const buttons = buttonsRef.current.slice(0, bubbles.length);
    (buttons[index] ?? buttons.at(-1))?.focus();
  });

  if (bubbles.length === 0) return null;

  return (
    <ul
      aria-label="Active filters"
      className="flex flex-wrap gap-2 pb-3 md:pb-4"
    >
      {bubbles.map(({ id, label, removeLabel, remove }, index) => (
        <li
          key={id}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-primary-tint pr-1 pl-3 text-label font-medium whitespace-nowrap text-primary-tint-text"
        >
          {label}
          <button
            ref={(el) => {
              buttonsRef.current[index] = el;
            }}
            type="button"
            aria-label={removeLabel}
            onClick={() => {
              remove();
              focusIndexRef.current = index;
            }}
            className="flex size-6 items-center justify-center rounded-full hover:bg-danger-tint hover:text-danger motion-safe:transition-colors motion-safe:duration-150"
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={2} />
          </button>
        </li>
      ))}
    </ul>
  );
}

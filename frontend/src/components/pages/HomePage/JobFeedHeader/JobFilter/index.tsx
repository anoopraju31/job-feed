import { useState } from "react";

import { AnimatePresence } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CITY_OPTIONS, EXPERIENCE_OPTIONS } from "@/lib/filterOptions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  filtersCleared,
  fresherOnlyChanged,
  selectActiveFilterCount,
  selectFresherOnly,
} from "@/store/slices/jobFeedSlice";

import { FilterPopover } from "./FilterPopover";
import { FilterSheet } from "./FilterSheet";

/** Matches Tailwind's `md` breakpoint. */
const DESKTOP_QUERY = "(min-width: 48rem)";

/**
 * The filter controls (DESIGN.md Section 5.4): a Filters button and sheet on
 * mobile, City and Experience popover chips from `md`.
 *
 * Which one shows is decided by CSS (`md:hidden` / `hidden md:flex`), so the
 * first paint is already right. Choosing in JavaScript would show the mobile
 * button on desktop until hydration, since the server can't know the width.
 */
export function JobFilter() {
  const dispatch = useAppDispatch();
  const activeCount = useAppSelector(selectActiveFilterCount);
  const fresherOnly = useAppSelector(selectFresherOnly);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [isSheetOpen, setSheetOpen] = useState(false);

  // The window grew past `md` with the sheet open: close it (its draft is
  // discarded, as with any other close). Applied filters are kept.
  if (isDesktop && isSheetOpen) setSheetOpen(false);

  return (
    <>
      <Button
        variant="secondary"
        aria-label={
          activeCount > 0 ? `Filters, ${activeCount} active` : undefined
        }
        aria-haspopup="dialog"
        onClick={() => setSheetOpen(true)}
        // Icon only: a 48px square, same height as the search box.
        className="relative size-12 shrink-0 px-0 md:hidden"
      >
        <SlidersHorizontal
          aria-hidden="true"
          className="size-5"
          strokeWidth={1.5}
        />
        <span className="sr-only">Filters</span>
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-label text-on-primary tabular-nums"
          >
            {activeCount}
          </span>
        )}
      </Button>
      {/* Keeps the sheet mounted while it slides down. A new sheet, with a
          fresh draft, is mounted on each open. */}
      <AnimatePresence>
        {isSheetOpen && <FilterSheet onClose={() => setSheetOpen(false)} />}
      </AnimatePresence>

      <div className="hidden shrink-0 items-center gap-2 md:flex">
        <Switch
          label="Fresher only"
          checked={fresherOnly}
          onCheckedChange={(checked) => dispatch(fresherOnlyChanged(checked))}
          className="mr-2"
        />
        <FilterPopover filterKey="city" label="City" options={CITY_OPTIONS} />
        <FilterPopover
          filterKey="experience"
          label="Experience"
          options={EXPERIENCE_OPTIONS}
          align="end"
        />
        {activeCount > 0 && (
          <Button
            variant="text"
            onClick={() => dispatch(filtersCleared())}
            className="px-2"
          >
            Clear all
          </Button>
        )}
      </div>
    </>
  );
}

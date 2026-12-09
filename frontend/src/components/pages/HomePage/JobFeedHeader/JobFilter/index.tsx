import { useEffect, useState } from "react";

import { AnimatePresence } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { loadSheetMotion } from "@/components/ui/Sheet";
import { useAppSelector } from "@/store/hooks";
import { selectActiveFilterCount } from "@/store/slices/jobFeedSlice";

import { FilterSheet } from "./FilterSheet";

/**
 * The filter controls (DESIGN.md Section 5.4): a Filters button that opens
 * the filter sheet, at every width.
 */
export function JobFilter() {
  const activeCount = useAppSelector(selectActiveFilterCount);
  const [isSheetOpen, setSheetOpen] = useState(false);

  // Fetch the sheet's animation code once the page is up, so it's ready
  // before the first open but not part of the first JavaScript.
  useEffect(() => {
    void loadSheetMotion();
  }, []);

  return (
    <>
      <Button
        variant="secondary"
        aria-label={
          activeCount > 0 ? `Filters, ${activeCount} active` : undefined
        }
        aria-haspopup="dialog"
        onClick={() => setSheetOpen(true)}
        // Icon only: a square the same height as the search box.
        className="relative size-12 shrink-0 px-0 md:size-11"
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
    </>
  );
}

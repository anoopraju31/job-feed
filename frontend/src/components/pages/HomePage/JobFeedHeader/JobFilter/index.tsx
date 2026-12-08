import { useState } from "react";

import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { useAppSelector } from "@/store/hooks";
import { selectActiveFilterCount } from "@/store/slices/jobFeedSlice";

import { FilterSheet } from "./FilterSheet";

/**
 * The filter controls (DESIGN.md Section 5.4). For now the mobile version on
 * every screen size; the ≥ md popover chips come in P1-S21.
 */
export function JobFilter() {
  const activeCount = useAppSelector(selectActiveFilterCount);
  const [isSheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        aria-label={
          activeCount > 0 ? `Filters, ${activeCount} active` : undefined
        }
        aria-haspopup="dialog"
        onClick={() => setSheetOpen(true)}
        className="shrink-0"
      >
        <SlidersHorizontal
          aria-hidden="true"
          className="size-5"
          strokeWidth={1.5}
        />
        Filters
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-label text-on-primary tabular-nums"
          >
            {activeCount}
          </span>
        )}
      </Button>
      {isSheetOpen && <FilterSheet onClose={() => setSheetOpen(false)} />}
    </>
  );
}

import { useState } from "react";

import { CheckboxList } from "@/components/pages/HomePage/JobFeedHeader/JobFilter/CheckboxList";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { CITY_OPTIONS, EXPERIENCE_OPTIONS } from "@/lib/filterOptions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  filtersApplied,
  selectFilters,
  type FilterKey,
  type JobFeedFilters,
} from "@/store/slices/jobFeedSlice";

export interface FilterSheetProps {
  onClose: () => void;
}

function toggle(values: string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];
}

/**
 * The mobile filter sheet (DESIGN.md Section 5.4). Choices are a draft that
 * starts from the applied filters; "Show jobs" applies it, closing discards
 * it. Mounted only while open, so every opening starts a fresh draft.
 */
export function FilterSheet({ onClose }: FilterSheetProps) {
  const dispatch = useAppDispatch();
  const applied = useAppSelector(selectFilters);
  const [draft, setDraft] = useState<JobFeedFilters>(applied);

  const toggleDraft = (key: FilterKey, value: string) =>
    setDraft((current) => ({ ...current, [key]: toggle(current[key], value) }));

  const hasDraft = draft.city.length + draft.experience.length > 0;

  return (
    <Sheet
      open
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex items-center gap-3">
          <Button
            variant="text"
            disabled={!hasDraft}
            onClick={() => setDraft({ city: [], experience: [] })}
          >
            Clear all
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              dispatch(filtersApplied(draft));
              onClose();
            }}
          >
            Show jobs
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6 pt-2">
        <CheckboxList
          legend="City"
          options={CITY_OPTIONS}
          selected={draft.city}
          onToggle={(value) => toggleDraft("city", value)}
        />
        <fieldset>
          <legend className="mb-3 text-small font-medium text-ink">
            Experience
          </legend>
          <div className="flex flex-wrap gap-2">
            {EXPERIENCE_OPTIONS.map((option) => (
              <Chip
                key={option}
                pressed={draft.experience.includes(option)}
                onClick={() => toggleDraft("experience", option)}
              >
                {option}
              </Chip>
            ))}
          </div>
        </fieldset>
      </div>
    </Sheet>
  );
}

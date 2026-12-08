import { CheckboxList } from "@/components/pages/HomePage/JobFeedHeader/JobFilter/CheckboxList";
import { Popover } from "@/components/ui/Popover";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  filterToggled,
  selectFilters,
  type FilterKey,
} from "@/store/slices/jobFeedSlice";

export interface FilterPopoverProps {
  filterKey: FilterKey;
  /** The group's name, for example "City". */
  label: string;
  options: readonly string[];
  /** Which edge of the chip the panel lines up with. */
  align?: "start" | "end";
}

/**
 * One desktop filter chip and its popover (DESIGN.md Section 5.4, ≥ md).
 * Each choice applies straight away, since the results are visible behind it.
 */
export function FilterPopover({
  filterKey,
  label,
  options,
  align = "start",
}: FilterPopoverProps) {
  const dispatch = useAppDispatch();
  const selected = useAppSelector(selectFilters)[filterKey];
  const count = selected.length;

  return (
    <Popover
      align={align}
      label={
        <>
          {label}
          {count > 0 && <span className="tabular-nums">· {count}</span>}
        </>
      }
      triggerAriaLabel={count > 0 ? `${label}, ${count} active` : label}
      triggerClassName={cn(
        count > 0 &&
          "bg-primary-tint text-primary-tint-text hover:text-primary-tint-text",
      )}
    >
      <div className="px-2">
        <CheckboxList
          legend={label}
          hideLegend
          options={options}
          selected={selected}
          onToggle={(value) =>
            dispatch(filterToggled({ key: filterKey, value }))
          }
        />
      </div>
    </Popover>
  );
}

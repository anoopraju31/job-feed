import { useId, useState } from "react";

/** Above this many options, a search box narrows the list (AC-4.8). */
export const SEARCH_THRESHOLD = 8;

export interface CheckboxListProps {
  /** The group's name, for example "City". Used for the legend and search label. */
  legend: string;
  options: readonly string[];
  selected: readonly string[];
  onToggle: (value: string) => void;
  /** Keeps the legend for screen readers only, when a visible label is already nearby. */
  hideLegend?: boolean;
}

/** A multi-select list of 48px checkbox rows (DESIGN.md Section 5.4). */
export function CheckboxList({
  legend,
  options,
  selected,
  onToggle,
  hideLegend = false,
}: CheckboxListProps) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const showSearch = options.length > SEARCH_THRESHOLD;
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? options.filter((option) => option.toLowerCase().includes(needle))
    : options;

  return (
    <fieldset>
      <legend
        className={
          hideLegend ? "sr-only" : "mb-2 text-small font-medium text-ink"
        }
      >
        {legend}
      </legend>
      {showSearch && (
        <div className="mb-2">
          <label htmlFor={searchId} className="sr-only">
            Search {legend.toLowerCase()}
          </label>
          <input
            id={searchId}
            type="search"
            autoComplete="off"
            placeholder={`Search ${legend.toLowerCase()}`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 w-full rounded-button border border-border-strong bg-card px-3 text-input text-ink placeholder:text-muted focus-visible:border-primary"
          />
        </div>
      )}
      <ul role="list">
        {visible.map((option) => (
          <li key={option} className="border-b border-border last:border-b-0">
            <label className="flex h-12 cursor-pointer items-center gap-3 text-body">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => onToggle(option)}
                className="size-5 shrink-0 accent-primary"
              />
              {option}
            </label>
          </li>
        ))}
      </ul>
      {visible.length === 0 && (
        <p className="py-3 text-small text-muted">
          No {legend.toLowerCase()} matches &ldquo;{query.trim()}&rdquo;.
        </p>
      )}
    </fieldset>
  );
}

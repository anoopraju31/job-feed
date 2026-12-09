import { useId, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/Button";
import { MAX_CUSTOM_LENGTH } from "@/lib/filterOptions";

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
  /**
   * Lets the user type values that aren't in `options`, for example a city
   * missing from the list. Several can be added at once, separated by commas.
   *
   * The list then has three parts: the add box, fixed at the top (it also
   * narrows the options as you type); the selected values; and the options
   * not selected. Checking an option moves it up to the selected list, and
   * unchecking a selected option puts it back. An unchecked custom value
   * is simply removed.
   */
  allowCustom?: boolean;
}

const lower = (value: string) => value.toLowerCase();
const sameValue = (a: string) => (b: string) => lower(a) === lower(b);

/** Values typed by the user: split on commas, trimmed, blanks dropped. */
function parseCustom(text: string): string[] {
  return text
    .split(",")
    .map((v) => v.trim().replace(/\s+/g, " "))
    .filter((v) => v.length > 0 && v.length <= MAX_CUSTOM_LENGTH);
}

const inputClasses =
  "h-11 rounded-button border border-border-strong bg-card px-3 text-input text-ink placeholder:text-muted focus-visible:border-primary";

interface RowsProps {
  values: readonly string[];
  isChecked: (value: string) => boolean;
  onToggle: (value: string) => void;
  "aria-label"?: string;
}

function CheckboxRows({ values, isChecked, onToggle, ...rest }: RowsProps) {
  return (
    <ul role="list" {...rest}>
      {values.map((value) => (
        <li key={value} className="border-b border-border last:border-b-0">
          <label className="flex h-12 cursor-pointer items-center gap-3 text-body">
            <input
              type="checkbox"
              checked={isChecked(value)}
              onChange={() => onToggle(value)}
              className="size-5 shrink-0 accent-primary"
            />
            {value}
          </label>
        </li>
      ))}
    </ul>
  );
}

/** A multi-select list of 48px checkbox rows (DESIGN.md Section 5.4). */
export function CheckboxList(props: CheckboxListProps) {
  return props.allowCustom ? (
    <CustomCheckboxList {...props} />
  ) : (
    <PlainCheckboxList {...props} />
  );
}

function Legend({ legend, hidden }: { legend: string; hidden: boolean }) {
  return (
    <legend
      className={hidden ? "sr-only" : "mb-2 text-small font-medium text-ink"}
    >
      {legend}
    </legend>
  );
}

/** Options checked in place, with a search box when there are many. */
function PlainCheckboxList({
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
    <fieldset className="min-w-0">
      <Legend legend={legend} hidden={hideLegend} />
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
            className={`${inputClasses} w-full`}
          />
        </div>
      )}
      <CheckboxRows
        values={visible}
        isChecked={(option) => selected.includes(option)}
        onToggle={onToggle}
      />
      {visible.length === 0 && (
        <p className="py-3 text-small text-muted">
          No {legend.toLowerCase()} matches &ldquo;{query.trim()}&rdquo;.
        </p>
      )}
    </fieldset>
  );
}

/** Add box on top, then the selected values, then the remaining options. */
function CustomCheckboxList({
  legend,
  options,
  selected,
  onToggle,
  hideLegend = false,
}: CheckboxListProps) {
  const inputId = useId();
  const name = legend.toLowerCase();
  const [text, setText] = useState("");

  const isSelected = (value: string) => selected.some(sameValue(value));
  // Only the given options, in their own order, so an unchecked option
  // returns to its place. A removed custom value is gone.
  const unselected = options.filter((v) => !isSelected(v));

  // Narrow the options by what is being typed (the part after the last comma).
  const typed = text.split(",").at(-1)?.trim() ?? "";
  const needle = lower(typed);
  const visible = needle
    ? unselected.filter((v) => lower(v).includes(needle))
    : unselected;

  const add = () => {
    const chosen = new Set(selected.map(lower));
    for (const value of parseCustom(text)) {
      // Typing "pune" picks the existing "Pune" rather than a second one.
      const canonical = unselected.find(sameValue(value)) ?? value;
      if (chosen.has(lower(canonical))) continue;
      chosen.add(lower(canonical));
      onToggle(canonical);
    }
    setText("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      add();
    }
  };

  return (
    // min-w-0: a fieldset is min-content wide by default, which would push
    // the Add button out of a narrow panel.
    <fieldset className="min-w-0">
      {/* The legend names the group for screen readers. A <legend> can't be
          sticky (it is laid out on the fieldset's border), so a copy shown
          inside the sticky header keeps the group's name above the add box
          while its options scroll under them. */}
      <Legend legend={legend} hidden />
      <div className="sticky top-0 z-10 bg-card pb-2">
        {!hideLegend && (
          <p
            aria-hidden="true"
            className="mb-2 text-small font-medium text-ink"
          >
            {legend}
          </p>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor={inputId} className="sr-only">
            Add {name}
          </label>
          <input
            id={inputId}
            type="text"
            autoComplete="off"
            maxLength={MAX_CUSTOM_LENGTH * 5}
            placeholder={`Search or add a ${name}`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            className={`${inputClasses} min-w-0 flex-1`}
          />
          <Button
            variant="secondary"
            disabled={parseCustom(text).length === 0}
            onClick={add}
            // "Add city", "Add role": the sheet has one per group.
            aria-label={`Add ${name}`}
            className="h-11 shrink-0"
          >
            Add
          </Button>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="mb-2 border-b border-border-strong pb-1">
          <p
            className="pt-1 text-label font-medium text-muted"
            aria-hidden="true"
          >
            Selected
          </p>
          <CheckboxRows
            aria-label={`Selected ${name}`}
            values={selected}
            isChecked={() => true}
            onToggle={onToggle}
          />
        </div>
      )}

      {visible.length > 0 && (
        <>
          <p
            className="pt-1 text-label font-medium text-muted"
            aria-hidden="true"
          >
            Popular
          </p>
          <CheckboxRows
            aria-label={`Popular ${name}`}
            values={visible}
            isChecked={() => false}
            onToggle={onToggle}
          />
        </>
      )}
      {visible.length === 0 && needle && (
        <p className="py-3 text-small text-muted">
          No {name} matches &ldquo;{typed}&rdquo;. Press Enter to add it.
        </p>
      )}
    </fieldset>
  );
}

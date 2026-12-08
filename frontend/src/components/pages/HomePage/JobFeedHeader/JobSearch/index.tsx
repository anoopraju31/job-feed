import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { Search, X } from "lucide-react";

import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useAppDispatch } from "@/store/hooks";
import { searchChanged } from "@/store/slices/jobFeedSlice";

/** How long typing must pause before the search runs (AC-3.1). */
export const SEARCH_DEBOUNCE_MS = 300;

/**
 * The search box (DESIGN.md Section 5.3). Keeps what's typed locally and
 * sends it to the store 300ms after typing stops. Enter and the clear button
 * apply straight away. The store trims the text, so spaces alone are no search.
 */
export function JobSearch() {
  const dispatch = useAppDispatch();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const debouncedText = useDebouncedValue(text, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    // Only when the debounced value is still what's in the box. Otherwise a
    // late debounce could undo a newer Enter or clear.
    if (debouncedText === text) dispatch(searchChanged(debouncedText));
  }, [dispatch, debouncedText, text]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dispatch(searchChanged(text));
  }

  function handleClear() {
    setText("");
    dispatch(searchChanged(""));
    inputRef.current?.focus();
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <label htmlFor={inputId} className="sr-only">
        Search jobs
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
        strokeWidth={1.5}
      />
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Search title or company"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-12 w-full rounded-button border border-border-strong bg-card pr-11 pl-10 text-input text-ink placeholder:text-muted focus-visible:border-primary md:h-11 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {text !== "" && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-button text-muted hover:text-ink motion-safe:transition-colors motion-safe:duration-150"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      )}
    </form>
  );
}

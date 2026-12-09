import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { Search, X } from "lucide-react";

import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { searchChanged, selectSearch } from "@/store/slices/jobFeedSlice";

/** How long typing must pause before the search runs (AC-3.1). */
export const SEARCH_DEBOUNCE_MS = 300;

/**
 * The search box (DESIGN.md Section 5.3). Keeps what's typed locally and
 * sends it to the store 300ms after typing stops. Enter and the clear button
 * apply straight away. The store trims the text, so spaces alone are no search.
 */
export function JobSearch() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const committedSearch = useAppSelector(selectSearch);
  // Starts from the committed search, so mounting never overwrites it.
  const [text, setTextState] = useState(committedSearch);
  const debouncedText = useDebouncedValue(text, SEARCH_DEBOUNCE_MS);

  // What's in the box right now, updated in the event handlers. The effect
  // below can run after a newer Enter or clear has been handled (React may
  // run it late, with the values of an older render), so it checks this
  // rather than `text` from its own render.
  const latestTextRef = useRef(text);
  function setText(next: string) {
    latestTextRef.current = next;
    setTextState(next);
  }

  // The last search this box sent, as the store keeps it (trimmed). A
  // committed search that differs came from elsewhere, such as the
  // empty state's "Clear search & filters", and replaces what's typed.
  const lastSentRef = useRef(committedSearch);
  const send = useCallback(
    (value: string) => {
      lastSentRef.current = value.trim();
      dispatch(searchChanged(value));
    },
    [dispatch],
  );

  useEffect(() => {
    if (committedSearch !== lastSentRef.current) {
      lastSentRef.current = committedSearch;
      setText(committedSearch);
    }
  }, [committedSearch]);

  useEffect(() => {
    if (debouncedText !== latestTextRef.current) return;
    // The search was changed from outside (a reset) since this box last sent
    // one, and the effect above hasn't replaced the text yet: React can run
    // this effect, from an older render, after the reset was dispatched.
    // Sending now would undo the reset.
    if (store.getState().jobFeed.search !== lastSentRef.current) return;
    send(debouncedText);
  }, [send, store, debouncedText]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(text);
  }

  function handleClear() {
    setText("");
    send("");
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

import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether `query` matches, for example `useMediaQuery("(min-width: 48rem)")`.
 * SSR-safe: the server and the first client render return false (mobile
 * first), then the real value takes over after hydration.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

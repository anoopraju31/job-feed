"use client";

import { useEffect, useState } from "react";

import type { ReactNode } from "react";

/**
 * True only in `next dev` with NEXT_PUBLIC_API_MOCKING=enabled.
 *
 * Next.js inlines both values at build time. The check is written out in
 * full (not through a variable or state) wherever it guards the MSW import,
 * so the bundler can see it is `false` in production and leave MSW out of
 * the build entirely.
 */
const API_MOCKING =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_MOCKING === "enabled";

/**
 * When mocking is on, starts the MSW browser worker before rendering
 * children, so the first jobs request is already answered by MSW.
 */
export function MockProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!API_MOCKING);

  useEffect(() => {
    if (
      process.env.NODE_ENV === "development" &&
      process.env.NEXT_PUBLIC_API_MOCKING === "enabled"
    ) {
      let cancelled = false;

      import("@/mocks/workerEntry")
        .then(({ worker }) =>
          // Next.js' own requests (pages, chunks, HMR) have no handler: let them through.
          worker.start({ onUnhandledFrame: "bypass" }),
        )
        .catch((error: unknown) => {
          console.error(
            "[MSW] Could not start the mock worker. Requests will go to the real API.",
            error,
          );
        })
        .finally(() => {
          if (!cancelled) setReady(true);
        });

      return () => {
        cancelled = true;
      };
    }
  }, []);

  return ready ? children : null;
}

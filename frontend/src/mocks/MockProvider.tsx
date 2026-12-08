"use client";

import { setMockingReady } from "./mockingReady";

import type { ReactNode } from "react";

/*
 * Starts the MSW worker in `next dev` with NEXT_PUBLIC_API_MOCKING=enabled.
 *
 * It starts when this module loads in the browser, once per page load, not
 * in an effect: React's Strict Mode runs effects twice in development, and a
 * second `worker.start()` throws. Requests wait for the start through
 * `waitForMocking()` (see ./mockingReady.ts), so the page itself is always
 * rendered (Next.js validates every segment for instant navigation and
 * reports one that a provider leaves out).
 *
 * The check is written out in full: Next.js inlines both values at build
 * time, so the bundler can see it is false in production and leave MSW out
 * of the build entirely. Don't move it into a variable.
 */
if (
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_MOCKING === "enabled" &&
  typeof window !== "undefined"
) {
  setMockingReady(
    import("@/mocks/workerEntry")
      // Next.js' own requests (pages, chunks, HMR) have no handler: let them through.
      .then(({ worker }) => worker.start({ onUnhandledFrame: "bypass" }))
      .then(
        () => undefined,
        (error: unknown) => {
          console.error(
            "[MSW] Could not start the mock worker. Requests will go to the real API.",
            error,
          );
        },
      ),
  );
}

/** Rendered by the root layout so this module (and the worker start) loads. */
export function MockProvider({ children }: { children: ReactNode }) {
  return children;
}

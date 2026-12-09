// A gate between API mocking and the first request (ARCHITECTURE.md 9.5).
// MockProvider sets it when it starts the MSW worker; the jobs API waits for
// it before each request, so the first request is already answered by MSW.
// Without mocking it is resolved from the start. It imports nothing from
// MSW, so it costs nothing in production.

let ready: Promise<void> = Promise.resolve();

/** Resolves when mocking is ready, or at once when mocking is off. */
export function waitForMocking(): Promise<void> {
  return ready;
}

/** Called once by MockProvider with the worker's start-up. */
export function setMockingReady(promise: Promise<void>): void {
  ready = promise;
}

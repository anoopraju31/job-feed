import type { SetupWorker } from "msw/browser";

// Server-side stand-in for ./browser.ts. `msw/browser` can't be resolved for
// the server bundle, so next.config.ts aliases this module to ./browser.ts for
// browser builds only (turbopack.resolveAlias, `browser` condition). This file
// is never run: MockProvider imports it inside an effect, which only runs in
// the browser.
export const worker: Pick<SetupWorker, "start"> = {
  start: () =>
    Promise.reject(new Error("The MSW worker only runs in the browser.")),
};

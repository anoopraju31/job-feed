import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterAll, afterEach, beforeAll } from "vitest";

import { server } from "@/mocks/server";

import { installDialogShim } from "./dialog";
import { installMatchMediaDefault } from "./matchMedia";

installDialogShim();
installMatchMediaDefault();

// Framer Motion animations finish at once in tests; the slide itself is
// checked in a real browser (e2e).
MotionGlobalConfig.skipAnimations = true;

// Tests never reach the real backend (ARCHITECTURE.md Section 10).
// "error" makes an unmocked request reject and prints its method and URL.
// The app's data layer catches fetch errors and shows an error state instead
// of throwing, so unhandled requests are also recorded and fail the test
// that made them in afterEach.
const unhandledRequests: string[] = [];

server.events.on("request:unhandled", ({ request }) => {
  unhandledRequests.push(`${request.method} ${request.url}`);
});

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  // HomePage keeps search and filters in the URL; each test starts at "/".
  window.history.replaceState(null, "", "/");
  // Filters are also saved in local storage; each test starts without any.
  window.localStorage.clear();
  server.resetHandlers();

  if (unhandledRequests.length > 0) {
    const list = unhandledRequests.splice(0).join("\n  ");
    throw new Error(
      `Request(s) without an MSW handler:\n  ${list}\nAdd a handler with server.use(...) or in src/mocks/handlers.ts.`,
    );
  }
});

afterAll(() => server.close());

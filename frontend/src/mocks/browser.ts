import { setupWorker } from "msw/browser";

import { handlers } from "./handlers";

// MSW worker for development without the backend (ARCHITECTURE.md Section 9.5).
// Only loaded through a dynamic import in MockProvider, never in production.
export const worker = setupWorker(...handlers);

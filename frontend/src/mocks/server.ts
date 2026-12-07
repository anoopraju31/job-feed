import { setupServer } from "msw/node";

import { handlers } from "./handlers";

// MSW server for Vitest. Tests only: never imported by app code.
export const server = setupServer(...handlers);

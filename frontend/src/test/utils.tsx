import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { ReactElement } from "react";

/**
 * Renders a component for a test and sets up `user` for interactions.
 * The Redux store is added here in P1-S07 (`renderWithStore`).
 */
export function renderUi(ui: ReactElement, options?: RenderOptions) {
  return { user: userEvent.setup(), ...render(ui, options) };
}

export * from "@testing-library/react";

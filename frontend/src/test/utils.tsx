import { render, renderHook, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";

import { makeStore, type AppStore, type RootState } from "@/store";

import type { ReactElement, ReactNode } from "react";

/** Renders a component without a store and sets up `user` for interactions. */
export function renderUi(ui: ReactElement, options?: RenderOptions) {
  return { user: userEvent.setup(), ...render(ui, options) };
}

interface RenderWithStoreOptions extends Omit<RenderOptions, "wrapper"> {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
}

/** Renders a component inside a real Redux store. Returns the store for assertions. */
export function renderWithStore(
  ui: ReactElement,
  {
    preloadedState,
    store = makeStore(preloadedState),
    ...options
  }: RenderWithStoreOptions = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <Provider store={store}>{children}</Provider>;
  }
  return {
    store,
    user: userEvent.setup(),
    ...render(ui, { wrapper: Wrapper, ...options }),
  };
}

/** Runs a hook inside a real Redux store. Returns the store for assertions. */
export function renderHookWithStore<Result, Props>(
  hook: (props: Props) => Result,
  {
    preloadedState,
    store = makeStore(preloadedState),
  }: { preloadedState?: Partial<RootState>; store?: AppStore } = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <Provider store={store}>{children}</Provider>;
  }
  return { store, ...renderHook(hook, { wrapper: Wrapper }) };
}

export * from "@testing-library/react";

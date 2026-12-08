"use client";

import { useState } from "react";

import { Provider } from "react-redux";

import { makeStore } from "./index";

import type { ReactNode } from "react";

/** Creates one store per provider instance (per request on the server, once in the browser). */
export function StoreProvider({ children }: { children: ReactNode }) {
  // Lazy initial state: makeStore runs only on the first render.
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}

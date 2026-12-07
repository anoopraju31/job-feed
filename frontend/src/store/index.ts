import { combineReducers, configureStore } from "@reduxjs/toolkit";

import jobFeedReducer from "./slices/jobFeedSlice";

const rootReducer = combineReducers({
  jobFeed: jobFeedReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/**
 * Creates a new store. Never a module-level singleton: on the server one
 * module instance serves many users (ARCHITECTURE.md Section 5.1).
 */
export const makeStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
  });

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];

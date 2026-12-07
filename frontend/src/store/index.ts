import { combineReducers, configureStore } from "@reduxjs/toolkit";

import { jobsApi } from "./api/jobsApi";
import jobFeedReducer from "./slices/jobFeedSlice";

const rootReducer = combineReducers({
  jobFeed: jobFeedReducer,
  [jobsApi.reducerPath]: jobsApi.reducer,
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
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(jobsApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];

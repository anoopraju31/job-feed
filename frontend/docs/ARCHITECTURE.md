# ARCHITECTURE.md

> **Scope:** Project-wide architecture. Applies to every phase.
> **Updating this doc:** When a phase changes the structure, store or data flow, update the relevant section in that phase and add a row to the Decision log (Section 13).

---

## 1. Overview

A job board built with Next.js. Phase 1 delivers a single home page: a job feed with search, filters and infinite scroll.

```
Browser
  └─ Next.js App Router (src/app)
       └─ page.tsx  (server component, static shell)
            └─ <HomePage/>  ("use client")
                 ├─ JobFeedHeader ── dispatches search/filter → Redux slice
                 └─ JobListingsWrapper ── reads slice → RTK Query infinite query
                                              │
                                              ▼
                                   GET {NEXT_PUBLIC_API_BASE_URL}/jobs?page&limit&text&city&experience
                                              │  (cross-origin, from the browser)
                                              ▼
                                   Jobs backend (FastAPI, ../jobfeed, deployed separately)
```

The frontend is purely a client of the backend. The backend lives in the same repository (`../jobfeed`, FastAPI) but is deployed separately, and the frontend never imports its code. In tests, MSW stands in for the backend (Section 10).

---

## 2. Tech stack

| Concern                  | Choice                                                                          | Notes                                                                           |
| ------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Framework                | **Next.js 15+ (App Router)** with `src/` folder                                 | Server shell, client feed                                                       |
| Language                 | **TypeScript** (strict)                                                         | `strict: true`, `noUncheckedIndexedAccess: true`                                |
| UI                       | React 19                                                                        | Comes with Next.js 15                                                           |
| State                    | **Redux Toolkit 2.6+**, **react-redux 9+**                                      | 2.6 is the first version with RTK Query infinite queries                        |
| Data fetching            | **RTK Query** (`build.infiniteQuery`)                                           | Caching, page merging, loading and error flags                                  |
| Styling                  | **Tailwind CSS v4** (`@tailwindcss/turbopack`) + `clsx` + `tailwind-merge`      | No CSS Modules. Theme in `globals.css`, see `DESIGN.md` Section 3 and Section 8 |
| Icons                    | `lucide-react`                                                                  | See `DESIGN.md` Section 7                                                       |
| Animation                | **Framer Motion** (`framer-motion`)                                             | Bottom sheet slide up/down only; everything else is CSS transitions             |
| Unit and component tests | **Vitest 5** + React Testing Library + jsdom                                    |                                                                                 |
| API mocking in tests     | **MSW**                                                                         | Intercepts `{API_BASE_URL}/jobs` in component and end-to-end tests              |
| End-to-end tests         | **Playwright**                                                                  | Mobile viewport by default                                                      |
| Lint and format          | ESLint (`next/core-web-vitals`, `next/typescript`, `import-x/order`) + Prettier |                                                                                 |
| Package manager          | npm                                                                             |                                                                                 |

---

## 3. Folder structure

```
src/
├── app/
│   ├── fonts.ts                      # next/font setup
│   ├── globals.css                   # Tailwind import + theme tokens (DESIGN.md Section 3.7)
│   ├── layout.tsx                    # <html>, fonts, globals.css, <StoreProvider>
│   └── page.tsx                      # renders <HomePage/>
│
├── components/
│   ├── pages/
│   │   └── HomePage/
│   │       ├── index.tsx
│   │       ├── JobFeedHeader/
│   │       │   ├── index.tsx
│   │       │   ├── JobSearch/
│   │       │   │   └── index.tsx
│   │       │   ├── ActiveFilters/          # applied filters as removable bubbles
│   │       │   └── JobFilter/
│   │       │       ├── index.tsx
│   │       │       └── FilterSheet/        # filter bottom sheet
│   │       └── JobListingsWrapper/
│   │           ├── index.tsx
│   │           ├── FeedMessage/                # shared layout for empty and error states
│   │           ├── NoJobListings/
│   │           ├── JobListingsError/
│   │           ├── JobListingsLoading/
│   │           │   ├── index.tsx
│   │           │   └── SkeletonJobListingCard/
│   │           └── JobListings/
│   │               ├── index.tsx
│   │               ├── JobListingCard/
│   │               └── ListFooter/        # next-page skeletons, retry, end of list
│   │
│   └── ui/                               # shared, phase-agnostic
│       ├── Button/
│       ├── Chip/
│       ├── Switch/                        # on/off switch (Fresher only)
│       ├── Tag/
│       ├── Sheet/                        # bottom sheet; lockPageScroll.ts hides body overflow and scrollbar
│       ├── Popover/
│       ├── VisuallyHidden/
│       └── LiveRegion/                     # polite role="status" announcer
│
├── store/
│   ├── index.ts                          # makeStore, RootState, AppDispatch, AppStore
│   ├── hooks.ts                          # useAppDispatch, useAppSelector, useAppStore
│   ├── StoreProvider.tsx                 # "use client"
│   ├── api/
│   │   └── jobsApi.ts                    # RTK Query API slice
│   └── slices/
│       └── jobFeedSlice.ts               # search + filter state
│
├── hooks/
│   ├── useDebouncedValue.ts
│   ├── useInfiniteScroll.ts
│   ├── useMediaQuery.ts
│   └── useFeedUrlSync.ts                 # search + filters ↔ page URL (Section 5.4)
│
├── lib/
│   ├── cn.ts                             # clsx + tailwind-merge (DESIGN.md Section 8.2)
│   ├── formatPostedOn.ts                 # "Posted 7 days ago"
│   ├── getInitials.ts                    # "Orbit Retail" → "OR"
│   ├── combineJobPages.ts                # joins pages, de-duplicates by id (Section 6.4)
│   ├── formatJobCount.ts                 # 1248 → "1,248 jobs"
│   ├── feedUrl.ts                        # page URL ↔ { search, filters }
│   └── buildJobsQuery.ts                 # args → URLSearchParams
│
├── types/
│   └── job.ts                            # Job, JobsResponse, JobsQueryArgs
│
├── config/
│   └── env.ts                            # reads and validates NEXT_PUBLIC_API_BASE_URL
│
├── mocks/                                # tests and dev mocking; app code imports only mockingReady
│   ├── fixtures/jobs.json                # the backend's default result (fresher only, 206 jobs)
│   ├── fixtures/jobs-all.json            # its result with fresher_only=false (300 jobs)
│   ├── handlers.ts                       # MSW handlers for tests
│   ├── server.ts                         # MSW node server for Vitest
│   ├── browser.ts                        # MSW browser worker (development only)
│   ├── workerEntry.ts                    # server stub; aliased to browser.ts in browser builds
│   ├── mockingReady.ts                   # gate: requests wait until the dev worker is ready
│   └── MockProvider.tsx                  # starts the worker when NEXT_PUBLIC_API_MOCKING=enabled
│

e2e/                                      # Playwright specs (fixtures.ts: helpers, console-error check)
playwright.config.ts                      # mobile (Pixel 7) + desktop projects, own `next dev` on :3100
docs/                                     # this documentation
```

**Rules**

- A component's folder holds everything it owns: `index.tsx`, `index.test.tsx` and its child components. Styling is Tailwind classes in the `.tsx`; there are no per-component CSS files.
- A component used by more than one feature moves to `components/ui/`.
- `components/pages/` is not the Next.js Pages Router. Next.js only treats a top-level `pages/` (or `src/pages/`) as routes, so this folder is safe.
- `app/` holds routing only. Page UI lives in `components/pages/`.

---

## 4. Server and client boundary

| File                           | Type       | Why                                                        |
| ------------------------------ | ---------- | ---------------------------------------------------------- |
| `app/layout.tsx`               | Server     | Fonts, global CSS, wraps children in `StoreProvider`       |
| `app/page.tsx`                 | Server     | Static shell. Renders `<HomePage/>`                        |
| `store/StoreProvider.tsx`      | **Client** | Creates the Redux store                                    |
| `components/pages/HomePage/**` | **Client** | Uses Redux hooks, IntersectionObserver and debounced input |

`"use client"` goes on `HomePage/index.tsx` only. Its children are client components through it and don't repeat the directive.

**Phase 1 data loading is client-side.** The first page is fetched in the browser after hydration, and the page shows skeletons until it arrives. Server-side prefetching of the first page is a possible later improvement (Section 12).

---

## 5. Redux store

### 5.1 Setup for Next.js

Next.js renders on the server for many users at once, so the store must **not** be a module-level singleton. It's created per request in a client provider:

```ts
// store/index.ts
export const makeStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    preloadedState,
    reducer: {
      jobFeed: jobFeedReducer,
      [jobsApi.reducerPath]: jobsApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(jobsApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
```

```tsx
// store/StoreProvider.tsx
"use client";
export function StoreProvider({ children }: { children: React.ReactNode }) {
  // Lazy initial state: makeStore runs only on the first render.
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}
```

Components only use the typed hooks from `store/hooks.ts`, never plain `useDispatch` or `useSelector`.

### 5.2 State shape

```ts
RootState = {
  jobFeed: {
    search: string;            // committed (debounced) search text
    filters: {
      city: string[];          // [] = all cities
      experience: string[];    // [] = all levels
      role: string[];          // [] = all roles (matched against job titles)
    };
    fresherOnly: boolean;      // default false: every post
  };
  jobsApi: { /* RTK Query cache, managed by RTK */ };
}
```

**What goes where**

| Data                                             | Lives in                  | Why                                                                                        |
| ------------------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------ |
| Fetched jobs, page info, loading and error flags | RTK Query cache           | Server data. RTK handles caching and page merging                                          |
| Committed search text and applied filters        | `jobFeed` slice           | Shared by the header (writes) and the list (reads). Mirrored in the page URL (Section 5.4) |
| Text being typed in the search box               | `JobSearch` local state   | Changes on every keystroke. Only the debounced value goes to Redux                         |
| Filter choices in the open mobile sheet          | `FilterSheet` local state | A draft. Committed to Redux on "Show jobs"                                                 |
| Sheet or popover open                            | Component local state     | UI only                                                                                    |

### 5.3 `jobFeedSlice` actions

| Action               | Payload                            | Effect                                                     |
| -------------------- | ---------------------------------- | ---------------------------------------------------------- |
| `searchChanged`      | `string`                           | Sets `search` (trimmed)                                    |
| `filtersApplied`     | `{ city, experience, role }`       | Replaces `filters` (from the mobile sheet)                 |
| `filterToggled`      | `{ key, value }`                   | Adds or removes one value (active filter bubbles)          |
| `filtersCleared`     | —                                  | Resets `filters` and turns `fresherOnly` off               |
| `fresherOnlyChanged` | `boolean`                          | Sets `fresherOnly` (the "Fresher only" switch)             |
| `feedReset`          | —                                  | Resets everything to the default (empty-state button)      |
| `feedRestored`       | `{ search, filters, fresherOnly }` | Replaces all three, from the page URL (load, back/forward) |

Selectors: `selectJobsQueryArgs` (memoized with `createSelector`, so the query hook gets a stable object; it also **sorts** `city` and `experience`, see Section 6.3) and `selectActiveFilterCount`.

### 5.4 Search and filters in the URL

The page URL mirrors the `jobFeed` slice, so a link can be shared and a reload keeps the search and filters: `/?q=analyst&city=Pune&city=Remote&experience=Internship`. Redux stays the source of truth. `useFeedUrlSync` (called by `HomePage`) does the syncing; `lib/feedUrl.ts` reads and writes the query string.

- **On load:** a layout effect reads `window.location.search` and dispatches `feedRestored`, before the first paint. Each filter the URL doesn't mention (city, experience, role, fresher_only) is taken from the saved filters (see below), so the URL wins filter by filter; search comes from the URL only. Not during render: the page is prerendered without the URL (reading it in render needs `useSearchParams` and a Suspense fallback in the static shell), and the first render in the browser must match the server's. A URL with no search or filter params leaves the store as it is.
- **No wasted request:** the header and the list call the jobs query with `skip: !useFeedReady()`. `HomePage` provides `FeedReadyContext`, false until the URL has been read, so the first request already has the URL's search and filters. Components rendered on their own (tests) get the default, true.
- **On change:** the committed search (debounced) and applied filters are written with `history.replaceState`, which Next.js integrates with its router. Replace, not push, so typing doesn't fill the history. Other query params (such as the mock API's `__fail`) are kept; empty values are left out and filters are sorted, so the default feed is `/` and the same filters always give the same URL.
- **Back and forward:** `popstate` restores the state from the URL alone (saved filters are not merged in), so going back to a page without filters shows it without them.
- **Saved filters:** `lib/feedStorage.ts` keeps the applied filters in `localStorage` under `jobFeed.filters`, as a query string (`city=Pune&role=Data+Analyst&fresher_only=true`), so they come back on a visit to `/`. Written on every change together with the URL; removed at the default filters. Read back through `parseFeedUrl`, so it is validated like a URL. Blocked or full storage is ignored.
- **Validation:** experience values not in `lib/filterOptions.ts` are dropped when reading the URL; cities and roles are free text (blank, over-long and case-duplicate values are dropped).
- **Fresher only:** written as `fresher_only=true` only when on; anything else (or nothing) reads as off.

---

## 6. Data fetching (RTK Query)

### 6.1 Types

```ts
// types/job.ts
export interface Job {
  id: string; // "J051"
  title: string;
  company: string;
  city: string;
  experience: string; // narrowed to a union once the values are confirmed
  posted_on: string; // ISO date "YYYY-MM-DD"
  url: string;
}

export interface JobsResponse {
  jobs: Job[];
  total_jobs: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface JobsQueryArgs {
  q: string;
  city: string[];
  experience: string[];
  role: string[];
  fresherOnly?: boolean;
}
```

API field names stay snake_case to match the API exactly. They're not converted to camelCase, so there's no mapping layer to maintain.

### 6.2 API slice

The feed uses an **infinite query**, available from RTK 2.6. One cache entry holds every page loaded for a given search and filter combination.

```ts
// store/api/jobsApi.ts
export const PAGE_SIZE = 20;

export const jobsApi = createApi({
  reducerPath: "jobsApi",
  baseQuery: fetchBaseQuery({ baseUrl: env.apiBaseUrl, timeout: 10_000 }),
  endpoints: (build) => ({
    getJobs: build.infiniteQuery<JobsResponse, JobsQueryArgs, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
          lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
      },
      query: ({ queryArg, pageParam }) =>
        `jobs?${buildJobsQuery(queryArg, pageParam, PAGE_SIZE)}`,
      responseSchema: jobsResponseSchema, // checks every page (Section 9.4)
      catchSchemaFailure: (error) => ({
        status: "PARSING_ERROR",
        originalStatus: 200,
        data: "",
        error: error.message,
      }),
    }),
  }),
});

export const { useGetJobsInfiniteQuery } = jobsApi;
```

### 6.3 How search and filters drive fetching

1. The user types. `JobSearch` debounces for **300ms** and then dispatches `searchChanged`. Enter and the clear button dispatch straight away. A debounced value is only dispatched if it still matches what's in the input at that moment (a ref updated by the input's handlers, not the render's `text`), so a late debounce can't undo a newer Enter or clear. The input starts from the committed search, so mounting never overwrites it. It remembers the last value it sent (trimmed); a committed search that differs came from elsewhere (the empty state's `feedReset`) and replaces what's typed. Its own searches arriving never overwrite newer typing. Before sending a debounced value it also checks the store: if the search there no longer matches what the box last sent, a reset landed that the box hasn't applied yet (React can run the debounce effect from an older render after the reset), so it doesn't send.
2. `selectJobsQueryArgs` returns new args.
3. `useGetJobsInfiniteQuery(args)` sees a new cache key and fetches page 1 for those args.
4. Until page 1 arrives, the hook still returns the previous list in `data`, while `currentData` is `undefined`. The list is dimmed (`DESIGN.md` Section 5.7) instead of being replaced with skeletons.
5. Going back to an earlier search reuses its cache entry, so the list appears instantly (cache lifetime is RTK's default of 60s).

**Query string format** (`lib/buildJobsQuery.ts`):

- `page`, `limit` are always sent.
- The search (`args.q`) is sent as `text`, only when it isn't empty after trimming.
- `city` and `experience` are repeated for each value: `?city=Gurugram&city=Pune`.
- Values are trimmed, de-duplicated and sorted, so the same filters always give the same URL.
- `fresher_only=false` is sent whenever "Fresher only" is off (the app's default). When it is on, the param is left out and the backend uses its own default (`true`: posts accepting 0 or 1 years, internships included).
- **Cache key:** RTK Query builds the cache key from the args object, not the URL. So `selectJobsQueryArgs` sorts the arrays too; only then do the same filters chosen in a different order share one cache entry.

### 6.4 Combining pages

```ts
const jobs = useMemo(() => {
  const seen = new Set<string>();
  return (data?.pages ?? [])
    .flatMap((p) => p.jobs)
    .filter((j) => !seen.has(j.id) && seen.add(j.id));
}, [data]);
```

Jobs are de-duplicated by `id` (`lib/combineJobPages.ts`). With page-number pagination, a job added on the server between requests can shift items, so the same job can appear on two pages.

---

## 7. Infinite scroll

`hooks/useInfiniteScroll.ts` watches a sentinel element placed after the last card.

```ts
useInfiniteScroll({
  ref: sentinelRef,
  enabled: hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
  onLoadMore: fetchNextPage,
  rootMargin: "400px",
});
```

**Rules**

- Uses `IntersectionObserver` only, not scroll events.
- `enabled` must be false while a page is loading, so only one request is in flight at a time.
- Stops after a next-page error. The user's Retry tap restarts it, so a failing API isn't called in a loop.
- If the first page doesn't fill the screen (for example on a tall desktop), the sentinel is already visible, so the next page loads straight away. This repeats until the screen is full or there are no more pages.
- Scroll position is kept when new pages are added, because new cards are only ever added below.
- Changing the search or filters scrolls to the top of the page when the new results arrive (`JobListingsWrapper`). The query args are memoized, so a new args object means new criteria; loading more pages keeps the same args and never scrolls. The scroll is `behavior: "instant"`.

---

## 8. UI states

`JobListingsWrapper` reads the query hook and decides what to show. Child components don't fetch.

| Condition (from `useGetJobsInfiniteQuery`)                                         | Render                                                                    |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `isLoading` (first load for these args, nothing to show)                           | `JobListingsLoading` (4 skeletons)                                        |
| `isError` and no `data`                                                            | `JobListingsError` with Retry (`refetch`)                                 |
| `currentData` loaded and `jobs.length === 0`                                       | `NoJobListings` (variant depends on whether search or filters are active) |
| `data` present, `isFetching` and no `currentData` (search or filters just changed) | Previous `JobListings`, dimmed, `aria-busy`                               |
| `data` present                                                                     | `JobListings`                                                             |
| …plus `isFetchingNextPage`                                                         | `ListFooter`: 2 skeletons                                                 |
| …plus `isFetchNextPageError`                                                       | `ListFooter`: "Couldn't load more jobs" + Retry (`fetchNextPage`)         |
| …plus `!hasNextPage`                                                               | `ListFooter`: end-of-list message                                         |

The result count in the header comes from `data.pages[0].total_jobs`.

`JobListingsWrapper` also owns the feed's one live region (`DESIGN.md` Section 6). It stays mounted while the states change, so each change is announced:

| State                     | Announcement                                       |
| ------------------------- | -------------------------------------------------- |
| First load, or new search | "Loading jobs"                                     |
| Results                   | "206 jobs found"                                   |
| Empty                     | "No jobs match your search" / "No jobs posted yet" |
| First-page error          | "Something went wrong. We couldn't load jobs."     |
| Next-page error           | "Couldn't load more jobs."                         |

Loading the next page isn't announced: the message would flip on every page while scrolling.

---

## 9. Backend integration

The jobs API is a **separately deployed backend**. This repo only calls it.

### 9.1 Endpoint contract (expected)

```
GET {API_BASE_URL}/jobs?page=1&limit=20&text=product&city=Gurugram&city=Pune&experience=Internship
```

| Param          | Type                         | Backend behavior (confirmed in `jobfeed/api.py`)                                                                                                                                                             |
| -------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `page`         | int ≥ 1                      | 1-based page number                                                                                                                                                                                          |
| `limit`        | int, 1–100                   | Page size (backend default 25; the frontend always sends 20)                                                                                                                                                 |
| `text`         | string, optional             | Matches title **or** company, case-insensitive                                                                                                                                                               |
| `city`         | string, repeatable, optional | Matches any of the values. Aliases are normalized (`Gurgaon` → Gurugram)                                                                                                                                     |
| `role`         | string, repeatable, optional | Matches jobs whose title contains any value (case-insensitive): "Software Engineer" matches "Senior Software Engineer"                                                                                       |
| `experience`   | string, repeatable, optional | Matches any value. A year range ("0 - 1 years") or minimum ("10+ years") matches on the fewest years a post accepts (freshers and internships are 0); other values match the text exactly (case-insensitive) |
| `fresher_only` | bool, default `true`         | `false` sent by default (every post); left out when "Fresher only" is on                                                                                                                                     |

`q` also exists but matches titles only. It's kept unchanged for the backend's own tests, so the frontend uses `text`.

**Response:** `JobsResponse` (Section 6.1), confirmed from the sample data.

The parameter names and the multi-value format were confirmed on 2026-12-08 (Decision log #12). The frontend still keeps all knowledge of them in `lib/buildJobsQuery.ts`, so a future change touches only that file and its tests.

**Frontend expectations of the backend:**

- Results are in a stable order across pages (for example newest first, then by `id`). Otherwise jobs can be skipped or repeated while scrolling. The frontend de-duplicates by `id` (Section 6.4) but can't recover skipped jobs.
- A `page` past the last page returns `jobs: []`, not an error.
- No results returns `jobs: []`, `total_jobs: 0`, `total_pages: 0`.

### 9.2 Configuration

| Variable                   | Example                      | Required |
| -------------------------- | ---------------------------- | -------- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.example.com/v1` | Yes      |

The deployed backend, for staging and production, is `https://job-feed-8k5i.onrender.com` (decision 22). Local development uses `http://localhost:8000`.

- `src/config/env.ts` reads the variable and **throws at startup** if it's missing or isn't a valid URL, so a bad deploy fails loudly instead of showing an empty feed.
- `NEXT_PUBLIC_` variables are baked into the client bundle **at build time**, so each environment (staging, production) needs its own build, or the value must be set before `next build`.
- `.env.example` lists every variable. `.env.local` is git-ignored.

### 9.3 Cross-origin requests (CORS)

The browser calls the backend directly, which is a different origin from the frontend.

- The backend allows the origins listed in its `CORS_ALLOW_ORIGINS` environment variable (comma-separated, default `http://localhost:3000`). Each deployment must add the frontend's preview and production URLs there.
- Requests are simple `GET`s with no custom headers and no cookies, so no preflight request is needed.
- **Fallback if CORS can't be configured:** add a Next.js rewrite (`/api/:path*` → `${API_BASE_URL}/:path*`) in `next.config` and set the base URL to `/api`. Requests then go through the Next.js server, and the browser sees them as same-origin. This adds one extra network hop, so it's a fallback, not the default.

### 9.4 Errors and timeouts

| Case                                     | Handling                                                                                                                                                                                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Network failure, timeout (10s) or 5xx    | Error state (Section 8) with Retry                                                                                                                                                                                                                                           |
| 4xx                                      | Same error state. Logged to the console in development, since it usually means a contract mismatch                                                                                                                                                                           |
| Response missing `jobs` or `total_pages` | Treated as an error. `responseSchema` (a hand-written Standard Schema in `store/api/jobsResponseSchema.ts`) checks each page, and `catchSchemaFailure` turns a failure into a normal `PARSING_ERROR`, so a backend change shows the error state instead of crashing the list |

RTK Query's automatic retry is not enabled. The user retries by tapping Retry.

### 9.5 Local development

- Default: point `NEXT_PUBLIC_API_BASE_URL` at the shared dev or staging backend.
- **Offline or backend-down option:** `NEXT_PUBLIC_API_MOCKING=enabled` starts the MSW browser worker with the same handlers the tests use. It's development only and is never included in production builds.
  - **Start-up:** `MockProvider.tsx` starts the worker when its module loads in the browser, once per page load. Not in an effect: Strict Mode runs effects twice in development, and a second `worker.start()` throws. The page renders straight away (Next.js validates every segment for instant navigation and reports one a provider leaves out); instead, `jobsApi`'s base query awaits `waitForMocking()` from `mockingReady.ts`, so the first request is already answered by MSW. Without mocking that promise is resolved from the start. If the worker fails to start, the error is logged and requests go to the real API.
  - **How it stays out of production:** `MockProvider` guards the `import()` with the literal check `process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_API_MOCKING === "enabled"`. Next.js inlines both values, so the bundler drops the import in production. Don't move that check into a variable or state: the bundler can't see through them, and MSW (~300 KB) would ship.
  - **Why `workerEntry.ts`:** `msw/browser` has no server build (`"node": null` in its exports), and Turbopack resolves the import for the server bundle too. `next.config.ts` aliases `@/mocks/workerEntry` to `browser.ts` for browser builds only (`turbopack.resolveAlias`, `browser` condition); the server keeps the stub, which never runs.
- The MSW handlers support `?__fail=1` (HTTP 500) and `?__fail=next` (500 for pages after 1), so the error states can be checked by hand.

---

## 10. Testing

Tests **never** call the real backend. MSW stands in for it, using the response shape from Section 6.1.

| Level                | Tool                                             | What                                                                                                                  |
| -------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Unit                 | Vitest                                           | `lib/*` (especially `buildJobsQuery`), `jobFeedSlice` reducers and selectors, `getNextPageParam`, response type guard |
| Component            | Vitest + RTL + MSW                               | Each component's states. The feed is tested with a real store and MSW serving `fixtures/jobs.json`                    |
| End-to-end           | Playwright (Pixel 7 viewport + desktop) with MSW | Load, search, filter, scroll to the end, empty state, error and retry, dark mode, keyboard-only filters               |
| Contract smoke check | Manual, before closing each phase                | Load the app against the real staging backend and confirm search, each filter and paging to the last page             |

MSW handlers in `src/mocks/handlers.ts` implement paging, search and filters over the fixture data. They must follow the contract in Section 9.1. When the real contract is confirmed, the handlers are updated in the same commit as `buildJobsQuery`.

**End-to-end (`npm run e2e`):** Playwright starts its own `next dev` on port 3100 with `NEXT_PUBLIC_API_MOCKING=enabled`, `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` (what MSW answers) and `NEXT_DIST_DIR=.next-e2e`. The separate build folder lets it run next to a normal dev server: Next.js locks its build folder, so two `next dev` processes can't share `.next`. Locally it reuses a server already on port 3100. Every test fails on any console error or uncaught page error (AC-6.8); error-state tests list the 500 responses they expect in `expectedConsoleErrors`. Status checks are scoped to `<main>`, because the Next.js dev indicator can add its own status while compiling. Counts are worked out from `fixtures/jobs.json`; loaded jobs are read from `aria-setsize`, since the list is virtualized. Run `npx playwright install chromium` once after `npm install`.

Test helper `renderWithStore(ui, { preloadedState })` lives in `src/test/utils.tsx`. `src/test/matchMedia.ts` gives jsdom a `window.matchMedia` where nothing matches (mobile width); tests that need desktop replace it with `vi.stubGlobal`. `src/test/dialog.ts` adds `showModal()`, `close()` and Esc handling to jsdom's `<dialog>` (it has none). Like browsers, its `close` event is queued, not fired inside `close()`; the Sheet relies on that (a stale `close` after a reopen is ignored, see the Strict Mode test); focus trapping and the backdrop are real-browser only and checked by hand. `mockIntersectionObserver()` in `src/test/intersectionObserver.ts` fakes `IntersectionObserver` (jsdom has none) for infinite-scroll tests; `setVisible(true)` moves the sentinel on screen.

---

## 11. Performance

- `JobListingCard` is wrapped in `React.memo` and keyed by `job.id`.
- Page size is 20, so 206 jobs take about 11 requests.
- **The list is virtualized** (`@tanstack/react-virtual`, `useWindowVirtualizer`, P1-S16a). Only the cards on or near the screen (plus 5 above and below) are in the DOM, so DOM size and React work stay flat however many jobs are loaded.
  - Cards are measured after render (`measureElement`), because a 2-line title makes a card taller. Before measuring, a card is assumed to be 240px.
  - The list keeps its full height (`getTotalSize()`), so the infinite-scroll sentinel after it works unchanged.
  - Gaps are bottom padding on each `<li>`, so they are part of the measured height and follow the breakpoint.
  - `scrollMargin` is the list's offset from the top of the page. It's measured on mount, on resize, and whenever `document.body` changes size (a `ResizeObserver`), so a font swap or a controls row appearing above the list keeps it right. The mobile header collapse (P1-S17) is pure CSS and never changes the header's height in the page, so it doesn't move the list.
  - Accessibility: each `<li>` has `aria-setsize` and `aria-posinset`, so screen readers announce "3 of 206". The card holding keyboard focus stays rendered when it scrolls out of range (`rangeExtractor`).
  - Known limit: the browser's find-in-page only finds cards that are currently rendered.
- Job data is not virtualized: every loaded page stays in the RTK Query cache (about 0.5 KB per job). Fine up to tens of thousands of jobs; see Section 12 for very large feeds.
- Tailwind generates only the classes used in source, so the CSS bundle stays small. Class names must be written in full (no string building), see `DESIGN.md` Section 8.3.
- No layout shift: skeletons match card dimensions (`DESIGN.md` Section 5.6), and fonts load through `next/font`.

---

## 12. Out of scope for Phase 1 (possible later work)

- Server-side prefetch of page 1 so the first jobs appear without skeletons
- A job detail page (cards link out to `url` for now)
- A manual theme toggle (`DESIGN.md` Section 4)
- **Very large feeds (100,000+ jobs).** Virtualization keeps the DOM small, but loaded data still grows. The plan:
  1. Cap pages in memory with RTK Query `maxPages` (for example 10) and add `getPreviousPageParam`, so pages dropped from the top reload when scrolling back up. The virtualizer keeps space for them with estimated heights.
  2. Switch the backend to cursor (keyset) pagination: page-number paging is slow for deep pages (`OFFSET`) and shifts when jobs are added. Contract change in the backend, `buildJobsQuery` and the MSW handlers together.
  3. Cap how far a feed can scroll (for example "Showing the first 1,000 — refine your search") and lean on search and filters.

---

## 13. Decision log

| #   | Date       | Decision                                                                                                                                                     | Reason                                                                                                                                                                                                                                                                 |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 2026-12-07 | Next.js App Router with `src/`                                                                                                                               | Project requirement                                                                                                                                                                                                                                                    |
| 2   | 2026-12-07 | RTK Query **infinite query** for the feed                                                                                                                    | Built into RTK 2.6+. Handles page params, merging and per-args caching without hand-written page logic                                                                                                                                                                 |
| 3   | 2026-12-07 | Store created per request in a client `StoreProvider`                                                                                                        | A module-level store would be shared between users on the server                                                                                                                                                                                                       |
| 4   | 2026-12-07 | Search and filters in a Redux slice, not in the URL                                                                                                          | Keeps Phase 1 small. **Superseded by #20** (URL sync added)                                                                                                                                                                                                            |
| 5   | 2026-12-07 | Call the separately deployed backend directly from the browser. MSW stands in for it in tests and, optionally, offline development                           | The API lives in its own deployment. A Next.js rewrite proxy is kept as a fallback if CORS can't be set up (Section 9.3)                                                                                                                                               |
| 8   | 2026-12-07 | Backend param names isolated in `lib/buildJobsQuery.ts`                                                                                                      | The contract isn't confirmed, so a change only touches one file                                                                                                                                                                                                        |
| 6   | 2026-12-07 | Keep API field names in snake_case                                                                                                                           | No mapping layer to maintain                                                                                                                                                                                                                                           |
| 7   | 2026-12-07 | Tailwind CSS v4, no CSS Modules                                                                                                                              | Project requirement. Theme defined in CSS (`@theme`) mapped to CSS variables, so dark mode needs no `dark:` classes                                                                                                                                                    |
| 9   | 2026-12-08 | Import order uses `eslint-plugin-import-x`                                                                                                                   | The `eslint-plugin-import` bundled by `eslint-config-next` crashes on `import/order` under ESLint 10. Revisit when it supports ESLint 10                                                                                                                               |
| 10  | 2026-12-08 | Node.js 24.15+                                                                                                                                               | Required by Vitest 5 and jsdom 31 (Next.js Vitest guide)                                                                                                                                                                                                               |
| 11  | 2026-12-08 | Unhandled requests in tests fail the test in `afterEach`                                                                                                     | The data layer catches fetch errors, so MSW's `error` strategy alone would let a test with an unmocked request pass while showing the error UI                                                                                                                         |
| 12  | 2026-12-08 | Backend contract confirmed and extended: repeatable `city` and `experience`, new `text` param (title or company), CORS                                       | The backend is in this repo. `q` and `search(role_contains=...)` are left unchanged because the hiring task runs hidden tests against them                                                                                                                             |
| 13  | 2026-12-08 | City and experience filter options are a fixed list in `lib/filterOptions.ts`, taken from the backend's data                                                 | There is no options endpoint, and the values only change when `data/jobs.json` does                                                                                                                                                                                    |
| 14  | 2026-12-08 | `StoreProvider` creates the store with `useState(makeStore)`, not `useRef`                                                                                   | Reading `ref.current` during render is flagged by the React Hooks lint rules (v7). Lazy `useState` creates the store once with no ref                                                                                                                                  |
| 15  | 2026-12-08 | Response shape checked with `responseSchema` + `catchSchemaFailure`, not by throwing in `transformResponse`                                                  | RTK treats an error thrown in `transformResponse` as unhandled: it logs `console.error` (breaks AC-6.8) and loses the error type. The schema route gives a normal error state. No schema library needed                                                                |
| 16  | 2026-12-08 | Dev MSW worker loaded through a server stub plus a browser-only `resolveAlias`, behind a literal env check                                                   | `msw/browser` can't be resolved for the server bundle; the literal check lets the bundler remove MSW from production (verified: 0 client chunks contain it)                                                                                                            |
| 17  | 2026-12-08 | Virtualize the job list with `@tanstack/react-virtual` (`useWindowVirtualizer`), added as step P1-S16a                                                       | Keeps the DOM and React work flat as the feed grows (10,000 cards would be ~200,000 DOM nodes). Window scrolling keeps the page's normal scroll, sticky header and infinite-scroll sentinel. Headless, ~5 KB, measures variable card heights                           |
| 18  | 2026-12-08 | Dev MSW worker starts when `MockProvider` loads; requests wait on `waitForMocking()` instead of the app waiting to render                                    | Starting it in an effect broke under Strict Mode (the second `start()` throws, so requests went to the real API) and hiding `children` until ready tripped Next.js instant-navigation validation. Found by the e2e tests                                               |
| 19  | 2026-12-08 | Framer Motion for the bottom sheet's slide up and slide down                                                                                                 | Exit animations need the sheet kept mounted (and the dialog open) until the slide ends; `AnimatePresence` does that. CSS `@starting-style` only covered the open. Used for the sheet only                                                                              |
| 20  | 2026-12-09 | Search and filters mirrored in the page URL (`useFeedUrlSync`), read in a layout effect; jobs query skipped until then. Supersedes #4                        | Requested: shareable links and reloads that keep the search. Reading the URL after hydration keeps the prerendered page and avoids hydration mismatches; skipping the query until then avoids a wasted unfiltered request                                              |
| 21  | 2026-12-09 | "Fresher only" switch: `jobFeed.fresherOnly` (default true), sent as `fresher_only=false` only when off; not counted as an active filter                     | Maps to the backend's existing `fresher_only` param (default true), so the default feed is unchanged. Off widens the feed, so it isn't shown in "N active"; Clear all and reset return to the default. MSW serves `jobs-all.json` for `fresher_only=false`             |
| 22  | 2026-12-09 | Deployed backend for staging and production: `https://job-feed-8k5i.onrender.com`                                                                            | Answers open question 1. Contract smoke check (P1-S25) passed against it: same results as the local backend for search, every filter, combined filters, paging past the end and 422s. A deployed frontend's origin must be added to the backend's `CORS_ALLOW_ORIGINS` |
| 23  | 2026-12-09 | Experience values grouped into year ranges (`0 - 1 years` … `10+ years`, `lib/filterOptions.ts`); the API matches a range on the fewest years a post accepts | Answers open question 4. The raw strings (`0-1 years`, `0 to 1 year`, `Internship`…) were too many near-duplicates to pick from                                                                                                                                        |

---

## 14. Open questions

These are assumptions until confirmed. When an answer comes in, update the section listed and move the item to the Decision log.

None open. New questions go in a table here (`#`, Question, Current assumption, Affects).

Answered on 2026-12-08 (Decision log #12, #13): param names and multi-value format (2), search fields (3), city options source (5), CORS (6), max `limit` 100 and newest-first order (7), no authentication (8).

Answered on 2026-12-09 (Decision log #22, #23): deployed backend URL (1), experience values grouped into year ranges (4).

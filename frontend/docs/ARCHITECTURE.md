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
                                   GET {NEXT_PUBLIC_API_BASE_URL}/jobs?page&limit&q&city&experience
                                              │  (cross-origin, from the browser)
                                              ▼
                                   Jobs backend (separate deployment, not in this repo)
```

The frontend is purely a client of the backend. This repo contains no API code. In tests, MSW stands in for the backend (Section 10).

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
│   │       │   └── JobFilter/
│   │       │       ├── index.tsx
│   │       │       ├── FilterSheet/        # mobile bottom sheet
│   │       │       └── FilterPopover/      # ≥ md inline chips
│   │       └── JobListingsWrapper/
│   │           ├── index.tsx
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
│       ├── Tag/
│       ├── Sheet/
│       ├── Popover/
│       └── VisuallyHidden/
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
│   └── useMediaQuery.ts
│
├── lib/
│   ├── cn.ts                             # clsx + tailwind-merge (DESIGN.md Section 8.2)
│   ├── formatPostedOn.ts                 # "Posted 7 days ago"
│   ├── getInitials.ts                    # "Orbit Retail" → "OR"
│   └── buildJobsQuery.ts                 # args → URLSearchParams
│
├── types/
│   └── job.ts                            # Job, JobsResponse, JobsQueryArgs
│
├── config/
│   └── env.ts                            # reads and validates NEXT_PUBLIC_API_BASE_URL
│
├── mocks/                                # tests only, never imported by app code
│   ├── fixtures/jobs.json                # sample jobs in the backend's shape
│   ├── handlers.ts                       # MSW handlers for tests
│   └── server.ts                         # MSW node server for Vitest
│

e2e/                                      # Playwright specs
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
export const makeStore = () =>
  configureStore({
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
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) storeRef.current = makeStore();
  return <Provider store={storeRef.current}>{children}</Provider>;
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
    };
  };
  jobsApi: { /* RTK Query cache, managed by RTK */ };
}
```

**What goes where**

| Data                                             | Lives in                  | Why                                                                |
| ------------------------------------------------ | ------------------------- | ------------------------------------------------------------------ |
| Fetched jobs, page info, loading and error flags | RTK Query cache           | Server data. RTK handles caching and page merging                  |
| Committed search text and applied filters        | `jobFeed` slice           | Shared by the header (writes) and the list (reads)                 |
| Text being typed in the search box               | `JobSearch` local state   | Changes on every keystroke. Only the debounced value goes to Redux |
| Filter choices in the open mobile sheet          | `FilterSheet` local state | A draft. Committed to Redux on "Show N jobs"                       |
| Sheet or popover open                            | Component local state     | UI only                                                            |

### 5.3 `jobFeedSlice` actions

| Action           | Payload                | Effect                                             |
| ---------------- | ---------------------- | -------------------------------------------------- |
| `searchChanged`  | `string`               | Sets `search` (trimmed)                            |
| `filtersApplied` | `{ city, experience }` | Replaces `filters` (from the mobile sheet)         |
| `filterToggled`  | `{ key, value }`       | Adds or removes one value (desktop popovers)       |
| `filtersCleared` | —                      | Resets `filters`                                   |
| `feedReset`      | —                      | Resets `search` and `filters` (empty-state button) |

Selectors: `selectJobsQueryArgs` (memoized with `createSelector`, so the query hook gets a stable object) and `selectActiveFilterCount`.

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
    }),
  }),
});

export const { useGetJobsInfiniteQuery } = jobsApi;
```

### 6.3 How search and filters drive fetching

1. The user types. `JobSearch` debounces for **300ms** and then dispatches `searchChanged`.
2. `selectJobsQueryArgs` returns new args.
3. `useGetJobsInfiniteQuery(args)` sees a new cache key and fetches page 1 for those args.
4. Until page 1 arrives, the hook still returns the previous list in `data`, while `currentData` is `undefined`. The list is dimmed (`DESIGN.md` Section 5.7) instead of being replaced with skeletons.
5. Going back to an earlier search reuses its cache entry, so the list appears instantly (cache lifetime is RTK's default of 60s).

**Query string format** (`lib/buildJobsQuery.ts`):

- `page`, `limit` are always sent.
- `q` is sent only when it isn't empty.
- `city` and `experience` are repeated for each value: `?city=Gurugram&city=Pune`.
- Values are sorted before building the string, so the same filters in a different order hit the same cache entry.

### 6.4 Combining pages

```ts
const jobs = useMemo(() => {
  const seen = new Set<string>();
  return (data?.pages ?? [])
    .flatMap((p) => p.jobs)
    .filter((j) => !seen.has(j.id) && seen.add(j.id));
}, [data]);
```

Jobs are de-duplicated by `id`. With page-number pagination, a job added on the server between requests can shift items, so the same job can appear on two pages.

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
- Changing the search or filters scrolls to the top of the list.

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

---

## 9. Backend integration

The jobs API is a **separately deployed backend**. This repo only calls it.

### 9.1 Endpoint contract (expected)

```
GET {API_BASE_URL}/jobs?page=1&limit=20&q=product&city=Gurugram&experience=Internship
```

| Param        | Type                         | Behavior expected from the backend      |
| ------------ | ---------------------------- | --------------------------------------- |
| `page`       | int ≥ 1                      | 1-based page number                     |
| `limit`      | int                          | Page size                               |
| `q`          | string, optional             | Text search (title and company assumed) |
| `city`       | string, repeatable, optional | Match any of the values                 |
| `experience` | string, repeatable, optional | Match any of the values                 |

**Response:** `JobsResponse` (Section 6.1), confirmed from the sample data.

The parameter names and the multi-value format are **not confirmed yet** (Section 14). The frontend keeps all knowledge of them in `lib/buildJobsQuery.ts`, so if the backend uses something else (`search=`, `city=Pune,Gurugram`, etc.), only that one file and its tests change.

**Frontend expectations of the backend:**

- Results are in a stable order across pages (for example newest first, then by `id`). Otherwise jobs can be skipped or repeated while scrolling. The frontend de-duplicates by `id` (Section 6.4) but can't recover skipped jobs.
- A `page` past the last page returns `jobs: []`, not an error.
- No results returns `jobs: []`, `total_jobs: 0`, `total_pages: 0`.

### 9.2 Configuration

| Variable                   | Example                      | Required |
| -------------------------- | ---------------------------- | -------- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.example.com/v1` | Yes      |

- `src/config/env.ts` reads the variable and **throws at startup** if it's missing or isn't a valid URL, so a bad deploy fails loudly instead of showing an empty feed.
- `NEXT_PUBLIC_` variables are baked into the client bundle **at build time**, so each environment (staging, production) needs its own build, or the value must be set before `next build`.
- `.env.example` lists every variable. `.env.local` is git-ignored.

### 9.3 Cross-origin requests (CORS)

The browser calls the backend directly, which is a different origin from the frontend.

- The backend must allow the frontend's origins (local dev `http://localhost:3000`, preview and production URLs) in `Access-Control-Allow-Origin` for `GET`.
- Requests are simple `GET`s with no custom headers and no cookies, so no preflight request is needed.
- **Fallback if CORS can't be configured:** add a Next.js rewrite (`/api/:path*` → `${API_BASE_URL}/:path*`) in `next.config` and set the base URL to `/api`. Requests then go through the Next.js server, and the browser sees them as same-origin. This adds one extra network hop, so it's a fallback, not the default.

### 9.4 Errors and timeouts

| Case                                     | Handling                                                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Network failure, timeout (10s) or 5xx    | Error state (Section 8) with Retry                                                                                                               |
| 4xx                                      | Same error state. Logged to the console in development, since it usually means a contract mismatch                                               |
| Response missing `jobs` or `total_pages` | Treated as an error. A small type guard in `transformResponse` checks the shape, so a backend change shows an error instead of crashing the list |

RTK Query's automatic retry is not enabled. The user retries by tapping Retry.

### 9.5 Local development

- Default: point `NEXT_PUBLIC_API_BASE_URL` at the shared dev or staging backend.
- **Offline or backend-down option:** `NEXT_PUBLIC_API_MOCKING=enabled` starts the MSW browser worker with the same handlers the tests use. It's development only and is never included in production builds.
- The MSW handlers support `?__fail=1` (HTTP 500) and `?__fail=next` (500 for pages after 1), so the error states can be checked by hand.

---

## 10. Testing

Tests **never** call the real backend. MSW stands in for it, using the response shape from Section 6.1.

| Level                | Tool                                             | What                                                                                                                  |
| -------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Unit                 | Vitest                                           | `lib/*` (especially `buildJobsQuery`), `jobFeedSlice` reducers and selectors, `getNextPageParam`, response type guard |
| Component            | Vitest + RTL + MSW                               | Each component's states. The feed is tested with a real store and MSW serving `fixtures/jobs.json`                    |
| End-to-end           | Playwright (Pixel 7 viewport + desktop) with MSW | Load, search, filter, scroll to the end, empty state, error and retry                                                 |
| Contract smoke check | Manual, before closing each phase                | Load the app against the real staging backend and confirm search, each filter and paging to the last page             |

MSW handlers in `src/mocks/handlers.ts` implement paging, search and filters over the fixture data. They must follow the contract in Section 9.1. When the real contract is confirmed, the handlers are updated in the same commit as `buildJobsQuery`.

Test helper `renderWithStore(ui, { preloadedState })` lives in `src/test/utils.tsx`.

---

## 11. Performance

- `JobListingCard` is wrapped in `React.memo` and keyed by `job.id`.
- Page size is 20, so 206 jobs take about 11 requests. With this volume the list doesn't need virtualization. Revisit if a phase expects more than about 1,000 loaded cards.
- Tailwind generates only the classes used in source, so the CSS bundle stays small. Class names must be written in full (no string building), see `DESIGN.md` Section 8.3.
- No layout shift: skeletons match card dimensions (`DESIGN.md` Section 5.6), and fonts load through `next/font`.

---

## 12. Out of scope for Phase 1 (possible later work)

- Search and filters in the URL (shareable links, back-button support)
- Server-side prefetch of page 1 so the first jobs appear without skeletons
- A job detail page (cards link out to `url` for now)
- A manual theme toggle (`DESIGN.md` Section 4)
- List virtualization

---

## 13. Decision log

| #   | Date       | Decision                                                                                                                           | Reason                                                                                                                                         |
| --- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 2026-12-07 | Next.js App Router with `src/`                                                                                                     | Project requirement                                                                                                                            |
| 2   | 2026-12-07 | RTK Query **infinite query** for the feed                                                                                          | Built into RTK 2.6+. Handles page params, merging and per-args caching without hand-written page logic                                         |
| 3   | 2026-12-07 | Store created per request in a client `StoreProvider`                                                                              | A module-level store would be shared between users on the server                                                                               |
| 4   | 2026-12-07 | Search and filters in a Redux slice, not in the URL                                                                                | Keeps Phase 1 small. URL sync is listed in Section 12                                                                                          |
| 5   | 2026-12-07 | Call the separately deployed backend directly from the browser. MSW stands in for it in tests and, optionally, offline development | The API lives in its own deployment. A Next.js rewrite proxy is kept as a fallback if CORS can't be set up (Section 9.3)                       |
| 8   | 2026-12-07 | Backend param names isolated in `lib/buildJobsQuery.ts`                                                                            | The contract isn't confirmed, so a change only touches one file                                                                                |
| 6   | 2026-12-07 | Keep API field names in snake_case                                                                                                 | No mapping layer to maintain                                                                                                                   |
| 7   | 2026-12-07 | Tailwind CSS v4, no CSS Modules                                                                                                    | Project requirement. Theme defined in CSS (`@theme`) mapped to CSS variables, so dark mode needs no `dark:` classes                            |
| 9   | 2026-12-08 | Import order uses `eslint-plugin-import-x`                                                                                         | The `eslint-plugin-import` bundled by `eslint-config-next` crashes on `import/order` under ESLint 10. Revisit when it supports ESLint 10       |
| 10  | 2026-12-08 | Node.js 24.15+                                                                                                                     | Required by Vitest 5 and jsdom 31 (Next.js Vitest guide)                                                                                       |
| 11  | 2026-12-08 | Unhandled requests in tests fail the test in `afterEach`                                                                           | The data layer catches fetch errors, so MSW's `error` strategy alone would let a test with an unmocked request pass while showing the error UI |

---

## 14. Open questions

These are assumptions until confirmed. When an answer comes in, update the section listed and move the item to the Decision log.

| #   | Question                                                                                                         | Current assumption                                     | Affects                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| 1   | What's the backend base URL for dev, staging and production, and the jobs path?                                  | `{base}/jobs`                                          | Section 9.1, Section 9.2                                                                               |
| 2   | What are the search and filter param names? Can `city` and `experience` take several values, and in what format? | `q`, `city`, `experience`, repeated for several values | `lib/buildJobsQuery.ts`, MSW handlers                                                                  |
| 3   | Which fields does search match?                                                                                  | `title` and `company`                                  | MSW handlers, search placeholder text                                                                  |
| 4   | What are the experience values?                                                                                  | `experience` stays `string` until confirmed            | Section 6.1, filter UI                                                                                 |
| 5   | Where do the city filter options come from: a fixed list, or a backend endpoint (for example `/jobs/filters`)?   | Fixed list in the frontend                             | Filter UI, possibly a new endpoint in `jobsApi`                                                        |
| 6   | Does the backend allow the frontend's origins through CORS?                                                      | Yes                                                    | Section 9.3                                                                                            |
| 7   | Maximum `limit` the backend accepts, and its sort order                                                          | 20, newest first                                       | Section 6.2, Section 9.1                                                                               |
| 8   | Does the API need authentication (API key, token)?                                                               | No                                                     | Section 9.2. A key would need a server-side proxy, since `NEXT_PUBLIC_` values are visible to everyone |

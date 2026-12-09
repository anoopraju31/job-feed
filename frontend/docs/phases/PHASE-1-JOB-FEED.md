# PHASE-1-JOB-FEED.md

> **Phase:** 1 — Job Feed
> **Branch:** `phase-1/job-feed`
> **Status:** see `PROGRESS.md`
> **Related:** `ROADMAP.md` Section 3 (goal and scope), `ARCHITECTURE.md`, `DESIGN.md`, `CONVENTIONS.md`

---

## 1. Overview

### Goal

A mobile-first home page where a user can scroll through all jobs, narrow them down with search and filters, and open any job on the employer's site.

### In scope

- Project setup: Next.js App Router, TypeScript, Tailwind CSS v4 theme, Redux Toolkit, tooling and tests
- Job feed with infinite scroll
- Search (title and company)
- Filters: city and experience
- Loading, empty, error and end-of-list states
- Light and dark mode from the device setting
- Accessibility to WCAG 2.2 AA

### Out of scope

See `ROADMAP.md` Section 3. In short: no job detail page, no sorting, no theme toggle, no accounts.

---

## 2. User stories and acceptance criteria

Each criterion has an ID (`AC-x.y`). Steps in Section 5 list the criteria they deliver, and the phase is done when every criterion is met.

### US-1 Browse jobs

> As a job seeker, I want to see a list of jobs when I open the site, so I can see what's available.

| ID     | Acceptance criterion                                                                                           |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| AC-1.1 | Opening `/` shows 4 skeleton cards, then the first page of jobs.                                               |
| AC-1.2 | Each card shows company (with initials avatar), title, city, experience and posted date ("Posted 7 days ago"). |
| AC-1.3 | Experience "Internship" is shown with the primary tint; other values use the neutral tag.                      |
| AC-1.4 | Tapping or clicking anywhere on a card opens the job's `url` in a new tab.                                     |
| AC-1.5 | The header shows the total job count from the API (for example "206 jobs"), using tabular numbers.             |
| AC-1.6 | Jobs are shown in the order the API returns them, with no duplicates (de-duplicated by `id`).                  |

### US-2 Infinite scroll

> As a job seeker, I want more jobs to load as I scroll, so I don't have to click through pages.

| ID     | Acceptance criterion                                                                                                                      |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| AC-2.1 | When the user scrolls within 400px of the bottom, the next page loads automatically.                                                      |
| AC-2.2 | While the next page loads, 2 skeleton cards show below the last card. Already loaded cards stay in place.                                 |
| AC-2.3 | Only one page request is in flight at a time.                                                                                             |
| AC-2.4 | If the first page doesn't fill the screen, more pages load until it does or there are no more.                                            |
| AC-2.5 | After the last page, the list shows "You've reached the end · N jobs" and makes no more requests.                                         |
| AC-2.6 | If a next page fails, the list shows "Couldn't load more jobs" with Retry. Loaded cards stay. No automatic retries. Retry loads the page. |

### US-3 Search

> As a job seeker, I want to search by job title or company, so I can find relevant jobs quickly.

| ID     | Acceptance criterion                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------ |
| AC-3.1 | Typing in the search box updates results 300ms after the user stops typing. Typing quickly sends only one request. |
| AC-3.2 | Leading and trailing spaces are ignored. An empty search shows all jobs.                                           |
| AC-3.3 | While new results load, the previous list stays visible but dimmed.                                                |
| AC-3.4 | When new results arrive, the list scrolls back to the top and the result count updates.                            |
| AC-3.5 | The clear (×) button empties the search, shows all jobs and puts focus back in the input.                          |
| AC-3.6 | Pressing Enter (or the keyboard's search key) applies the search immediately and doesn't reload the page.          |

### US-4 Filter

> As a job seeker, I want to filter by city and experience, so I only see jobs that fit me.

| ID     | Acceptance criterion                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| AC-4.1 | **Mobile (< 768px):** a "Filters" button opens a bottom sheet with City and Experience groups.                                 |
| AC-4.2 | In the sheet, choices are drafts. "Show jobs" applies them and closes the sheet. Closing without applying discards the drafts. |
| AC-4.3 | **Desktop (≥ 768px):** "City" and "Experience" chips each open a popover. Choices apply immediately.                           |
| AC-4.4 | More than one value can be chosen in each group. Results match any chosen city **and** any chosen experience.                  |
| AC-4.5 | The Filters button and chips show how many values are active (for example "Filters, 2 active").                                |
| AC-4.6 | "Clear all" removes every filter.                                                                                              |
| AC-4.7 | Search and filters work together.                                                                                              |
| AC-4.8 | If the city list has more than 8 options, a small search box above it narrows the options.                                     |

### US-5 Empty and error states

> As a job seeker, I want clear messages when there's nothing to show or something goes wrong, so I know what to do next.

| ID     | Acceptance criterion                                                                                                          |
| ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| AC-5.1 | When a search or filter returns no jobs: "No jobs match your search" with a "Clear search & filters" button that resets both. |
| AC-5.2 | When there are no jobs at all (no search or filters): "No jobs posted yet", with no button.                                   |
| AC-5.3 | When the first page fails: "Something went wrong" with a Retry button that loads it again.                                    |
| AC-5.4 | A response missing `jobs` or `total_pages` is treated as an error, not a crash.                                               |

### US-6 Quality (applies to every story)

| ID     | Acceptance criterion                                                                                                                                        |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-6.1 | Works from 320px wide with no horizontal scroll, and at 200% zoom.                                                                                          |
| AC-6.2 | Follows the device's light or dark setting, with correct colors on first paint and no flash.                                                                |
| AC-6.3 | Everything works with a keyboard: visible focus ring, logical tab order, `Esc` closes the sheet and popovers, focus returns to the button that opened them. |
| AC-6.4 | A screen reader announces loading, the result count after a search or filter change, empty and error states.                                                |
| AC-6.5 | With reduced motion turned on, nothing animates (sheet, shimmer, transitions).                                                                              |
| AC-6.6 | All text and control contrast meets WCAG 2.2 AA (`DESIGN.md` Section 3.2).                                                                                  |
| AC-6.7 | No layout shift when skeletons are replaced by cards, or when fonts load.                                                                                   |
| AC-6.8 | No console errors or hydration warnings.                                                                                                                    |

---

## 3. Data contract

Full details: `ARCHITECTURE.md` Section 6 (types, RTK Query) and Section 9 (backend).

**Request**

```
GET {NEXT_PUBLIC_API_BASE_URL}/jobs?page=1&limit=20&text=<search>&city=<c>&city=<c>&experience=<e>
```

**Response** (confirmed from sample)

```json
{
  "jobs": [
    {
      "id": "J051",
      "title": "Associate Product Manager",
      "company": "Orbit Retail",
      "city": "Gurugram",
      "experience": "Internship",
      "posted_on": "2026-11-30",
      "url": "https://jobs.example.com/51"
    }
  ],
  "total_jobs": 206,
  "page": 1,
  "limit": 1,
  "total_pages": 206
}
```

**Filter options** (until the backend confirms a source)

Stored as constants in `src/lib/filterOptions.ts`, so they're easy to replace with an API call later.

| Filter     | Values                                                       | Status                                                                                  |
| ---------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| City       | Taken from the fixture data (for example Gurugram, …)        | ❓ Assumption. Replace when the backend confirms (`ARCHITECTURE.md` Section 14, item 5) |
| Experience | `Internship` plus the other values found in the fixture data | ❓ Assumption. Replace when confirmed (item 4)                                          |

The fixture file (`src/mocks/fixtures/jobs.json`) is the backend's own default result: the 206 jobs that `GET /jobs` returns with no filters (deduplicated, cities normalized, fresher roles only, newest first). It was generated from the repo's backend with `search(load("data/jobs.json"))` from `jobfeed/feed.py`. Regenerate it the same way if the backend data or cleaning rules change; `jobs.test.ts` checks that `filterOptions.ts` still matches it.

---

## 4. Component breakdown

Visual specs are in `DESIGN.md` Section 5. This section covers responsibility and props.

```
HomePage                          ("use client") page layout
├── JobFeedHeader                 title, count, controls; sticky
│   ├── JobSearch                 local input → debounced dispatch(searchChanged)
│   └── JobFilter                 chooses FilterSheet (mobile) or FilterPopover chips (≥ md)
│       ├── FilterSheet           draft state → dispatch(filtersApplied)
│       └── FilterPopover         dispatch(filterToggled) immediately
└── JobListingsWrapper            reads query + slice, picks which state to render
    ├── JobListingsLoading        4 (or 2) skeletons
    │   └── SkeletonJobListingCard
    ├── NoJobListings             empty variants
    ├── JobListingsError          first-page error + retry
    └── JobListings               list + sentinel
        ├── JobListingCard        one job
        └── ListFooter            next-page loading / retry / end
```

| Component                | Reads store                    | Dispatches                        | Props                                                                            |
| ------------------------ | ------------------------------ | --------------------------------- | -------------------------------------------------------------------------------- |
| `HomePage`               | —                              | —                                 | —                                                                                |
| `JobFeedHeader`          | `total_jobs` via query (count) | —                                 | —                                                                                |
| `JobSearch`              | `search`                       | `searchChanged`                   | —                                                                                |
| `JobFilter`              | `filters`, active count        | —                                 | —                                                                                |
| `FilterSheet`            | `filters` (initial draft)      | `filtersApplied`                  | `onClose` (mounted only while open, so each opening starts a fresh draft)        |
| `FilterPopover`          | `filters[key]`                 | `filterToggled`, `filtersCleared` | `filterKey: "city" \| "experience"`, `label`, `options`                          |
| `JobListingsWrapper`     | query args, query state        | `feedReset`                       | —                                                                                |
| `JobListingsLoading`     | —                              | —                                 | `count: number`                                                                  |
| `SkeletonJobListingCard` | —                              | —                                 | —                                                                                |
| `NoJobListings`          | —                              | —                                 | `variant: "no-results" \| "no-jobs"`, `onReset?: () => void`                     |
| `JobListingsError`       | —                              | —                                 | `onRetry: () => void`                                                            |
| `JobListings`            | —                              | —                                 | `jobs: Job[]`, `isDimmed: boolean`, `footer: ReactNode`, `sentinelRef`           |
| `JobListingCard`         | —                              | —                                 | `job: Job`                                                                       |
| `ListFooter`             | —                              | —                                 | `state: "loading" \| "error" \| "end" \| "idle"`, `totalJobs: number`, `onRetry` |

Shared UI in `components/ui/`: `Button`, `Tag`, `Chip`, `Sheet`, `Popover`, `VisuallyHidden`, `LiveRegion`.

---

## 5. Implementation steps

Rules for every step are in `CONVENTIONS.md` Section 1 and Section 2: implement → `npm run verify` → manual checks → review → commit (code + step log + `PROGRESS.md`) → next step.

Each step lists:

- **Goal:** what it achieves
- **Files:** created (+) or changed (~)
- **Details:** what to build
- **Verify:** step-specific checks, on top of `npm run verify`
- **Delivers:** acceptance criteria completed (partly or fully)
- **Commit:** the message

---

### Stage A — Foundation

#### P1-S01 Scaffold the Next.js app

- **Goal:** A running Next.js app with the agreed folder layout.
- **Files:** + `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `.gitignore`, `.nvmrc`, `.env.example`
- **Details:**
  - `npx create-next-app@latest` with TypeScript, App Router, `src/` folder, ESLint, `@/*` import alias. Tailwind is added in S03, not here.
  - Remove the starter content. `page.tsx` renders a plain "Job Feed" heading.
  - `tsconfig`: `strict`, `noUncheckedIndexedAccess`.
  - `package.json`: `engines` (Node ≥ 20) and `packageManager` (npm).
  - `.env.example` lists `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_API_MOCKING`.
- **Verify:** `npm run dev` shows the heading at `localhost:3000`. `npm run build` succeeds.
- **Delivers:** —
- **Commit:** `chore(setup): scaffold next.js app router project [P1-S01]`

#### P1-S02 Linting, formatting and scripts

- **Goal:** Code quality tools and the `verify` script from `CONVENTIONS.md` Section 8.
- **Files:** ~ `package.json`, ~ `eslint.config.mjs`, + `.prettierrc`, + `.prettierignore`
- **Details:**
  - Prettier, with `prettier-plugin-tailwindcss` (it will sort classes once Tailwind is added).
  - ESLint: `next/core-web-vitals`, `next/typescript`, import order rule, `--max-warnings 0`.
  - Scripts: `lint`, `typecheck`, `format`, `format:check`, `verify` (`test` is added in S04; until then `verify` skips it).
- **Verify:** `npm run verify` passes. Breaking import order or adding an unused variable makes `npm run lint` fail.
- **Delivers:** —
- **Commit:** `chore(setup): add eslint, prettier and verify script [P1-S02]`

#### P1-S03 Tailwind v4 theme and fonts

- **Goal:** The full design system available as Tailwind classes, in light and dark mode.
- **Files:** ~ `next.config.ts`, + `src/app/globals.css`, + `src/app/fonts.ts`, ~ `src/app/layout.tsx`, ~ `src/app/page.tsx`
- **Details:**
  - Install `tailwindcss` and `@tailwindcss/turbopack`, and add the loader to `turbopack.rules` in `next.config.ts`.
  - `globals.css` exactly as `DESIGN.md` Section 3.7. Fraunces and Geist through `next/font` (`DESIGN.md` Section 2).
  - `page.tsx` temporarily shows a **token preview**: every color swatch, every text size, radius and shadow, a focus-ring sample. It's replaced in S16.
- **Verify:**
  - Every class in `DESIGN.md` Section 3.1–3.6 renders (check the preview).
  - Switching the device to dark changes every color, with no flash on reload.
  - A default class like `bg-red-500` or `text-xl` produces **no** CSS (default palette and type scale are removed).
  - `text-page-title` is 28px at 360px wide and 36px at 768px.
  - Network tab: no requests to Google Fonts.
- **Delivers:** AC-6.2 (partly), AC-6.6 (partly)
- **Commit:** `chore(theme): configure tailwind v4 theme and fonts [P1-S03]`

#### P1-S04 Test setup

- **Goal:** Unit and component tests can run, with MSW ready.
- **Files:** + `vitest.config.ts`, + `src/test/setup.ts`, + `src/test/utils.tsx`, + `src/mocks/server.ts`, + `src/mocks/handlers.ts` (empty list), ~ `package.json`
- **Details:**
  - Vitest, jsdom, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, MSW.
  - `setup.ts` starts the MSW server before tests, resets handlers after each, and fails on any unhandled request.
  - `utils.tsx`: a placeholder `render` wrapper (the store is added in S07).
  - Scripts: `test`, `test:watch`. Add `test` to `verify`.
  - One small sample test to prove the setup.
- **Verify:** `npm test` passes. A test that makes an unmocked request fails with a clear message.
- **Delivers:** —
- **Commit:** `chore(test): set up vitest, testing library and msw [P1-S04]`

#### P1-S05 Types, config and fixtures

- **Goal:** Shared types, environment config and test data.
- **Files:** + `src/types/job.ts`, + `src/config/env.ts`, + `src/lib/cn.ts`, + `src/lib/filterOptions.ts`, + `src/mocks/fixtures/jobs.json`, + tests
- **Details:**
  - `Job`, `JobsResponse`, `JobsQueryArgs` as `ARCHITECTURE.md` Section 6.1.
  - `env.ts` reads `NEXT_PUBLIC_API_BASE_URL` and throws if it's missing or not a URL.
  - `cn.ts` with the `tailwind-merge` config from `DESIGN.md` Section 8.2 (install `clsx`, `tailwind-merge`).
  - `jobs.json`: 206 jobs in the backend's shape, newest first (Section 3).
  - `filterOptions.ts`: city and experience lists from the fixture data.
- **Verify:** Tests: `env` throws on missing or invalid URL; `cn("text-card-title", "text-ink")` keeps **both** classes; `cn("p-4", "p-6")` keeps only `p-6`.
- **Delivers:** —
- **Commit:** `feat(setup): add job types, env config and fixtures [P1-S05]`

#### P1-S06 Helper functions

- **Goal:** Pure helpers used by the UI and the API layer.
- **Files:** + `src/lib/formatPostedOn.ts`, + `src/lib/getInitials.ts`, + `src/lib/buildJobsQuery.ts`, + tests for each
- **Details:**
  - `formatPostedOn(date, today)`: "Posted today", "Posted yesterday", "Posted N days ago" up to 30, then "Posted 30 Nov 2026". `today` is a parameter so tests don't depend on the clock.
  - `getInitials("Orbit Retail")` → "OR"; one word → first letter; ignores extra spaces.
  - `buildJobsQuery(args, page, limit)`: always `page` and `limit`; the search as `text`, only when not empty (trimmed); repeated `city` and `experience`; values sorted (`ARCHITECTURE.md` Section 6.3).
- **Verify:** Tests cover every rule above, including future dates, empty company names and special characters in search.
- **Delivers:** AC-1.2 (partly), AC-3.2 (partly)
- **Commit:** `feat(lib): add date, initials and query helpers [P1-S06]`

---

### Stage B — Data layer

#### P1-S07 Redux store and jobFeed slice

- **Goal:** A per-request store with search and filter state.
- **Files:** + `src/store/index.ts`, + `src/store/hooks.ts`, + `src/store/StoreProvider.tsx`, + `src/store/slices/jobFeedSlice.ts`, ~ `src/app/layout.tsx`, ~ `src/test/utils.tsx`, + tests
- **Details:**
  - `makeStore`, typed hooks, `StoreProvider` (`ARCHITECTURE.md` Section 5.1). Wrap `children` in `layout.tsx`.
  - Slice actions and selectors from `ARCHITECTURE.md` Section 5.3.
  - `renderWithStore(ui, { preloadedState })` in test utils.
- **Verify:**
  - Reducer tests for each action. `searchChanged("  pm ")` stores `"pm"`.
  - `selectJobsQueryArgs` returns the **same object** when unrelated state changes.
  - `selectActiveFilterCount` counts values across both groups.
  - The app still renders with no hydration warnings.
- **Delivers:** —
- **Commit:** `feat(store): add redux store and job feed slice [P1-S07]`

#### P1-S08 Jobs API and MSW handlers

- **Goal:** The RTK Query infinite query, tested against MSW.
- **Files:** + `src/store/api/jobsApi.ts`, ~ `src/store/index.ts`, ~ `src/mocks/handlers.ts`, + tests
- **Details:**
  - `getJobs` infinite query (`ARCHITECTURE.md` Section 6.2), `timeout: 10_000`.
  - `responseSchema` + `catchSchemaFailure` (decision 15): missing `jobs` or `total_pages` → error state.
  - MSW handler for `GET {base}/jobs`: paging, search (title or company, case-insensitive), `city` and `experience` (repeatable), stable order, `?__fail=1`, `?__fail=next` (`ARCHITECTURE.md` Section 9.5).
- **Verify:**
  - `getNextPageParam` returns `page + 1`, and `undefined` on the last page.
  - Hook test: loads page 1, then page 2 on `fetchNextPage`, then reports `hasNextPage: false` on the last page.
  - Different args create separate cache entries; the same filters in a different order reuse one.
  - A bad response shape gives an error state.
- **Delivers:** AC-2.5 (partly), AC-4.4 (partly), AC-5.4
- **Commit:** `feat(api): add jobs infinite query with msw handlers [P1-S08]`

#### P1-S09 MSW in the browser for development

- **Goal:** The app can run without the backend.
- **Files:** + `src/mocks/browser.ts`, + `src/mocks/MockProvider.tsx`, + `public/mockServiceWorker.js`, ~ `src/app/layout.tsx`
- **Details:**
  - When `NEXT_PUBLIC_API_MOCKING=enabled` and not production, start the MSW worker before rendering children, using the same handlers as tests.
  - The mock code is loaded with a dynamic import, so it isn't in production bundles.
- **Verify:**
  - With the flag on, requests to `/jobs` are answered by MSW (shown in the console).
  - With the flag off, requests go to `NEXT_PUBLIC_API_BASE_URL`.
  - `npm run build` output doesn't include MSW code.
- **Delivers:** —
- **Commit:** `chore(mocks): add optional msw browser worker for dev [P1-S09]`

---

### Stage C — Listing UI

#### P1-S10 Shared UI basics

- **Goal:** The small building blocks used by every feature component.
- **Files:** + `src/components/ui/Button`, `Tag`, `Chip`, `VisuallyHidden`, `LiveRegion` (each with `index.tsx` and test)
- **Details:**
  - `Button`: `primary`, `secondary`, `text` variants (`DESIGN.md` Section 5.10), `className` merged with `cn()`.
  - `Tag`: `neutral` and `primary` tones, optional icon.
  - `Chip`: toggle with `aria-pressed` and a check icon when on.
  - `LiveRegion`: polite `role="status"`, visually hidden.
  - Install `lucide-react`.
- **Verify:** Tests for variants, `aria-pressed`, and that a passed `className` overrides a default. Check focus ring and 44px touch area by hand.
- **Delivers:** AC-6.3 (partly)
- **Commit:** `feat(ui): add button, tag, chip and live region [P1-S10]`

#### P1-S11 JobListingCard

- **Goal:** One job card, exactly as `DESIGN.md` Section 5.5.
- **Files:** + `.../JobListings/JobListingCard/index.tsx`, + test
- **Details:** Avatar initials, company, title (2-line clamp), city and experience tags, posted date in `<time>`, and a "View job" link styled as a secondary button (with the arrow icon) that opens `url` in a new tab and stretches over the whole card. Screen readers hear the title and "(opens in new tab)". Wrapped in `React.memo`.
- **Verify:**
  - Test: renders every field; "View job" link includes the job title in its name, `target="_blank"` and `rel="noopener noreferrer"`; Internship uses the primary tone.
  - By hand: whole card is clickable; focus ring surrounds the card; long titles clamp; 360px and dark mode look right.
- **Delivers:** AC-1.2, AC-1.3, AC-1.4
- **Commit:** `feat(card): add job listing card [P1-S11]`

#### P1-S12 Skeletons and loading

- **Goal:** Loading placeholders that match the card.
- **Files:** + `.../JobListingsLoading/index.tsx`, + `.../SkeletonJobListingCard/index.tsx`, + tests
- **Details:** `DESIGN.md` Section 5.6 and 5.7. `count` prop (4 or 2). Group is `aria-hidden`; a visually hidden status says "Loading jobs".
- **Verify:** Put a skeleton next to a real card: same height and padding (no layout shift). Shimmer stops with reduced motion.
- **Delivers:** AC-1.1 (partly), AC-6.5 (partly), AC-6.7 (partly)
- **Commit:** `feat(feed): add skeleton loading cards [P1-S12]`

#### P1-S13 Empty and error states

- **Goal:** Messages for no results and failures.
- **Files:** + `.../NoJobListings/index.tsx`, + `.../JobListingsError/index.tsx`, + tests
- **Details:** `DESIGN.md` Section 5.8 and 5.9. `NoJobListings` variants `no-results` (with reset button) and `no-jobs` (no button). `JobListingsError` with Retry.
- **Verify:** Tests: correct heading, body and button for each variant; buttons call their handlers.
- **Delivers:** AC-5.1 (partly), AC-5.2 (partly), AC-5.3 (partly)
- **Commit:** `feat(feed): add empty and error states [P1-S13]`

#### P1-S14 JobListings and ListFooter

- **Goal:** The list itself and its footer states.
- **Files:** + `.../JobListings/index.tsx`, + `.../JobListings/ListFooter/index.tsx`, + tests
- **Details:**
  - `<ul role="list">` of cards keyed by `job.id`, `gap-3 md:gap-4`, dimmed (`opacity-50`, `aria-busy`) when `isDimmed`.
  - Sentinel element after the last card (attached through `sentinelRef`).
  - `ListFooter` states: `loading` (2 skeletons), `error` (message + Retry), `end` ("You've reached the end · N jobs"), `idle` (nothing).
- **Verify:** Tests for each footer state and for the dimmed state.
- **Delivers:** AC-2.2 (partly), AC-2.5 (partly), AC-2.6 (partly), AC-3.3 (partly)
- **Commit:** `feat(feed): add job list and list footer [P1-S14]`

#### P1-S15 useInfiniteScroll hook

- **Goal:** Load the next page when the sentinel is near the screen.
- **Files:** + `src/hooks/useInfiniteScroll.ts`, + test
- **Details:** `ARCHITECTURE.md` Section 7. `IntersectionObserver` with `rootMargin: "400px"`; calls `onLoadMore` only when `enabled`; disconnects on unmount.
- **Verify:** Tests with a mocked `IntersectionObserver`: calls when visible and enabled; doesn't call when disabled; re-checks when `enabled` turns true while the sentinel is still visible (fills tall screens).
- **Delivers:** AC-2.1 (partly), AC-2.3 (partly), AC-2.4 (partly)
- **Commit:** `feat(hooks): add useInfiniteScroll [P1-S15]`

#### P1-S16 JobListingsWrapper and HomePage

- **Goal:** A working feed on the home page. **First end-to-end usable version.**
- **Files:** + `.../JobListingsWrapper/index.tsx`, + `src/components/pages/HomePage/index.tsx`, ~ `src/app/page.tsx` (token preview removed), + tests
- **Details:**
  - Wrapper picks the state from the query exactly as `ARCHITECTURE.md` Section 8. De-duplicates jobs by `id` (Section 6.4). Connects `useInfiniteScroll`.
  - `HomePage` (`"use client"`): `<header>` placeholder with the title, `<main>` with the wrapper, `max-w-feed` layout.
  - `LiveRegion` announces "Loading jobs", "N jobs found", empty and error messages.
- **Verify:**
  - Component tests with MSW: first load → skeletons → cards; scroll → page 2; last page → end message; `__fail=1` → error → Retry works; `__fail=next` → footer error → Retry works; empty response → no-jobs state.
  - By hand (MSW dev mode): scroll all 206 jobs; Network tab shows one request at a time and none after the last page.
- **Delivers:** AC-1.1, AC-1.6, AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6, AC-5.2, AC-5.3, AC-6.4 (partly), AC-6.7
- **Commit:** `feat(feed): wire job feed with infinite scroll on home page [P1-S16]`

#### P1-S16a Virtualize the job list

- **Goal:** Keep the page fast however many jobs are loaded. Only the cards on or near the screen are in the DOM. Added after P1-S16 (unplanned, see CONVENTIONS.md "Implement").
- **Files:** ~ `.../JobListings/index.tsx`, ~ `.../JobListings/ListFooter/index.tsx`, + tests, ~ `ARCHITECTURE.md` Sections 7, 11 and 12
- **Details:**
  - `@tanstack/react-virtual` `useWindowVirtualizer` (the page scrolls, not a box). Cards are measured (`measureElement`), since a 2-line title makes a card taller; `scrollMargin` is the list's offset in the page. Gaps come from padding on each item so they stay responsive.
  - Items keep `role="list"` semantics with `aria-setsize` and `aria-posinset`, so screen readers know the real list size.
  - The card that holds keyboard focus stays rendered when it scrolls out of range (`rangeExtractor`), so focus isn't lost.
  - Infinite scroll is unchanged: the sentinel sits after the full-height list.
  - Out of scope: capping data in memory (`maxPages`) and cursor pagination. Recorded in `ARCHITECTURE.md` Section 12 as the plan for very large feeds.
- **Verify:**
  - Tests: with measured heights, only part of a long list is rendered; `aria-setsize`/`aria-posinset` are correct; a focused card stays rendered when scrolled away; existing feed tests still pass.
  - By hand (MSW dev mode): scroll all 206 jobs; DevTools Elements shows only about 10–20 `<li>` at a time; scrolling stays smooth; no jump when a page is added; Tab through cards keeps focus; screen reader reads "N of 206".
- **Delivers:** AC-6.7 (partly), ARCHITECTURE.md Section 11
- **Commit:** `perf(feed): virtualize the job list [P1-S16a]`

---

### Stage D — Header, search and filters

#### P1-S17 JobFeedHeader

- **Goal:** The sticky header with title and result count.
- **Files:** + `.../JobFeedHeader/index.tsx`, ~ `HomePage/index.tsx`, + test
- **Details:** `DESIGN.md` Section 5.2. Title (`<h1>`), count from `total_jobs` (hidden during first load), controls row slot. Sticky; on mobile the title collapses on scroll and the controls row stays.
- **Verify:** Count shows "206 jobs" with tabular numbers. Header stays on top while scrolling at 360px and 1280px. Title collapse doesn't cause content to jump.
- **Delivers:** AC-1.5
- **Commit:** `feat(header): add sticky job feed header with count [P1-S17]`

#### P1-S18 JobSearch

- **Goal:** Debounced search.
- **Files:** + `src/hooks/useDebouncedValue.ts`, + `.../JobSearch/index.tsx`, ~ `JobFeedHeader`, ~ `JobListingsWrapper` (scroll to top on args change), + tests
- **Details:** `DESIGN.md` Section 5.3. Local input state, 300ms debounce, then `searchChanged`. Enter applies immediately. Clear button. On new args: list dims, then scrolls to top when results arrive.
- **Verify:**
  - Tests: typing "product" quickly sends one request with `text=product`; Enter skips the wait; clear resets and refocuses; spaces-only search sends no `q`.
  - By hand: no iOS zoom on focus (16px input); dimmed list while loading; result count announced.
- **Delivers:** AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-3.5, AC-3.6
- **Commit:** `feat(search): add debounced job search [P1-S18]`

#### P1-S19 Sheet and Popover primitives

- **Goal:** Accessible overlays for the filter UI.
- **Files:** + `src/components/ui/Sheet/index.tsx`, + `src/components/ui/Popover/index.tsx`, + `src/hooks/useMediaQuery.ts`, + tests
- **Details:**
  - `Sheet`: native `<dialog>` opened with `showModal()` (built-in focus trap, `Esc`, backdrop), `DESIGN.md` Section 5.4 styling, slide-up with `motion-safe:`, returns focus to the trigger on close, locks page scroll while open.
  - `Popover`: trigger button + panel positioned under it; closes on `Esc`, outside click and focus leaving; `aria-expanded` and `aria-controls`.
  - `useMediaQuery("(min-width: 48rem)")`, SSR-safe (assumes mobile until mounted).
- **Verify:** Tests: open, `Esc` closes, focus returns to trigger, outside click closes popover. By hand with keyboard only, and with reduced motion.
- **Delivers:** AC-6.3 (partly), AC-6.5 (partly)
- **Commit:** `feat(ui): add sheet and popover overlays [P1-S19]`

#### P1-S20 JobFilter — mobile sheet

- **Goal:** Filters on phones.
- **Files:** + `.../JobFilter/index.tsx`, + `.../JobFilter/FilterSheet/index.tsx`, ~ `JobFeedHeader`, + tests
- **Details:** `DESIGN.md` Section 5.4 (mobile). Filters button with active count badge. Sheet with City (checkbox list, with search box when more than 8 options) and Experience (chips). Draft state; "Show jobs" dispatches `filtersApplied`; "Clear all" clears the draft; closing discards it.
- **Verify:**
  - Tests: choosing then closing changes nothing; choosing then "Show jobs" sends the right `city` and `experience` params; count badge and accessible name ("Filters, 2 active") update; Clear all works.
  - By hand at 360px: sheet fits, footer buttons always visible, list behind doesn't scroll.
- **Delivers:** AC-4.1, AC-4.2, AC-4.4, AC-4.5, AC-4.6 (partly), AC-4.7, AC-4.8
- **Commit:** `feat(filter): add mobile filter sheet [P1-S20]`

#### P1-S21 JobFilter — desktop popovers

- **Goal:** Filters on larger screens.
- **Files:** + `.../JobFilter/FilterPopover/index.tsx`, ~ `JobFilter/index.tsx`, + tests
- **Details:** `DESIGN.md` Section 5.4 (desktop). From 768px, `JobFilter` shows "City ▾" and "Experience ▾" chips instead of the Filters button. Each opens a popover; choices dispatch `filterToggled` immediately. Chip label shows the count when active. "Clear all" text button when any filter is active.
- **Verify:**
  - Tests: toggling a value updates the request immediately; count shows on the chip; Clear all resets both groups.
  - By hand: resizing across 768px swaps between the button and chips with no errors and keeps applied filters.
- **Delivers:** AC-4.3, AC-4.5, AC-4.6
- **Commit:** `feat(filter): add desktop filter popovers [P1-S21]`

#### P1-S22 Empty-state reset

- **Goal:** The "no results" state works with real search and filters.
- **Files:** ~ `JobListingsWrapper`, ~ `JobSearch` (clears local input on reset), + tests
- **Details:** Show the `no-results` variant when search or filters are active and nothing matches; otherwise `no-jobs`. "Clear search & filters" dispatches `feedReset` and empties the search box.
- **Verify:** Test: search for something that doesn't exist → no-results state → reset → all jobs back and search box empty.
- **Delivers:** AC-5.1, AC-5.2
- **Commit:** `feat(feed): reset search and filters from empty state [P1-S22]`

---

### Stage E — Close the phase

#### P1-S23 End-to-end tests

- **Goal:** Automated checks of the whole feature in a real browser.
- **Files:** + `playwright.config.ts`, + `e2e/feed.spec.ts`, + `e2e/search-filter.spec.ts`, + `e2e/states.spec.ts`, ~ `package.json`
- **Details:**
  - Playwright with two projects: Pixel 7 (mobile) and Desktop Chrome. Runs against `next dev` with MSW enabled.
  - Covers: first load, scroll to the end, search, mobile sheet filters, desktop popover filters, combined search + filter, no-results reset, first-page and next-page errors with retry, dark mode, keyboard-only filter flow, no console errors.
  - Script: `e2e`.
- **Verify:** `npm run e2e` passes on both projects, three times in a row (no flaky tests).
- **Delivers:** Confirms every AC
- **Commit:** `test(e2e): add playwright tests for job feed [P1-S23]`

#### P1-S24 Accessibility and quality review

- **Goal:** Check the phase against AC-6.x and fix what's found.
- **Files:** fixes as needed
- **Details:** Run Lighthouse (mobile) and axe DevTools on the home page in light and dark mode. Check 320px width, 200% zoom, reduced motion, keyboard-only use, a screen reader pass (VoiceOver or TalkBack) through search, filters and scrolling.
- **Verify:** Lighthouse Accessibility = 100, Performance ≥ 90 (mobile), CLS < 0.1; no axe violations. Findings and fixes listed in the step log notes.
- **Delivers:** AC-6.1 – AC-6.8
- **Commit:** `fix(a11y): address phase 1 accessibility review [P1-S24]`

#### P1-S25 Backend contract check and phase close

- **Goal:** Confirm it works with the real backend, then close the phase.
- **Files:** ~ `lib/buildJobsQuery.ts`, `mocks/handlers.ts`, `lib/filterOptions.ts` (only if the contract differs), ~ `docs/*`
- **Details:**
  - Point `NEXT_PUBLIC_API_BASE_URL` at staging, MSW off. Check search, each filter, combined filters and paging to the last page.
  - Apply any confirmed backend answers (`ARCHITECTURE.md` Section 14) and move them to the decision log.
  - Run the phase checklist in `CONVENTIONS.md` Section 7. Update `PROGRESS.md` (✅ Done), `ROADMAP.md`, and this doc. Merge the branch to `main`.
- **Verify:** Every item in the "phase is done" checklist is ticked.
- **Delivers:** Phase complete
- **Commit:** `docs(progress): close phase 1 [P1-S25]`

---

## 6. Blocked-by summary

Steps that needed a backend answer before they could be **fully** completed. Both are answered (`ARCHITECTURE.md` decision log #22, #23).

| Step           | Needed                                 | Answer                                 |
| -------------- | -------------------------------------- | -------------------------------------- |
| P1-S20, P1-S21 | Whether to group the experience values | Grouped into year ranges (decision 23) |
| P1-S25         | Backend contract check and phase close | ✅ Done                                | 2026-12-09 | Deployed backend `https://job-feed-8k5i.onrender.com` (staging and production) gives the same results as the local backend for 14 queries: search, each filter, combined, past the last page, 422s. In the browser (production build pointed at it, MSW off): search, city, experience, role, Fresher only and combined counts match the API; all 15 pages loaded once to "You've reached the end · 300 jobs"; no console errors. The backend doesn't allow `localhost:3200`, so that browser ran with web security off; a deployed frontend needs its origin in `CORS_ALLOW_ORIGINS`. Open questions 1 and 4 answered (decisions 22, 23). Merged to `main` locally, not pushed |

---

## 7. Step log

Updated in the same commit as each step (`CONVENTIONS.md` Section 6). Find a step's commit with `git log --oneline --grep "P1-S07"`.

Statuses: `⬜ Todo` · `🔄 In progress` · `👀 In review` · `✅ Done` · `⏸ Blocked`

| ID      | Step                                   | Status  | Date       | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------- | -------------------------------------- | ------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1-S01  | Scaffold the Next.js app               | ✅ Done | 2026-12-08 | Earlier scaffold (`d2ccd6a`, `165db7a`) moved to `src/app`. Tailwind was already installed with the Turbopack loader; it is configured in S03. `tsc` needs `next typegen` first on a clean checkout (handled in S02)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| P1-S02  | Linting, formatting and scripts        | ✅ Done | 2026-12-08 | `import/order` from `eslint-config-next` crashes under ESLint 10; uses `eslint-plugin-import-x` instead (decision 9). `typecheck` runs `next typegen` first so a clean checkout passes. Docs formatted with Prettier                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| P1-S03  | Tailwind v4 theme and fonts            | ✅ Done | 2026-12-08 | Renamed `--text-tag` → `--text-label` (it collided with `--color-tag`; the class set only the color). Dropped `weight` from `fonts.ts` (`next/font` rejects `axes` with a weight list). Added `@source not` for `docs/` so doc examples don't generate CSS. Tailwind via `@tailwindcss/turbopack`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| P1-S04  | Test setup                             | ✅ Done | 2026-12-08 | MSW 3 renamed `onUnhandledRequest` → `onUnhandledFrame`. Unhandled requests are also recorded and fail the test in `afterEach`, since RTK Query swallows fetch errors (decision 11). Node 24.15+ for Vitest 5 / jsdom 31 (decision 10). Uses Vite's built-in `resolve.tsconfigPaths` instead of `vite-tsconfig-paths`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| P1-S05  | Types, config and fixtures             | ✅ Done | 2026-12-08 | Fixture is the backend's real default result (206 jobs), not generated. Experience options are the backend's raw strings (❓ pending the filter scope decision). Tests set `NEXT_PUBLIC_API_BASE_URL=https://api.test` in `vitest.config.mts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| P1-S06  | Helper functions                       | ✅ Done | 2026-12-08 | Search goes out as `text` (title or company). `formatPostedOn` uses its own month names, not `Intl` (en-GB now writes "Sept"), returns null for invalid dates, and shows the full date for future ones. Cache-key sorting must also happen in `selectJobsQueryArgs` (ARCHITECTURE 6.3, for P1-S07)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P1-S07  | Redux store and jobFeed slice          | ✅ Done | 2026-12-08 | `useState(makeStore)` instead of `useRef` (decision 14). `selectJobsQueryArgs` sorts filter values for a stable cache key. Added `selectHasSearchOrFilters` for the empty-state variant. Checked in Chrome: no console errors or hydration warnings                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| P1-S08  | Jobs API and MSW handlers              | ✅ Done | 2026-12-08 | Shape check uses `responseSchema` + `catchSchemaFailure` (decision 15). MSW handler mirrors the real backend (`text`, repeatable filters, 422). `__fail` also read from the page URL. `next build` now needs `NEXT_PUBLIC_API_BASE_URL` set                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| P1-S09  | MSW in the browser for development     | ✅ Done | 2026-12-08 | `msw/browser` can't resolve for the server bundle: added `workerEntry.ts` stub + browser-only `resolveAlias` (decision 16). Guard must stay a literal env check or MSW ships in production. Checked: production build has no MSW code. The in-browser check of mocked `/jobs` requests moves to P1-S16, the first step that makes them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| P1-S10  | Shared UI basics                       | ✅ Done | 2026-12-08 | lucide-react 1.88 (icons at 1.5px stroke). Components added to the temporary preview page; checked at 360px in light and dark                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| P1-S11  | JobListingCard                         | ✅ Done | 2026-12-08 | Optional `today` prop: Next.js rejects `new Date()` while prerendering the preview page. Added `formatFullDate` for the date's `title`. Checked by hand: whole card clickable, focus ring on the card, 2-line clamp, 360px and dark mode                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| P1-S12  | Skeletons and loading                  | ✅ Done | 2026-12-08 | Placeholders sit in `h-lh` boxes at the real type size, so heights match on every breakpoint. Added a "View job" button block. A 2-line title is one line taller than its skeleton (spec keeps 1 line). Own "Loading jobs" status may double up with the feed LiveRegion: decide in P1-S16. Checked by hand: same height at 360px and desktop, shimmer stops with reduced motion, dark mode                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| P1-S13  | Empty and error states                 | ✅ Done | 2026-12-08 | Shared `FeedMessage` layout. `NoJobListings` props are a union, so `no-results` requires `onReset`. Picked the no-jobs body copy and icons (`SearchX`, `CircleAlert`); recorded in DESIGN.md 5.8. No `role="status"` here: the feed LiveRegion announces these in P1-S16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| P1-S14  | JobListings and ListFooter             | ✅ Done | 2026-12-08 | `ListFooterProps` is a union by `state` (`error` needs `onRetry`, `end` needs `totalJobs`); `JobListings` takes it as `footer`. Count formatted `en-US` ("1,248"), "1 job" in the singular. Sentinel is a 1px `aria-hidden` div between list and footer. Not on the preview page: cards there need a fixed `today`; seen for real in P1-S16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| P1-S15  | useInfiniteScroll hook                 | ✅ Done | 2026-12-08 | Observer exists only while `enabled`; a new observer reports current visibility, which covers the tall-screen re-check. Latest `onLoadMore` kept in a ref, so a new function doesn't re-observe. Does nothing without `IntersectionObserver`. Added `mockIntersectionObserver()` in `src/test/` for P1-S16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| P1-S16  | JobListingsWrapper and HomePage        | ✅ Done | 2026-12-08 | Wrapper owns the one LiveRegion; removed the skeletons' own "Loading jobs" status (settles P1-S12 note). Next-page loading not announced. De-dup in `lib/combineJobPages.ts`. Error state uses `currentData` so a failed new search doesn't keep old cards. Empty-state reset dispatches `feedReset` (search box clearing is P1-S22). Scroll-to-top on new search left for Stage D. Checked by hand in MSW dev mode: all 206 jobs, one request at a time, none after the last page, both `__fail` modes, clean console                                                                                                                                                                                                                                                                                                                                                                                                                          |
| P1-S16a | Virtualize the job list                | ✅ Done | 2026-12-08 | @tanstack/react-virtual 3.14.32, `useWindowVirtualizer`, measured heights, gaps as item padding. `aria-setsize`/`aria-posinset`; focused card kept rendered (test fails without it). Feed tests count loaded jobs via `aria-setsize`. Data not capped: plan for 100k+ in ARCHITECTURE.md 12. P1-S17 must keep `scrollMargin` in sync if the header changes height. By-hand checks not reported at commit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| P1-S17  | JobFeedHeader                          | ✅ Done | 2026-12-08 | Mobile collapse is pure CSS: fixed `h-16` title row + `sticky -top-16` (`md:top-0`), so header height never changes. Border only changes color (observer on the title row). Count from `data`, dimmed while a new search loads. Added `lib/formatJobCount` (also used by footer and live region). List `scrollMargin` now also re-measured on body resize. Checked by hand: count, collapse with no jump at 360px, pinned header at 1280px, light and dark, clean console                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| P1-S18  | JobSearch                              | ✅ Done | 2026-12-08 | Header renders JobSearch directly (replaces the P1-S17 `controls` prop). Fixed a race found by a flaky test: a late debounce could put the old text back after clear; now dispatches only if the debounced value still matches the input. Scroll to top uses memoized args identity, `behavior: "instant"`. Native search × hidden. Checked by hand: one request per search, dim then scroll to top, Enter and clear, no iOS zoom, count announced                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P1-S19  | Sheet and Popover primitives           | ✅ Done | 2026-12-08 | jsdom has no `<dialog>` methods: added `src/test/dialog.ts` shim (showModal, close, Esc). Sheet content wraps one panel so only backdrop clicks close it. Slide-up via `@starting-style` inside `motion-safe` (checked in built CSS); no close animation. Popover is a disclosure (no role), closes on Esc, outside pointerdown, focus leaving. Hand checks (keyboard only, reduced motion) move to P1-S20/21, the first steps that render them. Fix (after P1-S21): under Strict Mode in `next dev` the sheet closed right after opening; a queued `close` event from the double effect arrived after the reopen. Sheet now ignores `close` while the dialog is open; shim queues `close` like browsers; Strict Mode regression test; checked in headless Chrome at 360px                                                                                                                                                                      |
| P1-S20  | JobFilter — mobile sheet               | ✅ Done | 2026-12-08 | "Show jobs" without N (a count would need a request per tap). FilterSheet mounted only while open: draft starts from applied filters, closing discards it. Clear all clears the draft only, so FilterSheet never dispatches `filtersCleared`. City list is its own `CheckboxList` (search box above 8 options; 7 cities today). Trigger shown at every width until P1-S21. Checked by hand at 360px (incl. the P1-S19 checks): sheet fits, footer visible, page behind locked, keyboard-only focus trap/Esc/focus return, reduced motion, filters applied                                                                                                                                                                                                                                                                                                                                                                                       |
| P1-S21  | JobFilter — desktop popovers           | ✅ Done | 2026-12-08 | Button vs chips chosen by CSS (no flash before hydration); `useMediaQuery` only closes an open sheet when the window grows past md. Popovers use the shared `CheckboxList` (moved up to `JobFilter/`). No debounce on chip choices (step says immediately). Fixed two JobSearch bugs found by tests: mount overwrote a committed search, and a second path of the late-debounce race (effect ran with an older render's `text`; now checks a ref). Added `src/test/matchMedia.ts`. Checked by hand: chips apply at once with count, Esc/outside/tab close, Clear all, resizing across 768px keeps filters with no errors, quick clear stays cleared                                                                                                                                                                                                                                                                                             |
| P1-S22  | Empty-state reset                      | ✅ Done | 2026-12-08 | Variant choice and `feedReset` were already wired in P1-S16; this step syncs the search box. JobSearch tracks the last value it sent, so only outside changes (reset) replace the typed text. Tests fail without the sync (checked). Also checked in headless Chrome under Strict Mode: no-results, reset, 206 jobs back, empty box, clean console                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P1-S23  | End-to-end tests                       | ✅ Done | 2026-12-08 | 26 tests across mobile (Pixel 7) and desktop, 3 clean runs in a row; 2 skipped by design (mobile-only sheet discard, desktop-only Clear all). Own `next dev` on :3100 with `.next-e2e` so it runs next to the normal dev server. Every test fails on console errors. Found and fixed: dev MSW start broke under Strict Mode (worker now starts on module load; requests wait on `waitForMocking()`), and Chrome read the card link as "View job : …" (now an `aria-label`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| P1-S24  | Accessibility and quality review       | ✅ Done | 2026-12-09 | Added `e2e/a11y.spec.ts` (`@axe-core/playwright`): no axe violations (WCAG 2.2 AA) on feed, open sheet, bubbles, no-results and error, light and dark, mobile and desktop; no sideways scroll at 320px or 200% zoom; nothing slides under reduced motion (fades kept, per DESIGN.md 5.4). Lighthouse mobile (prod build, localhost backend): Accessibility 100, Best Practices 100, CLS 0. Performance 82–86 (simulated; observed LCP 0.65s, simulated 3.5s because hydration runs before first paint on localhost), 59–72 with devtools throttling (preloaded fonts compete with CSS; first card render is a 530ms task). Fixes: Sheet loads Framer Motion features lazily (`LazyMotion`, −21KB gz startup JS), preconnect to the API origin. Accepted as done on 2026-12-09 with two follow-ups: Performance ≥ 90 to re-measure once the frontend is deployed (P1-S25 could only measure on localhost), and a VoiceOver/TalkBack pass by hand |
| P1-S25  | Backend contract check and phase close | ✅ Done | 2026-12-09 | Deployed backend `https://job-feed-8k5i.onrender.com` (staging and production) gives the same results as the local backend for 14 queries: search, each filter, combined, past the last page, 422s. In the browser (production build pointed at it, MSW off): search, city, experience, role, Fresher only and combined counts match the API; all 15 pages loaded once to "You've reached the end · 300 jobs"; no console errors. The backend doesn't allow `localhost:3200`, so that browser ran with web security off; a deployed frontend needs its origin in `CORS_ALLOW_ORIGINS`. Open questions 1 and 4 answered (decisions 22, 23). Merged to `main` locally, not pushed                                                                                                                                                                                                                                                                 |

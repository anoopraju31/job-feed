# ROADMAP.md

> **Purpose:** What each phase is: its goal, scope and dependencies. Status lives in `PROGRESS.md`; detailed requirements and steps live in each phase doc.
> **Updating this doc:** Add a phase here when it's decided. Change a phase's scope only before it starts; after that, scope changes go in its phase doc and are noted in the `PROGRESS.md` History.

**Last updated:** 2026-12-07

---

## 1. Product

A mobile-first job board. Users browse job listings, search and filter them, and open a listing on the employer's site. The frontend is a Next.js app that reads from a separately deployed jobs backend.

---

## 2. Phases at a glance

| Phase | Name     | Goal                                                      | Depends on          | Phase doc                                           |
| ----- | -------- | --------------------------------------------------------- | ------------------- | --------------------------------------------------- |
| 1     | Job Feed | Browse, search and filter jobs in an infinite-scroll feed | Backend `GET /jobs` | [PHASE-1-JOB-FEED.md](./phases/PHASE-1-JOB-FEED.md) |

Only Phase 1 is decided. Later phases are added here once their scope is agreed (Section 5 lists candidates).

---

## 3. Phase 1 — Job Feed

### Goal

A home page where a user can scroll through all jobs, narrow them down with search and filters, and open any job on the employer's site, working well on a phone first.

### In scope

| Area            | What's included                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| Project setup   | Next.js (App Router, TypeScript), Tailwind CSS v4 theme, fonts, Redux Toolkit store, linting, testing, MSW       |
| Job feed        | Job cards showing company, title, city, experience and posted date. Each card opens the job's `url` in a new tab |
| Infinite scroll | Next page loads automatically near the bottom, with loading, retry and end-of-list states                        |
| Search          | One search box with debounced input                                                                              |
| Filters         | City and experience. Bottom sheet on mobile, inline chips on desktop. Active filter count and "Clear all"        |
| States          | First-load skeletons, empty results, no jobs at all, first-page error, next-page error                           |
| Theming         | Light and dark mode following the device setting                                                                 |
| Accessibility   | WCAG 2.2 AA contrast, keyboard use, screen reader announcements, reduced motion                                  |
| Docs            | All project docs and the Phase 1 doc                                                                             |

### Out of scope

- Job detail page (cards link to the employer's site)
- Search and filters saved in the URL (shareable links, back button)
- Sorting options
- Manual light/dark toggle
- User accounts, saved jobs, applying in the app
- Server-side loading of the first page

### Dependencies

| Dependency                                                       | Needed for                                    | Status                                                   |
| ---------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------- |
| Backend `GET /jobs` with paging (`page`, `limit`, `total_pages`) | Feed, infinite scroll                         | Available (response shape confirmed from sample)         |
| Search and filter params on the backend                          | Search, filters                               | ✅ Confirmed: `text`, repeatable `city` and `experience` |
| List of experience values                                        | Experience filter                             | ✅ Known (raw values); grouping still open               |
| Source of city filter options                                    | City filter                                   | ✅ Fixed list from the backend's data                    |
| CORS allowing the frontend's origins                             | Calling the backend from the browser          | ✅ `CORS_ALLOW_ORIGINS` on the backend                   |
| Staging backend URL                                              | Contract smoke check before closing the phase | ❓ Not provided                                          |

Open items are tracked in `ARCHITECTURE.md` Section 14. Setup and UI steps can start before they're answered; MSW stands in for the backend until then.

### Done when

- Every acceptance criterion in `PHASE-1-JOB-FEED.md` is met.
- The phase passes the "phase is done" checklist in `CONVENTIONS.md` Section 7.

---

## 4. How a phase is added

1. Agree the phase's goal and rough scope.
2. Add a row to Section 2 and a Phase N section here (goal, in scope, out of scope, dependencies, done when).
3. Create `phases/PHASE-N-<NAME>.md` with the same structure as Phase 1.
4. Add the phase to `PROGRESS.md` with status 📝 Planning.
5. Once the phase doc's steps are approved, work starts on branch `phase-N/<name>`.

A phase starts only after the previous one is ✅ Done, unless both are agreed to run in parallel and don't touch the same files.

---

## 5. Candidate ideas (not decided)

Collected from items left out of Phase 1. They are **not** commitments and have no order; each needs agreement before it becomes a phase.

| Idea                          | Notes                                                   |
| ----------------------------- | ------------------------------------------------------- |
| Job detail page               | Needs a detail endpoint or more fields from the backend |
| Search and filters in the URL | Shareable links and back-button support                 |
| Sorting                       | Newest, relevance, etc. Needs backend support           |
| Server-side first page        | Jobs visible without skeletons on first load            |
| Manual theme toggle           | Design already supports it (`DESIGN.md` Section 4)      |
| Saved jobs                    | Needs storage, and accounts if saved across devices     |

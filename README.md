# job-feed-starter (practice repo for a hiring task)

A job feed for freshers: a Python backend that cleans `data/jobs.json` (325 fictional posts) and serves it over HTTP, and a mobile-first Next.js frontend that browses, searches and filters it. The task is in `ISSUE.md`; what broke and what changed is in `NOTES.md`.

- **Backend:** `jobfeed/` (FastAPI), deployed at `https://job-feed-8k5i.onrender.com`
- **Frontend:** `frontend/` (Next.js), docs in `frontend/docs/`

## Features

### Backend (`jobfeed/`)

- **Clean data**
  - City names are normalized and aliases merged (`Bangalore` → `Bengaluru`, `Gurgaon` → `Gurugram`), case-insensitively.
  - Duplicate posts (same company, title, city and URL) are removed, ignoring case, surrounding spaces and `utm_*` tracking parameters in the URL.
  - Experience is read as the fewest years a post accepts (`0-2 yrs` → 0), with `Fresher` and `Internship` counting as 0.
- **Fresher feed:** posts that accept 0 or 1 years of experience. This is the default; `fresher_only=false` returns every post.
- **`GET /jobs`**, JSON sorted newest first:
  - `text`: search titles and company names; `q`: search titles only
  - `city`: one or more cities (`?city=Pune&city=Remote`), matched after normalizing
  - `role`: one or more roles, matched against job titles (`Software Engineer` matches `Senior Software Engineer`)
  - `experience`: one or more year ranges (`0 - 1 years` … `10+ years`), matched on the fewest years a post accepts
  - `page` and `limit` (up to 100) for paging; the response has `jobs`, `total_jobs`, `page`, `limit` and `total_pages`
  - Invalid values (such as `page=0` or `limit=500`) return `422`
- **CORS:** allowed origins come from `CORS_ALLOW_ORIGINS` (see `.env.example`); the default is the local frontend.
- **Tests:** 35 pytest tests for cleaning, search, filters, the endpoint and CORS.

### Frontend (`frontend/`)

- **Job feed:** cards with title, company, city, experience and posted date, and a View job button that opens the post in a new tab.
- **Infinite scroll:** the next page loads as you reach the end; the list is virtualized, so it stays fast however many jobs load. It ends with "You've reached the end · N jobs".
- **Search:** by title or company, applied after you stop typing (or on Enter), with a clear button.
- **Filters** in a bottom sheet:
  - Fresher only (on by default)
  - City and role: a popular list plus your own values (comma-separated), with selected values listed on top
  - Experience: year-range chips
  - Applied only when you press Show jobs; Clear all resets the choices
  - Dragging the sheet's handle down closes it
- **Active filter bubbles** under the search box, each removable on its own, and a count of active filters on the Filters button.
- **Shareable state:** search and filters are kept in the URL, so links and reloads keep them. Filters are also saved in the browser and come back on your next visit.
- **States:** skeleton cards while loading, a no-results message with a reset, and error messages with Retry (for the first page and for later pages).
- **Light and dark mode** that follow the device setting, with no flash on load.
- **Accessibility:** keyboard-only use, screen reader announcements for loading, result counts, empty and error states, reduced motion respected, WCAG 2.2 AA contrast. No axe violations; Lighthouse Accessibility 100.
- **Tests:** unit tests (Vitest, Testing Library, MSW), end-to-end tests (Playwright, mobile and desktop) and accessibility checks (axe).

## Running it

**Backend** (Python 3.10+):

```bash
pip install -e ".[dev]"
uvicorn jobfeed.api:app --reload   # http://localhost:8000/jobs
pytest -q
```

**Frontend** (Node.js 24.15+):

```bash
cd frontend
npm install
cp .env.example .env.local         # set NEXT_PUBLIC_API_BASE_URL, e.g. http://localhost:8000
npm run dev                        # http://localhost:3000
npm run verify                     # lint, typecheck, unit tests, build, format check
npm run e2e                        # end-to-end tests (run `npx playwright install chromium` once)
```

To work without the backend, set `NEXT_PUBLIC_API_MOCKING=enabled` in `.env.local`; MSW then answers the API in the browser.

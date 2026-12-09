# CONVENTIONS.md

> **Scope:** Project-wide working rules. Applies to every phase.
> **Related:** `ARCHITECTURE.md` (structure, data flow), `DESIGN.md` (tokens, Tailwind rules), `PROGRESS.md` (phase tracker), `phases/PHASE-N-*.md` (steps and step log).
> **Updating this doc:** Change a rule only in its own commit (`docs(conventions): …`), so the reason for the change is easy to find.

---

## 1. The step workflow

Every phase is built as a list of small steps defined in its phase doc. Each step goes through the same loop, and **the next step doesn't start until the current one is committed**.

```
 ┌─────────────┐   ┌──────────────┐   ┌───────────────┐   ┌──────────────┐   ┌──────────────┐
 │ 1. Implement │ → │ 2. Self-check │ → │ 3. Review     │ → │ 4. Commit     │ → │ 5. Next step │
 │  (one step)  │   │  (checklist)  │   │  (approval)   │   │ code + log    │   │              │
 └─────────────┘   └──────────────┘   └───────────────┘   └──────────────┘   └──────────────┘
                          │ fails              │ changes requested
                          └──── back to 1 ─────┘
```

1. **Implement** only what the step describes. Work that belongs to a later step waits for it. If something unplanned is needed, add a new step to the phase doc instead of slipping it in.
2. **Self-check:** run the verification checklist (Section 2) and fix anything that fails.
3. **Review:** present the change for approval: what changed, which files, checklist results, and screenshots for UI steps (mobile 360px, desktop, light and dark).
4. **Commit** after approval only. The same commit includes the code **and** the step's row in the phase doc's step log (Section 6).
5. **Move on** to the next step.

**Step size:** a step should be reviewable in about 10 minutes. As a guide: one component, one hook, one slice or one piece of config; roughly under 300 changed lines, tests excluded. Bigger steps get split.

**Blocked steps:** if a step can't be finished (for example it needs a backend answer), mark it `⏸ Blocked` in the step log with the reason, and move on only if the next step doesn't depend on it.

---

## 2. Verification checklist

Every step must pass **all automated checks** and **the manual checks that apply to it**. Results are reported at the review stage.

### 2.1 Automated (every step)

```bash
npm run lint          # ESLint, zero errors and zero warnings
npm run typecheck     # next typegen + tsc --noEmit, zero errors
npm test              # Vitest, all tests pass
npm run build         # next build succeeds
npm run format:check  # Prettier (incl. Tailwind class order)
```

`npm run verify` runs all five in order and stops at the first failure.

End-to-end tests (`npm run e2e`) run on steps that change user-visible behavior and before a phase is closed.

### 2.2 Manual (steps that touch UI)

| Check                | How                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Mobile layout        | Browser devtools at **360 × 740** (and 390 × 844). No horizontal scroll, nothing cut off |
| Desktop layout       | 1280px wide. Content is centered and within `max-w-feed`                                 |
| Dark mode            | Switch the OS or devtools to dark. Every color changes, nothing is unreadable            |
| Keyboard             | Tab through the new UI. Order makes sense, focus ring is visible, `Esc` closes overlays  |
| Screen reader basics | Accessibility tree in devtools: buttons and links have names, live regions announce      |
| Reduced motion       | Devtools → Rendering → emulate `prefers-reduced-motion`. Nothing animates                |
| Zoom                 | 200% browser zoom. Layout still works                                                    |
| No console errors    | Browser console is clean (no React warnings, no hydration errors)                        |

### 2.3 Data steps (API, store, fetching)

- Unit tests cover the new reducer, selector, hook or helper, including edge cases.
- Network tab shows the expected requests: correct params, no duplicates, no request loops.
- Error and empty cases are checked with MSW (`?__fail=1`, `?__fail=next`, a search with no results).

---

## 3. Git

### 3.1 Branches

- `main` is always in a working state.
- Each phase is built on its own branch: `phase-1/job-feed`, `phase-2/<name>`.
- Step commits go on the phase branch. When the phase is complete, the branch is merged to `main` with a **merge commit** (not squashed), so every step commit stays in history.

### 3.2 Commit messages

[Conventional Commits](https://www.conventionalcommits.org/) with the step ID at the end:

```
<type>(<scope>): <summary> [P<phase>-S<step>]

<optional body: why, not what>
```

| Part      | Rules                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`    | `feat` new behavior · `fix` bug fix · `refactor` no behavior change · `style` formatting only · `test` tests only · `docs` docs only · `chore` tooling, config, dependencies · `perf` performance |
| `scope`   | Area changed: `setup`, `theme`, `store`, `api`, `feed`, `search`, `filter`, `card`, `docs`, …                                                                                                     |
| `summary` | Imperative, lowercase start, no full stop, under 72 characters including the step ID                                                                                                              |
| Step ID   | `[P1-S07]` = Phase 1, Step 7. Two-digit step numbers                                                                                                                                              |

Examples:

```
chore(setup): configure tailwind v4 theme tokens [P1-S03]
feat(store): add jobFeed slice for search and filters [P1-S06]
feat(card): add JobListingCard with external link [P1-S11]
fix(feed): stop next-page fetch after error [P1-S14]
docs(progress): close phase 1 [P1-S18]
```

**Rules**

- **One step = one commit.** If review asks for changes, fix them before committing; don't add "fix review" commits for an unfinished step.
- Fixes found **after** a step was committed get their own commit with the ID of the step being worked on now, and the body says which step it fixes.
- Never commit with failing checks, and never use `--no-verify`.
- Never commit secrets. `.env.local` is git-ignored; `.env.example` lists variable names only.

### 3.3 Finding a step's commit

The step ID in the message is the link between the docs and git history:

```bash
git log --oneline --grep "P1-S07"
```

The step log doesn't store commit hashes, because a commit can't contain its own hash. The step ID does the same job.

---

## 4. Code conventions

### 4.1 Naming

| What                        | Convention                             | Example                                     |
| --------------------------- | -------------------------------------- | ------------------------------------------- |
| Component folder            | PascalCase                             | `JobListingCard/`                           |
| Component file              | `index.tsx` inside its folder          | `JobListingCard/index.tsx`                  |
| Component test              | `index.test.tsx` next to it            | `JobListingCard/index.test.tsx`             |
| Hook                        | camelCase, `use` prefix, own file      | `hooks/useInfiniteScroll.ts`                |
| Utility                     | camelCase, one main function per file  | `lib/formatPostedOn.ts`                     |
| Redux slice                 | camelCase + `Slice`                    | `store/slices/jobFeedSlice.ts`              |
| RTK Query API               | camelCase + `Api`                      | `store/api/jobsApi.ts`                      |
| Action                      | past-tense event                       | `searchChanged`, `filtersApplied`           |
| Selector                    | `select` prefix                        | `selectJobsQueryArgs`                       |
| Types and interfaces        | PascalCase, no `I` prefix              | `Job`, `JobsResponse`                       |
| Props type                  | `<Component>Props`                     | `JobListingCardProps`                       |
| Constants                   | SCREAMING_SNAKE_CASE                   | `PAGE_SIZE`                                 |
| Boolean variables and props | `is`, `has`, `should`, `can` prefix    | `isOpen`, `hasNextPage`                     |
| Event handler props         | `on` + event                           | `onApply`, `onClear`                        |
| Handler functions           | `handle` + event                       | `handleApply`                               |
| Test IDs                    | avoided. Query by role and label first | `getByRole("button", { name: /filters/i })` |

### 4.2 TypeScript

- `strict` and `noUncheckedIndexedAccess` are on. No `any`; use `unknown` and narrow it.
- No non-null assertions (`!`) except in tests.
- Types for API data live in `src/types/`. Component props are declared in the component file.
- Prefer `type` for props and unions, `interface` for API object shapes.
- Use `as const` and `satisfies` for lookup maps (for example Tailwind variant maps).

### 4.3 React

- Function components only, written as `export function JobListingCard(…)`. **Named exports only**; no default exports, except where Next.js requires them (`page.tsx`, `layout.tsx`).
- `"use client"` only at the top of `components/pages/HomePage/index.tsx` and `store/StoreProvider.tsx` (see `ARCHITECTURE.md` Section 4). Add it elsewhere only when a component is rendered directly from a server component.
- Components don't fetch data or read the store unless the architecture says so. In Phase 1, `JobListingsWrapper` reads the query and the header components dispatch actions; everything below them gets props.
- Keep components small. If a component needs more than about 150 lines, split it.
- `useMemo` and `useCallback` only where there's a reason (stable query args, memoized list items, effect dependencies). `React.memo` on list items.
- Side effects belong in hooks under `src/hooks/`, not inline in components, when they're more than a few lines.
- Lists use stable keys from data (`job.id`), never the array index.

### 4.4 Redux

- Only the typed hooks: `useAppDispatch`, `useAppSelector`, `useAppStore`.
- Server data lives in RTK Query only; never copied into a slice.
- Slices hold state shared between components. State used by one component stays in that component.
- Selectors that build objects or arrays use `createSelector`, so components don't re-render on every store change.
- Reducers use Immer-style "mutation" (RTK default). No manual spreads.

### 4.5 Styling (Tailwind)

The full rules are in `DESIGN.md` Section 3 and Section 8. In short:

- Tailwind classes only. No CSS Modules, no inline `style`, no extra `.css` files.
- Only theme tokens. No arbitrary values except the ones `DESIGN.md` names.
- Mobile-first: unprefixed class first, then `sm:`, `md:`, `lg:`.
- No `dark:` for colors; tokens switch automatically.
- Combine classes with `cn()`. Never build class names from strings.

### 4.6 Imports

- Absolute imports with the `@/` alias for anything outside the current folder: `import { cn } from "@/lib/cn"`.
- Relative imports only for a component's own children: `import { JobListingCard } from "./JobListingCard"`.
- Import order (enforced by ESLint): React and Next → external packages → `@/` aliases → relative → types. Blank line between groups.
- No barrel files (`index.ts` that only re-exports) outside component folders.

### 4.7 Comments

- Explain **why**, not what. The code says what.
- `TODO` must include a reason and, if it's planned, a step or phase: `// TODO(P2): replace with job detail link`.
- No commented-out code in commits.

---

## 5. Testing conventions

- Every step that adds logic adds its tests in the same commit.
- Test what the user sees and does (React Testing Library). Avoid testing implementation details like internal state.
- Query priority: `getByRole` → `getByLabelText` → `getByText` → `getByTestId` (last resort).
- Use `userEvent`, not `fireEvent`.
- Network is always mocked with MSW. Tests never call the real backend.
- Each component test covers its states from `DESIGN.md` (for example loading, empty, error, populated).
- Test names describe behavior: `it("shows the end-of-list message when there are no more pages")`.
- Shared helpers live in `src/test/` (`renderWithStore`, fixture builders).

---

## 6. Documentation upkeep

| When                                     | Update                                                        | In the same commit as                              |
| ---------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------- |
| A step is committed                      | Phase doc: tick the step in the step log, with date and notes | The step's code                                    |
| A phase starts                           | `PROGRESS.md`: status → In progress, start date, total steps  | First step of the phase                            |
| Steps completed change                   | `PROGRESS.md`: steps done count                               | Each step commit                                   |
| A step is added, split or removed        | Phase doc: implementation steps and step log                  | The commit that needs it, or a `docs(plan)` commit |
| Architecture or data flow changes        | `ARCHITECTURE.md` section + decision log row                  | The code change                                    |
| A token or component is added or changed | `DESIGN.md` section + changelog row                           | The code change                                    |
| An open question is answered             | Move it from "Open questions" to the decision log             | The code change it affects, or a `docs` commit     |
| A phase is completed                     | `PROGRESS.md`: status → Done, end date. `ROADMAP.md`: status  | The phase-closing commit                           |

**Step log row format** (in the phase doc):

```markdown
| ID     | Step           | Status  | Date       | Notes                            |
| ------ | -------------- | ------- | ---------- | -------------------------------- |
| P1-S07 | JobListingCard | ✅ Done | 2026-12-09 | Internship tag uses primary tint |
```

Statuses: `⬜ Todo` · `🔄 In progress` · `👀 In review` · `✅ Done` · `⏸ Blocked`.

---

## 7. Definition of done

**A step is done when:**

- [ ] It does what the phase doc says, and nothing more.
- [ ] All automated checks pass (Section 2.1).
- [ ] The manual checks that apply pass (Section 2.2, Section 2.3).
- [ ] Tests for new logic are included.
- [ ] It's approved in review.
- [ ] It's committed with the correct message and step ID, with the step log and `PROGRESS.md` updated in the same commit.

**A phase is done when:**

- [ ] Every step is `✅ Done` (or explicitly dropped with a reason in the step log).
- [ ] All acceptance criteria in the phase doc are met.
- [ ] `npm run e2e` passes on mobile and desktop viewports.
- [ ] The contract smoke check against the real staging backend passes (`ARCHITECTURE.md` Section 10).
- [ ] `ROADMAP.md`, `PROGRESS.md`, `ARCHITECTURE.md` and `DESIGN.md` reflect what was actually built.
- [ ] The phase branch is merged to `main`.

---

## 8. Tooling reference

| Script                 | Command                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`          | `next dev`                                                                               |
| `npm run build`        | `next build`                                                                             |
| `npm run lint`         | `eslint . --max-warnings 0`                                                              |
| `npm run typecheck`    | `next typegen && tsc --noEmit`                                                           |
| `npm test`             | `vitest run`                                                                             |
| `npm run test:watch`   | `vitest`                                                                                 |
| `npm run e2e`          | `playwright test`                                                                        |
| `npm run format`       | `prettier --write .`                                                                     |
| `npm run format:check` | `prettier --check .`                                                                     |
| `npm run verify`       | `npm run lint && npm run typecheck && npm test && npm run build && npm run format:check` |

Requirements: Node.js 24.15 or newer (Vitest 5 and jsdom 31 need it), npm 10 or newer. Versions are pinned in `package.json` (`engines`, `packageManager`).

- `package-lock.json` is committed, and only npm is used (no `yarn.lock` or `pnpm-lock.yaml`).
- Use `npm ci` for clean installs (CI and fresh clones); it installs exactly what the lockfile says.
- Adding a dependency: `npm install <pkg>` (or `npm install -D <pkg>` for dev tools), in the commit of the step that needs it.

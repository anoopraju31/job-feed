# PROGRESS.md

> **Purpose:** One place to see which phases are done, in progress or still to come.
> **Detail:** Step-by-step progress for a phase is in that phase's doc, under "Step log".
> **Updating this doc:** Follow `CONVENTIONS.md` Section 6. This file is updated in the same commit as the change it records.

**Last updated:** 2026-12-08

---

## 1. Phases

| Phase | Name     | Status         | Steps done | Started    | Completed | Branch             | Phase doc                                           |
| ----- | -------- | -------------- | ---------- | ---------- | --------- | ------------------ | --------------------------------------------------- |
| 1     | Job Feed | 🔄 In progress | 5 / 25     | 2026-12-08 | —         | `phase-1/job-feed` | [PHASE-1-JOB-FEED.md](./phases/PHASE-1-JOB-FEED.md) |

"Steps done" shows `—` for the total until the phase doc's step list is approved.

**Statuses**

| Status         | Meaning                                                                     |
| -------------- | --------------------------------------------------------------------------- |
| 📝 Planning    | Phase doc is being written or reviewed. No code yet                         |
| 🔄 In progress | First step started. Steps are being built, reviewed and committed           |
| 🧪 Closing     | All steps done. Running the phase-level checks (`CONVENTIONS.md` Section 7) |
| ✅ Done        | All checks passed and the branch is merged to `main`                        |
| ⏸ On hold      | Paused. The reason is in the History below                                  |

---

## 2. Current focus

**Phase 1 — Job Feed:** writing the project docs before any code.

| Doc                          | Status      |
| ---------------------------- | ----------- |
| `DESIGN.md`                  | ✅ Approved |
| `ARCHITECTURE.md`            | ✅ Approved |
| `CONVENTIONS.md`             | ✅ Approved |
| `PROGRESS.md`                | ✅ Approved |
| `ROADMAP.md`                 | ✅ Approved |
| `phases/PHASE-1-JOB-FEED.md` | ✅ Approved |

**Waiting on:** backend answers listed in `ARCHITECTURE.md` Section 14 (endpoint URL, search and filter param names, experience values, city list source, CORS, auth). Steps that depend on them can't be finished until they're answered.

---

## 3. History

Newest first. One line for each phase event: started, closed, put on hold, or a change of scope.

| Date       | Phase | Event                                                                                                   |
| ---------- | ----- | ------------------------------------------------------------------------------------------------------- |
| 2026-12-08 | 1     | Phase started on `phase-1/job-feed` with P1-S01                                                         |
| 2026-12-07 | 1     | Planning started. Project docs drafted: `DESIGN.md`, `ARCHITECTURE.md`, `CONVENTIONS.md`, `PROGRESS.md` |

---

## 4. How to update this file

| When                                   | What to change                                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Phase doc approved                     | Fill in the total in "Steps done" (for example `0 / 18`)                                           |
| First step of a phase starts           | Status → 🔄 In progress, add the Started date, add a History row                                   |
| Each step is committed                 | Increase "Steps done" and update "Last updated"                                                    |
| All steps done                         | Status → 🧪 Closing                                                                                |
| Phase checks pass and branch is merged | Status → ✅ Done, add the Completed date, add a History row, and update the status in `ROADMAP.md` |
| A new phase is planned                 | Add a row to Section 1 (status 📝 Planning) and a History row                                      |
| A phase is paused                      | Status → ⏸ On hold, with the reason in a History row                                               |

Section 2 always describes the phase currently being worked on, and is replaced when the next phase starts.

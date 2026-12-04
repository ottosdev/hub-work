---
demand: 0004-task-people-blocked-column
from: developer
to: orchestrator
mode: build
created: 2026-12-02
updated: 2026-12-02
tasks_done: [T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-12]
tasks_open: [T-10, T-11]
verdict: warning
---

# Handoff 08 · developer → orchestrator

## What was done
- Migration 003 (`is_blocked`, `people`, `task_people`, data step `ensureBlockedColumns` exported and idempotent), Kysely types, `Column.isBlocked`, 5 default columns, seed, new-task destination (0016), people repository and resolver, `Task.people`, zod `peopleSchema` (counts after dedupe), `GET /api/people`, `usePeople`, MSG-03 text (T-01 to T-09, T-12).
- UI written for T-10 (field "Pessoas" in `TaskSheet`) and T-11 (initials and "+N" in the card), pure functions in `people.ts`.

## What was not done
- T-10 and T-11 stay open: not seen in a browser (no preview here) and their "Done when" needs the qa tests T-17. Typecheck, lint and build pass.
- `npm run test:pg`: no Docker here. Postgres not run.

## Files changed
- `src/server/db/migrations/003_people_blocked_column.ts` (new, T-01, T-02)
- `src/server/db/types.ts`, `src/lib/types.ts` (changed, T-01, T-03, T-06, T-07)
- `src/server/repositories/kysely/boards.ts` (changed, T-03); `.../tasks.ts` (changed, T-05, T-07); `.../people.ts` (new, T-06); `.../types.ts`, `.../index.ts` (changed, T-06, T-07)
- `src/server/db/seed.ts` (changed, T-04; also clears `task_people` and `people`)
- `src/server/schemas.ts`, `src/app/api/tasks/route.ts`, `src/app/api/tasks/[id]/route.ts` (changed, T-08)
- `src/app/api/people/route.ts` (new), `src/lib/queries.ts` (changed, T-09)
- `src/features/kanban/TaskSheet.tsx` (changed, T-10), `KanbanCard.tsx` (changed, T-11), `people.ts` (new, T-10, T-11)
- `src/features/projects/ProjectsView.tsx` (changed, T-12)
- `src/lib/people.ts` (new, not in plan): `personKey` and `normalizePeople` shared by server and screen, so the key rule (decision 0011) lives once.
- `tests/repositories.test.ts` (changed, not in plan): two existing tests used column index 3 for Concluído; now index 4 because of the 5 columns. Index change only.

## Checks run
| Command | Result | Proves |
|---|---|---|
| `npm run typecheck` | passed | nothing broke |
| `npm run lint` | 0 errors, 1 old warning (`tests/repositories.test.ts`) | nothing broke |
| `npm test` | 15 of 15 passed | nothing broke |
| `npm run build` | compiled | nothing broke |
| scratch script, SQLite memory (deleted) | passed | T-01 up/down; T-02 legacy board migrated, rerun no-op, renamed/extra/done cases; T-05; T-06, T-07 (Ana/ana/Aná, replace, delete keeps person) |
| scratch script on `peopleSchema` | passed | T-08 limits: 60 ok, 61 no, empty no, 10 ok, 11 no, "Ana" twice + 9 ok |
| `db:reset`, `db:seed`, `db:migrate` on a temp SQLite file | passed | T-04: each board has 5 columns, 1 blocked |

## Open questions
- Should `npm run db:migrate` be run on `data/workhub.db`? I did not touch it. Suggestion: the user runs it (Risks in plan).

## Risks and requests outside the demand folder
- Data step is exported as `ensureBlockedColumns(db)` from the 003 migration file; qa uses it for AC-03 and AC-22. [confirmed] (code)
- Enter in the people field picks the highlighted suggestion (first option by default, as in the prototype); a comma adds the typed text. [inferred] (prototype)

## Verdict
- warning: backend done and checked; T-10, T-11 need a visual check; Postgres suite not run (no Docker).

# Task Manager milestone: implementation in progress

- [x] Personal, owner-scoped task create/list/edit/delete using existing Firestore records repository.
- [x] Complete/uncomplete checkbox persists using existing repository.
- [x] Priority, notes, due date and recurrence rule preview; loading, empty and save-error states.
- [x] Added task-validation unit tests, including preservation of recurring-task bookkeeping during edits.
- [x] Added editable subtask checklists with input validation and safe loading of legacy tasks.
- [x] Reset completed subtasks when a recurring task advances to its next occurrence.
- [x] Added bulk priority updates for selected personal tasks, with a reload and explicit warning if a partial save fails.
- [ ] Connect TaskManager to navigation only after full build, rules, persistence and mobile accessibility tests pass.
- [x] Wire recurring completion through the owner-scoped idempotent transaction.
- [ ] Verify Firestore transaction behavior in the emulator and authenticated task-screen browser flows.
- [ ] Reminder scheduling remains inactive; it is not part of this implementation.
- [ ] Test narrow viewport, keyboard, sign-out, re-login, wrong-owner denial and interrupted network.

The recurrence selector stores a rule and previews a next date but does **not** automatically generate a future task. This distinction is visible in the UI. No deployment or feature release.

## 2026-12-25 — Approved task improvements
- [x] Task subtasks can be added, removed and checked while editing; persisted data is validated instead of silently discarded.
- [x] Bulk-edit task priority is available for explicitly selected personal tasks; partial failures are surfaced and the latest records are reloaded.
- [x] Recurring tasks reset subtask completion for the next occurrence, and task edits retain recurrence completion bookkeeping.
- [x] `npm run build` passed with the existing large-chunk advisory. Six focused unit-test files passed (33 tests), covering recurrence, transaction behavior, task state and grocery planning.
- [ ] The broader Storybook browser suite has unresolved Chromium connection/timeouts; e2e server startup and Firestore emulator access were unavailable in this environment. Tasks remain hidden and unreleased.

# Task Manager milestone: implementation in progress

- [x] Personal, owner-scoped task create/list/edit/delete using existing Firestore records repository.
- [x] Complete/uncomplete checkbox persists using existing repository.
- [x] Priority, notes, due date and recurrence rule preview; loading, empty and save-error states.
- [x] Added six task-validation unit tests (not yet run).
- [ ] Connect TaskManager to navigation only after full build, rules, persistence and mobile accessibility tests pass.
- [ ] Add subtasks, bulk editing, recurrence completion semantics, reminder scheduling and idempotency tests.
- [ ] Test narrow viewport, keyboard, sign-out, re-login, wrong-owner denial and interrupted network.

The recurrence selector stores a rule and previews a next date but does **not** automatically generate a future task. This distinction is visible in the UI. No deployment or feature release.

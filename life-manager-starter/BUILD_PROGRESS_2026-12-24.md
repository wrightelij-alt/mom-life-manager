# Build progress, 2026-12-24: post-survey milestone ledger

## Completed code commits, not release claims
- [x] Exact Lavender Mist and Obsidian Lavender palettes, theme toggle and browser-local persistence.
- [x] Today dashboard read-only owner-scoped Firestore summaries, loading/empty/error states.
- [x] Survey approvals separated from releases; generic prototype modules remain hidden.
- [x] Registry test updated to post-survey approval state following reported CI failure.
- [x] Recurrence date engine and eight tests; user-reported GitHub Actions run passed all eight.
- [x] Personal Task Manager CRUD and completion UI prototype; six validation tests written.
- [x] Weekly Meal Planner CRUD prototype; seven date/meal tests written.
- [x] Exercise Planner CRUD prototype; six validation tests written.
- [x] Private Prayer Intentions CRUD prototype.
- [x] Multiple named Grocery Lists CRUD/checkoff prototype; five validation tests written.

## Still blocked or unfinished
- [ ] Verify fresh GitHub Actions build, all unit tests, emulator security tests and browser tests for latest commits.
- [ ] Integrate task, meal, grocery, exercise and prayer components into navigation **only after tests**; they are currently hidden.
- [ ] Implement task recurrence completion/idempotency, subtasks, bulk editing and reminders.
- [ ] Meal rotation, grocery-list generation, drag-and-drop and prep workflow.
- [ ] Exercise goals and progress tracking.
- [ ] Catholic Home Dashboard, verified Mass readings, liturgical calendar and prayer routines.
- [ ] Google Calendar OAuth integration within dashboard/tasks, not separate page.
- [ ] Full survey feature ledger commit after privacy review; maintain Maybe/No/Not sure/blank exclusions.
- [ ] Test actual phone and desktop, 320px, keyboard, accessibility, offline/slow connection, data recovery and wrong-owner denial.
- [ ] Confirm exposed temporary test-account credentials were rotated or deleted.
- [ ] Obtain Mom's first-release scope approval; no deployment until release gate.

No paid services, AI assistant, patient data, confidential hospital records, or family sharing were added.

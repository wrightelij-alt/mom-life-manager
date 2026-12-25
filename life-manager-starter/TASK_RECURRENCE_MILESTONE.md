# Atomic task completion milestone, 2026-12-24

- [x] Pure transition for one-off completion and recurring due-date advancement.
- [x] Six transition tests written, including stale/duplicate attempts.
- [x] Firestore transaction reads current owner-scoped task and checks expected due date before update.
- [x] Wire transaction to TaskManager; completing a recurring task atomically advances the due date once and refreshes stale state.
- [x] Reset subtask checkboxes when a recurring occurrence advances; preserve completion count and prior due date when editing the task.
- [ ] Test concurrent devices and network retries against emulator and owner-only rules.
- [ ] Add completed-occurrence history UI and reminders only after verified requirements.

## 2026-12-25 — Verification
- [x] `npm run build` passed with the existing large-chunk advisory.
- [x] Focused recurrence, transition, transaction, task-validation, subtask and meal-grocery tests passed: 33 tests across six files.
- [ ] Firestore emulator transaction coverage remains unverified because Java is unavailable. Full Storybook browser tests also report Chromium connection/timeouts; no release or navigation exposure.

Design choice requiring validation: recurring completion advances the existing task's due date and records last completed due date plus a count, rather than creating a separate future task. This code is not yet exposed. No deployment.

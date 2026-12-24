# Atomic task completion milestone, 2026-12-24

- [x] Pure transition for one-off completion and recurring due-date advancement.
- [x] Six transition tests written, including stale/duplicate attempts.
- [x] Firestore transaction reads current owner-scoped task and checks expected due date before update.
- [ ] Wire transaction to TaskManager after validation of desired recurrence completion semantics and test results.
- [ ] Test concurrent devices and network retries against emulator and owner-only rules.
- [ ] Add completed-occurrence history UI and reminders only after verified requirements.

Design choice requiring validation: recurring completion advances the existing task's due date and records last completed due date plus a count, rather than creating a separate future task. This code is not yet exposed. No deployment.

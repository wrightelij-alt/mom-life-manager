# Recurrence engine checkpoint, 2026-12-24

- [x] Implemented pure date-only next-occurrence function for none/daily/weekly/monthly/yearly, including month-end clamping and leap years.
- [x] Added eight unit test cases (written, not yet executed).
- [ ] Execute Vitest and TypeScript/Vite build in CI or local environment.
- [ ] Connect recurrence to owner-scoped Firestore task completion workflow with idempotent writes, conflict handling, and tests. Do not expose recurrence UI before this is complete.
- [ ] Define reminder delivery constraints and offline behavior before promising reminders.

This is a domain utility, not a completed recurring task feature. No deployment.

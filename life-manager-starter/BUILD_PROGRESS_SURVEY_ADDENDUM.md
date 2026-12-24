# Survey implementation progress addendum, 2026-12-24

## Milestone: exact visual themes
- [x] Lavender Mist and Obsidian Lavender tokens added verbatim; authenticated toggle and browser-local preference added.
- [ ] Fresh build, accessibility contrast and phone/desktop manual checks.

## Milestone: first Today dashboard slice
- [x] Added authenticated read-only Today dashboard using existing owner-scoped Firestore records.
- [x] Date, today's open tasks, overall completion percentage, meal entries and chores; loading, empty and error states.
- [x] Clearly labels Calendar, weather and Mass readings as not connected. No invented data.
- [x] No optional prototype modules released. Survey-approved capability IDs distinguished from released IDs.
- [ ] Fresh TypeScript/Vite build and browser tests.
- [ ] End-to-end validation of dashboard data on actual phone and desktop.
- [ ] Dedicated task CRUD, completion UI, recurrence, reminders, subtasks, bulk edit and tests.
- [ ] Meal planner, exercise and spiritual feature vertical slices.
- [ ] Google Calendar OAuth feasibility, safe integration and explicit permissions.
- [ ] Backup/restore, offline failure, current CI, rules emulator and release approval.

Important: The dashboard reads existing generic records and does not implement recurring tasks or external integrations. Do not mark it as fully tested or production-ready. No deployment or paid services.

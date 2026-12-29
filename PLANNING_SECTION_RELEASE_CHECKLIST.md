# Planning section: implementation and release checklist

Source: MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md and Mom's survey Want decisions. Exact detailed feature requirements remain authoritative in the local Complete Survey Feature Ledger (Excel).xlsx; this repository branch does not contain that private workbook.

## Six approved pages
1. Master Calendar: development-only local personal events and unified date view of saved tasks, chores, meals, exercise. **Google Calendar OAuth sync is not implemented.** Mom prefers integration within planning/dashboard, not a redundant standalone external calendar.
2. Task Manager: existing recurring tasks, subtasks, priorities, bulk priority changes and persistence.
3. Projects: private create/edit/delete, target dates, notes, completion state.
4. Goals: private create/edit/delete, target dates, notes, completion state.
5. Habit Tracker: private create/edit/delete and per-day check-in history.
6. Routines: private create/edit/delete and per-day check-in history.

## Release blockers and next implementation slices
- [ ] Reconcile each page's full checkbox/free-text survey requirements against the detailed ledger. These are working foundational workflows, not proof of full feature parity.
- [ ] Add real Google Calendar OAuth integration only after confirming free scopes, consent, refresh/token handling, privacy and error cases; never invent synced events.
- [ ] Add authenticated end-to-end CRUD and persistence tests for all Planning pages, recurrence edge cases, and cross-user access.
- [ ] Verify per-day check-ins across local timezone changes, DST and multiple devices; current comma-separated date history is a minimal initial implementation.
- [ ] Verify goal/project milestones, reminders and routines against exact approved survey requirements before calling them complete.
- [ ] Confirm mobile/desktop visual, keyboard, screen-reader and drag-navigation usability.
- [ ] Run CI build, unit, browser, survey and Firestore rules checks on this branch.
- [ ] Run export/restore and recovery verification and obtain explicit release approval.

All pages are development-only. No paid services, production deployment, clinical data or family sharing.

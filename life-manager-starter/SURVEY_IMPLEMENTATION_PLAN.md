# Survey implementation plan, 2026-12-24

Source: completed Google Forms CSV (one response, 534 columns, 261 page decision occurrences including repeated DPC section). Exact raw responses are in the local survey export and generated audit files; do not treat this summary as a substitute for the raw response.

## Page decisions
- Want: 102
- Maybe: 13
- No: 115
- Not sure: 1
- Unanswered: 30

No and unanswered pages are not approved. Maybe and Not sure require clarification. Do not interpret the repeated, mostly blank DPC section as approval. Preserve checkbox text and free text without splitting on commas blindly.

## Exact user preferences
- Main purpose: "Organizing the multiple things I need to keep track of in one place and prioritize them"
- Existing app: "I like Google tasks because it automatically repeats my tasks"
- Sharing: "none"
- Devices: "Phone, Computer"
- Appearance: "I prefer lavender and grey"
- Top pages: "Overall dashboard, meal planning, exercise, spiritual"
- Build first: "personal before dpc"
- Work together: "calendars and tasks"
- Master Calendar custom answer: "can we integrate my google calendar without having a separate calendar page"

## Prioritized implementation proposal
1. P0: maintain owner-only Firebase rules, no unapproved routes, error handling, tests, export/restore and recovery verification.
2. P1: Today Dashboard: date, weather, Mass readings, today's events, top priorities, dinner, task list and daily chores. Only show actual functioning widgets, with external data clearly unavailable until verified.
3. P1: Task Manager: tasks, subtasks, due dates, priorities, recurrence, reminders, bulk edit. Prioritize repeat behavior because Mom explicitly values Google Tasks repeating automatically.
4. P1: Meal Dashboard and Weekly Meal Planner: meals, groceries, prep, breakfast/lunch/dinner, repeat weeks, meatless Fridays, shopping list.
5. P1: Exercise Planner and Catholic Home Dashboard / Daily Mass Readings, built as tested slices.
6. P1 dependency: Google Calendar integration inside dashboard/task flows, not a separate calendar page. Research free OAuth, scopes, quotas and permissions before implementation; never fake sync.
7. P2: remaining Want pages, tracked individually in the full survey ledger; defer until complete vertical slices can be tested.

## Constraints
- No family sharing; no paid services or AI assistant.
- No patient-identifiable clinical or confidential hospital data. DPC only administrative/nonclinical and later than personal features.
- Phone and desktop UX, lavender/grey palette, accessible controls.
- No feature is implemented or released merely because the survey marks it Want.
- No production deployment until build, tests, Firestore rules, mobile QA, export/restore and release approval pass.

## Progress checklist
- [x] Parse all CSV columns and distinguish Want/Maybe/No/Not sure/blank.
- [x] Document exact preferences, exclusions and prioritized implementation plan.
- [ ] Commit full raw survey mapping and individual feature ledger through a privacy-reviewed workflow.
- [ ] Compare module registry and routes against survey selections.
- [ ] Build and test first approved complete vertical slice (Today and recurring tasks).
- [ ] Build and test meal, exercise and Catholic slices.
- [ ] Evaluate Calendar integration without separate page.
- [ ] Run current CI, security emulator, manual phone/desktop, offline and recovery tests.
- [ ] Confirm rotation/deletion of previously exposed temporary test accounts.
- [ ] Obtain first-release approval; only then consider deployment.

Historical live Firebase owner-only CRUD and prior browser tests were reported in BUILD_PROGRESS.md. They were not rerun for the survey analysis.

## 2026-12-25 — Integrated local verification
- [x] Production build passed with the existing large-chunk advisory; unit tests passed (16 files, 76 tests).
- [x] App Playwright passed (4 tests), survey import tests passed (3 tests), and the responsive design matrix passed (64 tests, 14 expected skips).
- [x] Firestore emulator security tests passed (6 tests) using a temporary checksum-verified Temurin 25 JRE.
- [ ] These local checks do not constitute fresh remote CI, authenticated task/meal flows, physical-device/accessibility checks, recovery verification, or release acceptance.
- No modules were released and no deployment or push was performed.

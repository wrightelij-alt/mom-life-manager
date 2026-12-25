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
- [x] Task completion now uses the atomic compare-and-advance helper; recurring tasks advance their due date once, with four focused transaction tests passing.
- [ ] Add Firestore-emulator and browser integration coverage; implement subtasks, bulk editing and reminders. Keep Tasks hidden until the full UI/security acceptance gate passes.
- [ ] Meal rotation, grocery-list generation, drag-and-drop and prep workflow.
- [ ] Exercise goals and progress tracking.
- [ ] Catholic Home Dashboard, verified Mass readings, liturgical calendar and prayer routines.
- [ ] Google Calendar OAuth integration within dashboard/tasks, not separate page.
- [ ] Full survey feature ledger commit after privacy review; maintain Maybe/No/Not sure/blank exclusions.
- [ ] Test actual phone and desktop, 320px, keyboard, accessibility, offline/slow connection, data recovery and wrong-owner denial.
- [ ] Confirm exposed temporary test-account credentials were rotated or deleted.
- [ ] Obtain Mom's first-release scope approval; no deployment until release gate.

No paid services, AI assistant, patient data, confidential hospital records, or family sharing were added.

## 2026-12-25 — Recurring task completion integration
- [x] TaskManager now calls the existing owner-scoped atomic completion transaction; stale completions refresh the task list and report the conflict.
- [x] The approved Tasks selection routes to TaskManager, but `releasedModuleIds` remains empty, so no module has been exposed in navigation.
- [x] Four focused transaction tests passed; full `npm test` passed (14 files, 67 tests), `npm run build` passed with the existing large-chunk advisory, and `npm run test:e2e` passed (4 tests).
- [ ] Browser/UI and live Firestore-emulator integration testing, plus remaining Tasks features and Mom's release approval, are still required.

## 2026-12-24 — Local verification follow-up
- [x] `npm test`: 13 files and 63 tests passed.
- [x] `npm run build`: passed; one large-chunk advisory remains.
- [x] `npm run build-storybook`: passed; one large-chunk advisory remains.
- [x] `npm run test:design`: 40 passed and 2 intentionally skipped for touch-only interactions; covers 320px, 390px, 768px, 1440px, 1920px and touch emulation.
- [x] `npm run test:e2e`: 4 passed after isolating its no-Firebase server from local `.env.local` configuration.
- [x] `npm run test:survey`: 3 passed.
- [ ] `npm run test:rules` could not start because Java is unavailable. No emulator authorization result is claimed for this run.
- [ ] Remote CI, physical-device QA, test-account credential cleanup, data restore verification and owner release approval are still outstanding. No module exposure or deployment.

## 2026-12-25 — UI design system verification
- [x] `npm run build`: passed; Vite emitted the existing large-chunk advisory.
- [x] `npm test`: 13 files and 63 tests passed.
- [x] `npm run build-storybook`: completed successfully; Vite emitted the large-chunk advisory.
- [x] `npm run test:design`: 46 passed, 2 intentionally skipped on the touch-only project; covers 320px, 390px, 768px, 1440px, 1920px and 390px touch emulation.
- [x] Automated checks covered both approved themes, overflow, desktop hover/leave and keyboard navigation, touch tap, pointer click threshold/cancel, drag persistence/clamping after resize/reload, and reduced motion.
- [x] Axe passed in both themes; Tab, Shift+Tab, Enter, Space and Escape behaviors passed browser automation.
- [x] `npm run test:e2e`: 4 passed; `npm run test:survey`: 3 passed; `npm run test:rules`: 6 emulator tests passed with temporary checksum-verified Temurin 25.
- [ ] Physical-device testing, manual screen-reader/contrast checks, fresh remote CI, test-account cleanup, restore verification and release approval remain outstanding. No deployment or newly exposed modules.

## 2026-12-25 — Validation status correction
The earlier worktree handoff recorded the emulator result as unknown. The final `npm run test:rules` run completed successfully: all 6 Firestore rules tests passed. Java 25 was provided from a temporary checksum-verified JRE and removed afterward; no system-wide Java installation was made.

## 2026-12-25 — Recurrence and approved task improvements
- [x] Recurring completion remains wired to the owner-scoped atomic transaction; subtask progress resets on the next recurrence and edits preserve completion bookkeeping.
- [x] Added editable subtasks and selected-task bulk priority updates; malformed saved subtasks and partial bulk failures are surfaced.
- [x] `npm run build` passed with the existing large-chunk advisory (final bundle 916.71 kB).
- [x] Focused recurrence/task/grocery unit tests passed: 33 tests across six files.
- [ ] Full `npm test` did not complete cleanly: 71 tests passed and four Storybook story tests timed out; retrying with a local Storybook server still hit a Chromium session connection timeout. No app assertion failure was reported.
- [ ] `npm run test:e2e` failed because Playwright's webServer did not start within 30 seconds; retries also timed out during page load. `npm run test:rules` could not start because Java is unavailable.
- [ ] Emulator transaction coverage, authenticated task/meal UI tests, physical-device/accessibility checks and release approval remain open. Task and meal modules remain unreleased.

## 2026-12-25 — Meal ingredients connected to grocery lists
- [x] Meal plans now store comma/newline-separated ingredients; users review the destination list and generated items before adding anything.
- [x] Grocery generation deduplicates ingredients case-insensitively and skips items already in the selected list. New items default to quantity 1 and category `other`; no retailer or paid service is involved.
- [x] After the task milestone commit, `npm run build` passed with the existing large-chunk advisory (916.71 kB bundle), and the focused six-file suite passed (33 tests).
- [ ] Authenticated meal/grocery browser and emulator tests remain unverified; both modules remain hidden pending acceptance gates.

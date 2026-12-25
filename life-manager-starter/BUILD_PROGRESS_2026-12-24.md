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

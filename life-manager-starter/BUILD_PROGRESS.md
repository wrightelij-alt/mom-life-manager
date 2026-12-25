# Build progress

## Verified or completed
- [x] Firebase Spark, Firestore `nam5`, published owner-only rules
- [x] Developer live test-account sign-in, dummy create/read/update/sign-out/delete passed
- [x] Live second-account read, create/overwrite, update and delete all denied
- [x] Dummy record cleanup passed
- [x] Developer production audit reported 0 vulnerabilities and local production build passed (at time of test)
- [x] Browser CI run #35 passed four phone/desktop smoke tests (earlier commit)
- [x] Developer reports local application runs perfectly after UI sign-in/reload/sign-out instructions (user-reported)
- [x] `life-manager-starter/package-lock.json` committed; CI install commands changed from `npm install` to `npm ci` for reproducibility
- [x] Production dependency audit gate added to CI
- [x] Travel and connection failure test cases documented in `TRAVEL_TEST_CASES.md`
- [x] Pre-survey readiness gates documented in `PRE_SURVEY_READINESS.md`
- [x] Credential, backup, restore, and rollback planning documented in `SECURITY_AND_RECOVERY.md`
- [x] Keyboard skip link, active navigation indication, and visible link focus styling implemented (not yet independently tested)
- [x] Offline connectivity warning and save-failure form retention implemented (not equivalent to offline sync)
- [x] Unapproved modules remain hidden; no hosting release performed

## 2026-12-24 — Storybook browser tests repaired
- [x] Confirmed React and React DOM are both `18.3.1` with a single deduplicated installation; Vite `6.4.6`, Vitest and `@vitest/browser-playwright` `5.1.2`, and Storybook `11.1.0` are mutually compatible.
- [x] Deduplicated React/React DOM and explicitly optimized both React JSX runtimes in Vite and Storybook's Vite configuration. This prevents late optimization reloads from splitting React's hook dispatcher.
- [x] `npm run build` passed; Vite emitted only the existing large-chunk advisory.
- [x] `npm test` passed: 12 files and 62 tests, including all 54 existing application tests and 8 Storybook browser tests. No failed tests, unhandled errors, invalid-hook errors, or React `act(...)` warnings.
- [x] `npm run build-storybook` completed successfully; Vite emitted only the large-chunk advisory.

## Open gates
- [ ] Confirm latest full GitHub Actions run is green after lockfile/`npm ci` and accessibility changes
- [ ] Re-run production audit and triage seven previously reported moderate development-only `glob`/`minimatch` findings; avoid forced breaking changes
- [ ] Rotate/delete both temporary test accounts whose passwords were previously exposed (not confirmed)
- [ ] Perform manual accessibility and actual-device checks (keyboard, 320px, zoom, screen reader, contrast, touch)
- [ ] Run interrupted-network travel tests with dummy data; check retries, duplicate prevention, and ambiguous saves
- [ ] Choose, implement, and verify backup/export plus restore procedure before real personal data
- [ ] Review hosting, Firebase authorized domains, permissions, rollback and costs before any release
- [ ] Receive Mom's survey, explicitly approve modules, implement and test only approved features
- [ ] Obtain release approval before deployment or use with real personal data

## 2026-12-22 — Pre-survey preparation updated
Dependency lockfile is present in the repository; CI now uses `npm ci` in build, unit, Firestore emulator, and browser jobs. Documentation added for travel tests, readiness, and security/recovery. Keyboard navigation improvements committed. These changes have not yet been confirmed by a new full CI run or manual device testing. No backup, automatic offline synchronization, deployment, or Mom-approved feature is claimed.

## 2026-12-22 — Local app acceptance reported
Developer reports the application runs perfectly following instructions to test the local UI, sign-in, refresh, and sign-out. Treat as user-reported acceptance, not independent confirmation of every individual interaction or production readiness. No optional modules approved or released.

## 2026-12-22 — Live cross-owner authorization verified
Developer ran `node scripts/verify-live.mjs` with two distinct Firebase test accounts. Terminal reported PASS for owner sign-in, dummy record create/read/update, sign-out, second-account read denial, second-account create/overwrite denial, second-account update denial, second-account delete denial and owner cleanup. Firestore `PERMISSION_DENIED` log entries are expected for intentionally rejected writes, not failed tests. No test-account passwords stored in this file.
Security follow-up: Temporary test-account passwords appeared in a conversation transcript; rotate both credentials or delete/recreate the test accounts before further testing. Never reuse these passwords elsewhere. Clearing shell environment variables does not retract already shared text.
Other status: Seven moderate npm development dependency findings were previously reported; the previous production audit returned zero vulnerabilities. Live mobile acceptance and production deployment remain unverified. No optional modules approved or released.

## 2026-12-25 — UI design system verification
- [x] `npm run build`: passed; Vite emitted the existing large-chunk advisory.
- [x] `npm test`: 13 files and 63 tests passed.
- [x] `npm run build-storybook`: completed successfully; Vite emitted the large-chunk advisory.
- [x] `npm run test:design -- --workers=1 --trace=off`: 40 passed, 2 intentionally skipped on the touch-only project; the config owns the Storybook server lifecycle and covers 320px, 390px, 768px, 1440px, 1920px and 390px touch emulation.
- [x] Automated checks covered theme colors, page overflow, hover/leave, keyboard focus and selection, touch tap, pointer click threshold/cancel, drag persistence/clamping after resize/reload, and reduced motion.
- [ ] Physical-device testing, manual screen-reader/contrast checks, fresh remote CI, test-account cleanup, restore verification and release approval remain outstanding. No deployment or newly exposed modules.

## 2026-12-24 — Storybook and local gate follow-up
- [x] Added Storybook browser coverage for the design showcase, approved themes, responsive layout, navigation interactions and reduced motion.
- [x] Fixed keyboard focus being hidden when navigation collapses; focused links now keep the menu available until focus moves, and navigation returns focus to its toggle.
- [x] `npm test`: 13 files, 63 tests passed.
- [x] `npm run build`: passed; Vite emitted only the existing large-chunk advisory.
- [x] `npm run build-storybook`: passed; Vite emitted only the large-chunk advisory.
- [x] `npm run test:design`: 46 passed, 2 touch-project cases intentionally skipped across 320px–1920px desktop and touch emulation; axe checks passed in both themes.
- [x] Keyboard Tab, Shift+Tab, Enter, Space and Escape behavior passed browser automation; focus stays visible and returns to the navigation toggle.
- [x] `npm run test:e2e`: 4 passed. The test server now explicitly clears Firebase configuration and refuses to reuse an existing server, keeping the no-config test deterministic even when `.env.local` exists.
- [x] `npm run test:survey`: 3 passed.
- [x] `npm run test:rules`: all 6 Firestore emulator tests passed using a checksum-verified temporary Temurin 25 JRE; no machine-wide Java install was made. Future local runs require Java 25+.
- [ ] Fresh GitHub Actions status, manual device/accessibility checks, exposed test-account cleanup, recovery verification and first-release approval remain open. No modules were released and no deployment was performed.

## 2026-12-25 — Worktree handoff checkpoint
- [x] Storybook/design browser matrix passed: 40 passed, 2 intentionally skipped for touch-only interactions; the suite covers responsive widths, themes, keyboard navigation, pointer interactions, drag persistence and reduced motion.
- [x] `npm test`: 13 files, 63 tests passed. `npm run build` and `npm run build-storybook` passed with only the existing large-chunk advisory.
- [x] `npm run test:e2e`: 4 passed after isolating the Vite server from `.env.local`; `npm run test:survey`: 3 passed.
- [ ] Firestore emulator result is **unknown, not passed**. The initial run could not find Java; a verified temporary Temurin JRE was then used to start `npm run test:rules`, but its background shell was unavailable when checked. Re-run the command and capture its actual result.
- [ ] No further feature milestone was started. Keep unreleased modules hidden; physical-device/accessibility checks, fresh remote CI, credential cleanup, recovery verification and owner release approval remain outstanding.
- Handoff snapshot: branch `main`, HEAD `89e17e7` (`feat(ui): establish reusable design system`). Existing edits/untracked files were visible at pause; inspect `git status --short` and determine their ownership before staging. No commit was created for this handoff, and no deployment was attempted.

## 2026-12-25 — Final local validation
- [x] The final Firestore emulator run completed: 6 rules tests passed. This supersedes the handoff note that the result was unknown.
- [x] Final Storybook suite: 46 passed, 2 expected skips; includes axe in both themes and keyboard Tab/Shift+Tab/Enter/Space/Escape checks.
- [x] Final `npm test`: 13 files, 63 tests; `npm run build`, `npm run build-storybook`, `npm run test:e2e` (4) and `npm run test:survey` (3) passed.
- [ ] Remote CI, physical-device and assistive-technology testing, test-account credential cleanup, restore verification and owner release approval remain open. No modules were released or deployed.

## 2026-12-25 — Recurring task completion integration
- [x] TaskManager uses the owner-scoped atomic completion transaction to advance recurring due dates once and refresh stale task state.
- [x] Four focused transaction tests passed; full `npm test` passed (14 files, 67 tests), `npm run build` passed with the existing large-chunk advisory, and `npm run test:e2e` passed (4 tests).
- [ ] Tasks remains unreleased pending browser/UI and Firestore-emulator integration coverage, the remaining approved task features, and Mom's release approval. No navigation exposure or deployment.

## 2026-12-25 — Agent work integration review
- [x] Reviewed the UI/design work in commits `89e17e7` and `7b9b084`, and recurring-task work in `34b3037`; all are already committed on local `main`.
- [x] Confirmed there are no separate agent worktrees or branches to merge. The only other local branch is `storybook-setup`, whose work is already merged. GitHub currently lists only `main` and no pull requests. No cherry-picks or merges were repeated.
- [x] The UI and task changes overlap in `src/main.tsx` and the two build-progress files; the existing sequential commits retain the style setup and Tasks route, with no unresolved conflicts.
- [x] Reviewed owner-scoped task writes, the atomic expected-date transition, the owner-only Firestore rules, the empty released-module list, and the approved theme tokens. No unauthorized navigation exposure, family sharing, paid service, AI, patient data, or confidential hospital data was introduced.
- [x] Fresh verification: `npm run build` passed (existing 913 kB chunk-size advisory); `npm test` passed (14 files, 67 tests); `npm run test:e2e` passed (4); `npm run test:design -- --workers=1 --trace=off` passed (46, 2 expected touch-only skips); `npm run test:rules` passed (6 emulator tests); `npm run test:survey` passed (3); `git diff --check` passed.
- [ ] Task completion still lacks direct Firestore-emulator transaction coverage and authenticated task-screen browser coverage. Keep Tasks unreleased until these, remaining task features and Mom's release approval are complete. Physical-device and manual assistive-technology checks, fresh remote CI, credential cleanup and restore verification also remain open. No deployment or push.

## 2026-12-25 — Optional service cleanup and final verification
- [x] Removed the unused generated Chromatic Storybook add-on and development dependency; local Storybook preview, accessibility and browser tests do not require that external service.
- [x] Re-ran final checks after cleanup: `npm run build`, `npm test` (14 files, 67 tests), `npm run test:e2e` (4), `npm run test:design -- --workers=1 --trace=off` (46 passed, 2 expected skips), `npm run test:rules` (6), `npm run test:survey` (3), and `npm run build-storybook` all passed.
- [ ] `npm uninstall` reported 7 moderate development dependency advisories; these remain for separate dependency review. No forced breaking upgrades were applied. Existing chunk-size advisories remain.

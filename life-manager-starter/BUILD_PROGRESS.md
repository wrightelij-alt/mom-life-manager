# Build progress
- [x] Firebase Spark, Firestore `nam5`, published owner-only rules
- [x] Developer live test-account sign-in, dummy create/read/update/sign-out/delete passed
- [x] Live second-account read, create/overwrite, update and delete all denied
- [x] Dummy record cleanup passed
- [x] Developer production audit reported 0 vulnerabilities and local production build passed
- [x] Browser CI run #35 passed four phone/desktop smoke tests
- [ ] Rotate exposed temporary test-account passwords
- [ ] Actual application UI sign-in/out and reload verified
- [ ] Confirm latest full CI security job, dependency lockfile, and dev-tool advisory triage
- [ ] Mom's survey and deployment

## 2026-12-22 — Live cross-owner authorization verified
Developer ran `node scripts/verify-live.mjs` with two distinct Firebase test accounts. Terminal reported PASS for owner sign-in, dummy record create/read/update, sign-out, second-account read denial, second-account create/overwrite denial, second-account update denial, second-account delete denial and owner cleanup. Firestore `PERMISSION_DENIED` log entries are expected for intentionally rejected writes, not failed tests. No test-account passwords stored in this file.
Security follow-up: Temporary test-account passwords appeared in a conversation transcript; rotate both credentials or delete/recreate the test accounts before further testing. Never reuse these passwords elsewhere. Clearing shell environment variables does not retract already shared text.
Other status: Seven moderate npm development dependency findings remain; previous production audit returned zero vulnerabilities. App UI authentication, session reload and live mobile acceptance remain untested. No optional modules approved or released.
Next: Rotate temporary credentials, verify actual local app sign-in/out and reload, confirm CI security job, then lock dependencies after final compatibility checks.

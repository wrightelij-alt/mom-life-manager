# Build progress
- [x] Firebase Spark project, web app and developer Email/Password provider configured
- [x] Cloud Firestore `(default)` database created in `nam5`
- [x] Live owner-only rules visible in Firebase Console
- [x] CI compile, registry, survey, security and browser jobs configured
- [x] Opt-in live test-account CRUD and optional cross-user denial script authored
- [ ] Live test script executed with dummy credentials and results recorded
- [ ] Local `.env.local` placement and app sign-in verified
- [ ] Survey approvals and deployment

## 2026-12-22 — Live integration verification harness
Source: MASTER_BUILD_PLAN.md Day 0 technical dependency; no optional features approved.
Files: scripts/verify-live.mjs, LIVE_TEST_INSTRUCTIONS.md, BUILD_PROGRESS.md.
Behavior: Local-only opt-in script checks exact Firebase project, requires environment credentials, signs in with a dummy user, writes/reads/updates/deletes a disposable Firestore record, signs out, optionally tests a second user's read denial, and attempts cleanup in finally. No test credentials or personal data committed.
Tests: Script added but NOT EXECUTED by assistant; local Firebase credentials and private checkout unavailable. No passing live integration claim.
Next: Run script with dummy account(s) in local checkout, review failures and cleanup, verify UI sign-in/out and reload, then complete mobile/device acceptance. No modules enabled before Mom's survey.

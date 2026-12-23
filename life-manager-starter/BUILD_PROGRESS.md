# Build progress
- [x] Firebase Spark project, web app and developer Email/Password provider configured
- [x] Cloud Firestore `(default)` database created in `nam5`
- [x] Live Firestore rules inspected: default deny-all (secure starting state)
- [x] Repository owner-scoped rules and emulator tests authored
- [x] CI compile, registry, survey, security and browser jobs configured
- [ ] Owner-only rules deployed to live Firestore and verified
- [ ] Local `.env.local`, dummy test account and live auth/CRUD tested
- [ ] Survey approvals and deployment

## 2026-12-22 — Live rules review
Evidence: Firebase Console Rules tab displays `rules_version = '2'` and a catch-all `allow read, write: if false;`. This currently denies application access to all records. It is secure but does not yet allow authenticated CRUD.
Compared with `firestore.rules` in repository: proposed rules allow only an authenticated UID's `/users/{uid}/records/{recordId}` path, validate record schema, prevent identity/workspace/module changes on update, and deny all other paths. These rules are NOT yet live. No production access was changed.
Tests: Security emulator tests are present in CI; no live cross-account verification performed. New offline browser test result not confirmed here.
Next: Use Firebase Console Rules editor or Firebase CLI to deploy reviewed `life-manager-starter/firestore.rules` to project `mom-life-manager`, after confirming emulator tests passed. Then create dummy accounts, test owner CRUD and cross-user denial. Keep real personal data and unapproved modules out of the app.

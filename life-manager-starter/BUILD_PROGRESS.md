# Build progress
- [x] Firebase Spark project, web app and developer Email/Password provider configured
- [x] Cloud Firestore `(default)` database created in `nam5`
- [x] Live Firestore owner-only rules visible in Firebase Console (published version shown)
- [x] Repository owner-scoped rules and emulator tests authored
- [x] CI compile, registry, survey, security and browser jobs configured
- [ ] Live rules tested with two accounts for cross-user denial
- [ ] Local `.env.local`, dummy test account and live auth/CRUD tested
- [ ] Survey approvals and deployment

## 2026-12-22 — Live Firestore rules publication
Evidence: Firebase Console Rules page shows a current rules version (Today 9:55 PM) matching the repository owner-path policy: authenticated UID equals path UID; record schema validated on create/update; immutable owner/module/workspace/creation fields on update; catch-all deny. This supersedes the prior deny-all live rules (Today 9:51 PM).
Status: **Published/visible, not live-tested.** No assistant-side Firebase mutation performed. Rules emulator suite exists in CI; actual live access still needs verification.
Next: Create dummy test accounts in Authentication > Users; install `.env.local` locally; test sign-in/out and non-sensitive record persistence, then verify second account cannot access the first account's path. Do not enable unapproved modules, use real data or deploy Hosting.

# Build progress
- [x] Firebase Spark, nam5 Firestore, owner-only rules and test-account CRUD verified as previously recorded
- [x] CI compile, registry, survey, security and browser checks configured
- [x] Dependency audit reviewed; explicit upgrade committed for firebase, firebase-tools and vitest (verification pending)
- [ ] Fresh install and audit after upgrade; CI regression results
- [ ] Cross-account live authorization test and real UI acceptance
- [ ] Mom's survey and feature approvals; deployment

## 2026-12-22 — Dependency vulnerability remediation
Developer ran `npm audit --omit=dev` and `npm audit`: production audit reported 4 high findings rooted in @grpc/grpc-js via Firebase; full audit reported 31 findings (17 moderate, 10 high, 4 critical) including firebase-tools transitive packages and Vitest tooling. npm suggested firebase@13.5.1, firebase-tools@16.0.1 and vitest@5.1.2 as remediation versions, warning these are major upgrades.
Changed package.json explicitly to `firebase:^13.5.1`, `firebase-tools:^16.0.1`, `vitest:^5.1.2` without `npm audit fix --force`. This is not yet a confirmed vulnerability fix or compatibility pass; GitHub Actions and a fresh audit must verify it. No package lock is committed yet, so dependency resolution is not fully reproducible.
Next: Inspect the new CI run, fix compatibility failures, and rerun `npm audit --omit=dev` plus `npm audit` after a fresh install; then lock dependencies and continue cross-account security testing. Do not deploy while unresolved high/critical production issues remain.

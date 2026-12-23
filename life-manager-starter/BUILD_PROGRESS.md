# Build progress
- [x] Auth, module gate, Firestore CRUD and survey importer implemented (unverified)
- [x] CI stages separated into compile, unit and security jobs
- [ ] All checks passing
- [ ] Browser/mobile QA
- [ ] Survey approval and deployment

## 2026-12-22 — CI diagnosis and type simplification
Observed: User reports CI runs #11, #12 and #13 failed with exit code 1; #11/#12 also emitted deprecated Node 20 action warnings. Those warnings are not themselves proof of the failure cause. The exact failing command/error for #13 has not been provided.
Changes: Removed redundant `Item` type predicate/cast in RecordsPage and use the repository's `StoredRecord` type directly. CI now runs three independently named jobs (compile, unit, security), so failures identify the stage without hiding later checks behind earlier failures. GitHub Actions checkout/setup-node/setup-java use v5.
Tests: CI #13 reported failed by user. New run not yet observed. No passing tests claimed. Local clone still blocked by sandbox HTTP 403.
Next: Inspect the new workflow's failed job and first error line; fix exact error. Do not deploy or enter real data until all jobs and mobile/browser acceptance pass.

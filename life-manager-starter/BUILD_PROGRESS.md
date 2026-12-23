# Build progress
- [x] Auth, module gate, Firestore CRUD and survey importer implemented (unverified)
- [x] TypeScript/Vite build job isolated
- [x] Registry, survey and Firestore security jobs isolated
- [ ] All checks passing
- [ ] Browser/mobile QA
- [ ] Survey approval and deployment

## 2026-12-22 — CI unit test isolation
Observed: GitHub Actions run #14 (73e9221) has one failed combined Registry and survey tests job; other job names appear without failure annotations. Exact failing test and stack trace are not available in the summary. Exit code 1 alone does not identify the test.
Changes: Separated `npm test` registry tests and dependency-free `node --test tests/import-survey.test.mjs` survey tests into independent named jobs. This allows the next run to reveal the failing suite. Did not disable tests or mask errors.
Tests: #14 combined job failed; new run pending. No passing tests claimed.
Next: Inspect the new failing job's first error line, fix the exact test or implementation, and rerun all checks. No deployment.

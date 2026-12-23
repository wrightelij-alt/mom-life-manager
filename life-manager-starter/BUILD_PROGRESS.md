# Build progress
- [x] Auth, module gate, Firestore CRUD and survey importer implemented (unverified)
- [x] TypeScript/Vite build job isolated
- [x] Registry, survey and Firestore security jobs isolated
- [x] Vitest discovery restricted to its own TypeScript tests (fix committed; new CI result pending)
- [ ] All checks passing
- [ ] Browser/mobile QA
- [ ] Survey approval and deployment

## 2026-12-22 — Confirmed registry test failure fix
Evidence: GitHub Actions run #15 `npm test` shows Vitest v2.1.9: `src/registry.test.ts` passed all 3 tests. It also discovered `tests/import-survey.test.mjs` and `tests/firestore.rules.test.cjs`, which use `node:test`, then failed both with `No test suite found`. The Firestore tests additionally failed `fetch failed` because the emulator was not running inside the Vitest job. This was a test discovery/configuration error, not proof of an authorization defect.
Files: Added `vitest.config.ts` restricting Vitest to `src/**/*.test.ts(x)` and excluding `tests/**`; Node survey and Firebase emulator tests remain separate CI jobs. No test is disabled or skipped from its proper runner.
Tests: Prior registry tests 3 passed in #15. New configuration committed but new CI result not yet observed. Firestore authorization and browser/mobile acceptance remain unverified.
Next: Check new CI jobs, address any failing Firestore emulator test, then complete mobile/desktop QA before release. No deployment.

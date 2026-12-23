# Mom's Life Manager — pre-release foundation

**Not production-ready.** The original localStorage prototype has been replaced in the mounted UI with a Firebase authentication gate and an owner-scoped Firestore repository, but cloud setup and end-to-end verification are unfinished. No modules are approved or released until Mom's survey is reviewed. Do not enter real sensitive, clinical, patient, employer or financial information.

## Local setup
1. Install Node.js 22+ and Java 21 for Firebase Emulator tests.
2. In `life-manager-starter`, run `npm install`.
3. Copy `.env.example` to `.env.local` and supply Firebase **web app** settings from a Spark project. Never commit `.env.local` or service account credentials.
4. Run `npm run dev` for local development. Sign-in requires a separately configured Firebase Auth account. Email/password UI is provisional until Mom chooses an authentication method.
5. Run `npm run build`, `npm test`, `npm run test:survey`, and `npm run test:rules`. CI is configured for the same checks, but a configured workflow is not proof that checks passed.

## Survey CSV import (private, no approvals inferred)
After Mom submits the form, download an untouched CSV export and keep the original privately. Run:

```sh
node scripts/import-survey.mjs private-survey/responses.csv private-survey/audit.json
```

The importer preserves exact question labels and raw answers, duplicate labels, free text, and blank cells as unanswered. The output is **unreviewed** and does not enable any module. Do not commit raw responses or audit output, especially if it contains personal details. The parser currently accepts CSV, not XLSX. Manually map the exact question IDs to catalog feature IDs, review conflicts and request Mom's approval before enabling anything.

## Architecture and security
- `src/firebase.ts`: fail-closed Firebase initialization.
- `src/AuthGate.tsx`: authenticated UI; no public signup.
- `src/registry.ts`: empty approval/release gates.
- `src/recordsRepository.ts`: Firestore owner-path CRUD adapter.
- `src/RecordsPage.tsx`: reusable form and list, hidden until approved and released.
- `firestore.rules`: owner-only record permissions and schema restrictions; emulator verification required.
- `tests/firestore.rules.test.cjs`: owner/wrong-owner/anonymous/invalid-data checks.
- `src/registry.test.ts`: no-default-modules checks.
- `scripts/import-survey.mjs` and `tests/import-survey.test.mjs`: survey fidelity audit and tests.
- `.github/workflows/build.yml`: build and test jobs.

The legacy `src/storage.ts` remains for migration review but is not used by the mounted app. Firebase Hosting configuration targets classic static Hosting; do not deploy until the original master plan's security, mobile, backup and acceptance gates are satisfied.

## Outstanding blockers
- Firebase Spark project, owner account, region and preferred sign-in method not confirmed.
- Actual build, browser and emulator results not yet verified.
- No survey responses, release scope, or approved feature IDs.
- Original complete master plan needs to replace the repository's short communication addendum without losing its rules.

See `BUILD_PROGRESS.md` for evidence and next steps. No AI integration or paid service dependency is intended.

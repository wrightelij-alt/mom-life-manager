# Lavender

Private personal workspace for Mom, built with React, TypeScript, Vite, Firebase Authentication, Cloud Firestore and classic Firebase Hosting (Spark plan).

## Release state (2027-01-02)
- Nine personal sections are released in every build: Today, Planning, Family, Faith, Kitchen, Home, Wellness, Personal/Travel & Holidays, and Settings & Automation (84 pages). The release list is explicit in `src/release.ts` and closed by default.
- DPC & Professional (18 pages) stays closed and shows "Coming later" in its section directory. The section is hidden from the menu.
- Only the Tasks module is released (`src/registry.ts`). Generic module pages for groceries, recipes, prayers, household, notes, events, business and hospital stay closed; dedicated released pages cover many of the same needs.
- Rule-Based Automations is a draft workshop and simulator. It never runs rules automatically.
- The shared page menu, page search, favorites, everyday shortcuts and Today section shortcuts list only released pages. An unreleased route falls back to Today.
- Production and development use the same release gate. `import.meta.env.DEV` remains only for the loopback Firebase emulator hookup in `src/firebase.ts`.
- Page warnings no longer say "Pre-release" or "Do not enter real information". Functional limits remain stated: no automatic reminders, no retailer checkout, no health advice, no external sync.

## Local checks
1. Install Node.js 24 (or 22+) and Java 25 for Firebase Emulator tests.
2. In `life-manager-starter`, run `npm ci`.
3. Copy `.env.example` to `.env.local` and add Firebase web app settings for a Spark project. Never commit `.env.local` or service credentials.
4. Build: `npm run build`.
5. Unit and component tests: `npm test`.
6. Survey importer tests: `npm run test:survey`.
7. Firestore rules emulator tests: `npm run test:rules`.
8. Browser smoke tests and production release check: `npm run test:e2e`. This starts a dev server for the fail-closed setup checks and builds a production bundle (`import.meta.env.DEV` is false) on port 4174 for the release projects, which mock Firebase HTTP and open one page in each released section on desktop and phone. To run only the production release projects: `npx playwright test --project=release-desktop --project=release-phone`.
9. Signed-in acceptance with local emulators: `npx firebase emulators:exec --project demo-life-manager-rules --only auth,firestore "npx playwright test --config=playwright.faith-auth.config.ts"`.

CI runs the same checks, including the production release projects in the browser job and the authenticated Faith/Today/Family acceptance job.

## Before launch
The planned public address is `https://lavender.web.app`, an extra Hosting site `lavender` in project `mom-life-manager` (Spark plan). The old `https://mom-life-manager.web.app` site can serve a small redirect page to the new address. Live Firebase setup, creating site `lavender`, live dummy-data verification, owner visual acceptance, Hosting deployment and rollback verification are still owner actions. See `RELEASE_READINESS.md`, `RELEASE_GATE_CHECKLIST.md` and `FIREBASE_SETUP.md`. No merge or deployment has been performed by the assistant.

## Survey CSV import (private, no approvals inferred)
After Mom submits the form, download an untouched CSV export and keep the original privately. Run:

```sh
node scripts/import-survey.mjs private-survey/responses.csv private-survey/audit.json
```

The importer preserves exact question labels and raw answers, duplicate labels, free text, and blank cells as unanswered. The output is **unreviewed** and does not enable any module. Do not commit raw responses or audit output, especially if it contains personal details. The parser currently accepts CSV, not XLSX. Manually map the exact question IDs to catalog feature IDs, review conflicts and request Mom's approval before enabling anything.

## Architecture and security
- `src/release.ts`: explicit section release list and `isPageReleased` / `isSectionReleased` helpers.
- `src/blueprintRoutes.ts`: maps blueprint page names to implemented routes.
- `src/registry.ts`: approved and released module lists; only Tasks is released.
- `src/firebase.ts`: fail-closed Firebase initialization; emulator hookup only in development.
- `src/AuthGate.tsx`: sign-in gate; no public signup.
- `src/recordsRepository.ts`: owner-scoped Firestore CRUD adapter.
- `firestore.rules`: owner-only access and record schema checks.
- `.firebaserc` and `firebase.json`: Hosting targets `lavender` (app in `dist`) and `legacy` (redirect page in `hosting-redirect`), both in project `mom-life-manager`.
- `src/ExportRecordsButton.tsx`: manual JSON export on the Settings page; reads only the signed-in owner's records. Restore is not implemented.
- `scripts/verify-live.mjs`: live dummy-data and second-account isolation check (owner only).
- `scripts/import-survey.mjs` and `tests/import-survey.test.mjs`: survey fidelity audit and tests.
- `.github/workflows/build.yml`: build, unit, survey, rules, smoke, production release and authenticated acceptance jobs.

The legacy `src/storage.ts` remains for migration review but is not used by the mounted app. Firebase Hosting configuration targets classic static Hosting. No AI integration or paid service is used.

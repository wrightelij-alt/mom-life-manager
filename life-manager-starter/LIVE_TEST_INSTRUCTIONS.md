# Live Firebase verification (developer-only)

The live verification script uses disposable dummy records in the Spark project `mom-life-manager`. It does not enable app modules or deploy Hosting. It runs locally, not in GitHub Actions, because credentials must not be stored in the repository.

## Prerequisites
- `life-manager-starter/.env.local` contains the Firebase web configuration and is ignored by Git.
- Firestore owner-only rules are published and the emulator security job has passed.
- Use dedicated non-sensitive test accounts in Firebase Authentication > Users.
- Prefer Node.js **22 LTS** (`.nvmrc`) rather than Node 26, which is outside the supported engine range of some installed packages.
- Run `npm install` from `life-manager-starter`.

## Local verification
Set temporary environment variables in your terminal: `LIVE_FIREBASE_TEST=YES`, `TEST_EMAIL`, `TEST_PASSWORD`; optionally `SECOND_TEST_EMAIL`, `SECOND_TEST_PASSWORD`. Do not put passwords into GitHub, scripts or chat. Run `node scripts/verify-live.mjs`.

The script signs in, creates/reads/edits a dummy record, signs out, optionally tests a second account's access denial, and deletes the dummy record. If cleanup fails, delete the disposable `foundation-verification` record manually. A skipped second-account test is **not** a security pass.

## Dependency security review
After installation, run `npm audit --omit=dev` and `npm audit` to identify production and development dependency advisories. Record affected package names and recommended safe upgrades before changing versions. **Do not use `npm audit fix --force` blindly**; it may introduce breaking changes. The prior installation reported 31 vulnerabilities, but the production impact has not been determined.

Record actual PASS/FAIL results in BUILD_PROGRESS.md. Do not use real personal, patient or employer data. This test does not validate the app's feature navigation, backup or offline synchronization.

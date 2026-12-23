# Live Firebase verification (developer-only)

The live verification script uses disposable dummy records in the already-created Spark project `mom-life-manager`. It never enables app modules, upgrades billing or deploys Hosting. It is **not** part of GitHub Actions because it requires local test-account credentials.

## Prerequisites
- Place the downloaded web configuration at `life-manager-starter/.env.local` (never commit it).
- Confirm Firestore owner-only rules are published and the CI emulator security job passed.
- Create a dedicated dummy test user in Firebase Authentication > Users; optionally create a second dummy user for cross-owner denial.
- Run `npm install` inside `life-manager-starter`.

## Run locally
In your terminal, set these temporary environment variables without putting their values in a file or GitHub:

- `LIVE_FIREBASE_TEST=YES`
- `TEST_EMAIL` and `TEST_PASSWORD` for the dummy account
- Optional: `SECOND_TEST_EMAIL` and `SECOND_TEST_PASSWORD` for a second dummy account

Then run `node scripts/verify-live.mjs` from `life-manager-starter`.

The script signs in, creates a disposable record, reads it, edits it, signs out, optionally verifies another user is denied, then signs back in and deletes the disposable record. **If cleanup fails, delete the `foundation-verification` test record manually** under that user's `records` collection. Never use real personal, patient or employer data. Do not paste credentials or logs containing them into chat.

Record actual PASS/FAIL output in BUILD_PROGRESS.md. This is a development test, not Mom's acceptance test, and it does not validate production navigation, backup or offline sync.

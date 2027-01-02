# Firebase Spark setup checklist

## 1. Create the no-cost project
1. Open the official Firebase Console and create a project owned by the app developer. Keep the **Spark (no-cost)** plan. Do not link billing, upgrade to Blaze, enable App Hosting, Storage, Cloud Functions or paid integrations.
2. Register a **Web** app. Copy its public Firebase web configuration values into `life-manager-starter/.env.local` using `.env.example` as a template. `.env.local` is ignored by Git. Never commit passwords, service account JSON, API tokens or personal records.
3. Record the project ID in `DECISIONS.md` after creation. The project ID is not a secret. Do not assume one in code.

## 2. Authentication
1. For development only, enable Email/Password in Firebase Authentication if the owner wants to test the existing provisional sign-in UI. This does **not** decide Mom's eventual sign-in preference.
2. Create a single dedicated test account in Firebase Console. Use a unique password and never paste it into source, GitHub Actions or chat.
3. The app intentionally has no public sign-up page. Verify signed-out visitors see only sign-in, that a test account can sign in, and sign-out removes access. Test invalid credentials and network errors.
4. Do not enable family sharing or create Mom's permanent account until her choices are known.

## 3. Firestore
1. Before creating the default Cloud Firestore database, choose its location deliberately. **The location cannot be changed after provisioning.** Record the choice and reason in `DECISIONS.md`. Do not select a region automatically.
2. Use Cloud Firestore **Standard** edition within Spark quotas. Start in locked mode and deploy only the tested `firestore.rules` from this repository after emulator checks pass.
3. Verify test records only under `/users/{authenticatedUid}/records/{recordId}`. Check a second test identity cannot read or modify the first user's records. Never rely on workspace UI selection as a security boundary.
4. Run `npm run test:rules` and inspect results before live rule deployment. Do not use permissive `allow read, write: if true`.

## 4. Verify before any release
- `npm install`, `npm run build`, `npm test`, `npm run test:survey`, `npm run test:rules`, `npm run test:e2e` must pass.
- Test live sign-in/out and CRUD with non-sensitive dummy records; reload and sign back in to verify persistence.
- Check 320px phone and desktop layout, keyboard labels, offline and permission errors.
- Verify export and documented recovery procedure before promising backups.
- Release state is explicit in `src/release.ts` (sections) and `src/registry.ts` (modules). DPC stays closed. Never enter patient-identifiable, clinical or employer data.
- If later deploying, use **classic Firebase Hosting** only after release gates; no App Hosting or automatic billing upgrade.

## 5. Classic Hosting launch and rollback (owner only)
No Hosting deploy has been performed by the assistant. Run these steps only after the owner approves and the live dummy-data checks pass.
1. Record the current commit SHA and confirm CI checks pass on it.
2. On the owner's machine, put the Spark project's web app settings in `life-manager-starter/.env.local` (ignored by Git). Build with `npm ci` and `npm run build` in `life-manager-starter`.
3. Deploy the reviewed rules: `npx firebase deploy --only firestore:rules --project mom-life-manager`.
4. Deploy Hosting: `npx firebase deploy --only hosting --project mom-life-manager`. `firebase.json` serves `dist` with a single-page rewrite.
5. Open `https://mom-life-manager.web.app`, sign in with a test account and verify a dummy record survives reload. Check the phone layout. Add the Hosting domain under Authentication > Settings > Authorized domains if sign-in is rejected.
6. Rollback: in the Firebase Console open Hosting > Release history, choose the previous known-good release and select **Rollback**. Hosting rollback serves the older frontend only; it does not undo Firestore data or deployed Security Rules, and it is not available for preview channels. The bundled Firebase CLI version does not list a `hosting:rollback` command, so use the Console.
7. Keep `.env.local`, test passwords and service credentials out of Git, CI logs and chat.

## Current official pricing context (review again at setup)
Firebase Spark requires no payment method. Standard Cloud Firestore lists no-cost quotas of 1 GiB stored data, 50,000 reads/day, 20,000 writes/day and 20,000 deletes/day. Authentication supports most methods without charge, but phone authentication is billed separately and not included in this plan. These are limits, not unlimited guarantees.

Official references:
- https://firebase.google.com/pricing
- https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- https://firebase.google.com/docs/firestore/locations

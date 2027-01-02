# Live Firebase acceptance checklist (developer test data only)

Project: `mom-life-manager` (Spark). Web app registered. Email/Password provider enabled for provisional developer testing. This does not establish Mom's preferred login method.

Planned public site: `lavender` (`https://lavender.web.app`), an extra Hosting site in the same project. Add `lavender.web.app` to Authentication > Settings > Authorized domains. The old `mom-life-manager.web.app` site stays the legacy site for an optional redirect page.

## Test account
1. In Firebase Console > Authentication > Users, create a dedicated dummy test user with a unique password. Do not paste the password into chat, source or GitHub.
2. Place the web app config in `life-manager-starter/.env.local` (ignored by Git), then run `npm install` and `npm run dev` locally.
3. Verify signed-out visitors see only the login form; invalid credentials show an error; correct test credentials sign in; sign-out removes the private UI. Record browser, device and actual results in BUILD_PROGRESS.md.

## Firestore setup gate
1. Before creating the default Firestore database, review the region options and choose deliberately; location cannot be changed afterward. Record the chosen region in DECISIONS.md.
2. Create **Cloud Firestore Standard edition**, within Spark. Start with locked rules; do not use test mode or permissive rules.
3. Verify the emulator security job passes, then deploy only reviewed `firestore.rules` to the intended project. Do not deploy Hosting yet.
4. Test owner read/create/edit/delete using dummy records and inspect persistence after reload and re-login. Test a second dummy account cannot read or write the first account's records.
5. Do not mark CRUD released merely because the generic form exists. Release gates are explicit in `src/release.ts` (nine personal sections) and `src/registry.ts` (Tasks only). Live verification of the released pages has not been performed by the assistant.

## Limits and restrictions
- Do not enable phone SMS, Identity Platform upgrades, paid Storage, Functions, App Hosting or billing.
- No patient-identifiable clinical records, confidential hospital information or sensitive personal records.
- No public registration flow, family sharing or default feature approvals.
- Firebase web config is not a secret; Firestore rules and verified identity are the security boundary.

**Status:** Checklist only. Live user creation, database provisioning, rules deployment and acceptance tests have not been performed by the assistant.

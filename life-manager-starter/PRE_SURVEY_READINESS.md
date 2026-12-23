# Pre-survey readiness gates

This is a planning and verification checklist, not permission to release the app or enable modules. Mom's survey remains the authority for feature selection.

## Automated checks
- [ ] Confirm the latest GitHub Actions run is green after switching CI installs to `npm ci`.
- [ ] Build, registry tests, survey importer tests, Firestore emulator authorization tests, and mobile/desktop browser smoke tests pass.
- [ ] `npm audit --omit=dev` remains clean; triage the remaining development-only `glob`/`minimatch` findings and document actual exposure. Do not run `npm audit fix --force` blindly.
- [ ] Scan tracked files for secrets; never commit `.env.local`, passwords, test credentials, or private exports.

## Travel and connectivity
- [x] Existing offline notice warns that connection detection is only a hint, not proof of Firebase availability.
- [x] Existing save-error path retains the form draft on a failed save.
- [ ] Test a dropped connection during create/update/delete, restoration, slow networks, refresh, and sign-out using dummy records on desktop and phone.
- [ ] Test stale data and two-device conflicts before promising offline editing or synchronization.
- [ ] Do not add an offline write queue or automatic sync without explicit conflict, privacy, and recovery design.
- [ ] Confirm behavior when traveling across time zones; do not assume a travel itinerary.

## Mobile and accessibility
- [ ] Manual small-screen check: 320px width, landscape orientation, zoom to 200%, long text, and keyboard navigation.
- [ ] Check touch target sizes, visible focus, labels, screen-reader status messages, loading and error announcements, and color contrast.
- [ ] Repeat on an actual phone if available. Browser emulation is not equivalent to device acceptance.

## Security and recovery
- [x] Live test accounts verified owner isolation for reads, creates/overwrites, updates, and deletes with dummy data.
- [ ] Rotate any test credentials previously disclosed in chat or logs; remove unnecessary test accounts when finished.
- [ ] Review Firebase Auth authorized domains, least-privilege access, Firestore rules, and service account permissions before release.
- [ ] Design backup/export, restore drill, retention, and deletion policies before real personal data is entered. No backup is claimed to exist.
- [ ] Confirm Firestore indexes and rules deploy together; do not publish changes without review.

## Deployment and rollback (not executed)
1. Verify all CI gates and the production audit on the release commit.
2. Review hosting region, domain, Firebase project, Spark limits, and any cost implications before deployment.
3. Use only approved public web config variables in the client; never ship administrative secrets.
4. Test authentication, authorization, and error states against a non-sensitive staging setup.
5. Prepare a rollback to the last known-good Hosting release; note that rolling back frontend code does **not** automatically roll back Firestore data or rules.
6. Obtain explicit release approval before publishing or adding real family data.

## Survey handoff
- [ ] Import Mom's actual survey responses, preserving unanswered items as unanswered.
- [ ] Record approval and priority for each proposed module; leave unapproved modules hidden.
- [ ] Implement only approved features, then repeat tests and obtain acceptance before release.

## Evidence boundaries
- Local app success and live cross-account tests were user-reported through terminal output.
- Existing automated browser smoke tests are not a substitute for manual device testing.
- No offline sync, production backup, deployment, or feature approval is asserted by this checklist.

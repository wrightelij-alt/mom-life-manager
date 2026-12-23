# Project decisions

## Confirmed constraints
- Mom's survey alone determines optional pages, features and preferences; unanswered choices remain open.
- No integrated AI or paid dependencies; use Firebase Spark and classic static Hosting.
- No patient-identifiable clinical records or confidential hospital information.
- Family sharing is disabled until explicitly requested and securely implemented.

## Firebase project status (2026-12-22)
- Firebase project ID: `mom-life-manager`; Spark plan confirmed.
- Web app registered; `.env.local` configuration prepared for local placement, not yet live-tested.
- Email/Password provider enabled for developer testing only; Mom's preferred method remains unanswered.
- Firestore database not yet confirmed created. Test user and deployed rules not verified.

## Travel context and database location (proposed, not selected)
- Developer reports: **"we do vacation a lot"**. This is a requirement to consider travel and variable connectivity, not evidence of specific destinations or Mom's chosen features.
- For a US-based app where availability/durability is valued, propose comparing Firestore Standard **US multi-region `nam5`** with regional **`us-east4`** (Northern Virginia). Multi-region replication improves resilience to a regional outage; it does not make the app offline-capable or guarantee faster access from international travel destinations.
- Recommended starting preference for review: `nam5` if available on the Spark Standard setup and its pricing/quotas are acceptable; otherwise `us-east4` is a reasonable regional option. No region has been selected or provisioned by the assistant.
- Database location cannot be changed after provisioning. Confirm **Standard edition**, **Spark**, intended location, and **production/locked rules** before clicking Create. Do not enable billing.
- Offline use during travel is a separate engineering requirement: show connection errors, preserve unsaved form input, and do not promise offline synchronization until conflict and security behavior are tested. Never cache sensitive records by default.
- Reference: Firebase Cloud Firestore locations documentation (firebase.google.com/docs/firestore/locations).

## Open decisions
- Final Firestore location: not selected.
- Mom's authentication method, approved modules, first-release scope, retention and backup: awaiting her responses/review.

## Engineering decisions
- React, TypeScript, Vite, Firebase Authentication, Firestore and classic Hosting configuration.
- Module registry has no approvals or releases; cloud CRUD remains hidden until explicit approval and testing.
- Use dummy test accounts and non-sensitive test records for verification, never real personal data.

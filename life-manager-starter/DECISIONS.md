# Project decisions

## Confirmed constraints
- Mom's survey alone determines optional pages, features and preferences; unanswered choices remain open.
- No integrated AI or paid dependencies; use Firebase Spark and classic static Hosting.
- No patient-identifiable clinical records or confidential hospital information.
- Family sharing is disabled until explicitly requested and securely implemented.

## Firebase project status (2026-12-22)
- Firebase project ID: `mom-life-manager`; Spark plan confirmed in Firebase Console.
- Web app registered and public web configuration prepared as a local-only `.env.local` download; placement and live connection not verified.
- Email/Password provider enabled for developer testing only; Mom's preferred authentication method remains unanswered.
- Cloud Firestore page shows **Create database**, so no database is confirmed created.
- Test user and deployed Firestore rules are not verified.

## Firestore location decision (proposed, not selected)
- Intended developer location: Brownsburg, Indiana, United States.
- Proposed regional option: `us-east4` (Northern Virginia), if available in the console. Regional placement is a reasonable low-latency choice for an Indiana-based single-user app; compare with the US multi-region `nam5` if availability/durability is prioritized. Do not silently choose a location on Mom's behalf or claim either has been selected.
- Database location is permanent after provisioning. Before clicking Create, confirm **Standard edition**, **Spark**, intended location and **production/locked rules** rather than test mode. Do not upgrade billing.
- Official reference: https://<scrubbed-url-domain>/docs/firestore/locations

## Open decisions
- Final Firestore location: not selected.
- Mom's authentication method: unanswered.
- Approved modules and first-release scope: awaiting survey.
- Retention, backup and sensitive-data requirements: awaiting review.

## Engineering decisions
- React, TypeScript, Vite, Firebase Authentication, Firestore and classic Hosting configuration.
- Module registry has no approvals or releases; cloud CRUD remains hidden until explicit approval and testing.
- Use dummy test accounts and non-sensitive test records for verification, never real personal data.

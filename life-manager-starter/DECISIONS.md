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
- **Firestore `(default)` database created in `nam5` (US multi-region)**, confirmed on the Firebase Console Data tab. Location is permanent after provisioning.
- Test user, deployed rules and live owner-only access not yet verified.

## Travel context
- Developer reports: **"we do vacation a lot"**. This warrants reliable connection/error handling, not assumptions about travel destinations or Mom's chosen features.
- `nam5` multi-region improves resilience to a regional outage but does not provide offline sync or guarantee low latency from international destinations.
- Offline connection notice is a UI hint; unsaved input should remain visible after failed saves. No offline caching of sensitive data or untested sync.

## Open decisions
- Mom's authentication method, approved modules, first-release scope, retention and backup: awaiting her responses/review.

## Engineering decisions
- React, TypeScript, Vite, Firebase Authentication, Firestore and classic Hosting configuration.
- Module registry has no approvals or releases; cloud CRUD remains hidden until explicit approval and testing.
- Use dummy test accounts and non-sensitive test records for verification, never real personal data.

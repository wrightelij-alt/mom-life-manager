# Project decisions

## Confirmed constraints
- Mom's survey alone determines optional pages, features and preferences; all unanswered choices remain open.
- No integrated AI or paid dependencies; target Firebase Spark and classic static Hosting.
- No patient-identifiable clinical records or confidential hospital information.
- Family sharing is disabled until explicitly requested and securely implemented.

## Open decisions (do not guess)
- Firebase project ID and owner account: not created/confirmed here.
- Default Firestore region: unselected; location is not changeable after provisioning.
- Mom's authentication method: unanswered. Email/password UI is provisional for developer testing only.
- Approved modules and first-release scope: awaiting survey.
- Retention, backup and sensitive-data requirements: awaiting review.

## Engineering decisions
- Technical foundation uses React, TypeScript, Vite, Firebase Authentication, Firestore and classic Hosting configuration.
- Existing module registry has no approvals or releases. Cloud CRUD is hidden until both are explicit.
- Use a private dummy test account and non-sensitive test records for verification, never real personal data.

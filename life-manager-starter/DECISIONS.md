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
- Module registry: approved capabilities are `tasks`, `groceries`, `recipes`, `prayers`, `household`; only `tasks` is released in every build (`src/registry.ts`). Generic module pages stay hidden until tested.
- Use dummy test accounts and non-sensitive test records for live verification, never real personal data.

## Release gate decision (2027-01-02)
- Owner asked to carry out the recommended section-release option. `src/release.ts` now holds an explicit, closed-by-default `releasedSectionIds` list.
- Released sections: Today, Planning, Family, Faith, Kitchen, Home, Wellness, Personal/Travel & Holidays, Settings & Automation (84 pages). DPC & Professional stays closed (18 pages show "Coming later" and the section is hidden from the menu).
- `import.meta.env.DEV` no longer gates pages or section menu entries. It remains only for the loopback Firebase emulator hookup in `src/firebase.ts`.
- Production and development use the same release gate. The menu, page search, favorites, everyday shortcuts and Today section shortcuts list only released pages; unreleased routes fall back to Today.
- Rule-Based Automations is released as a draft workshop and simulator only. It never executes rules, sends reminders or changes records automatically.
- `releasedModuleIds` is `['tasks']` in every build. Notes, events, business and hospital modules stay closed; notes has no dedicated release.
- Page warnings no longer say "Pre-release" or "Do not enter real information". Settings includes the existing manual JSON export control; restore and automatic backup remain unimplemented.
- Extended `playwright.config.ts` with release projects that the existing browser CI job runs: they build the production bundle, mock Firebase HTTP, sign in, open one page in every released section on desktop and phone, check DPC is hidden, and check the export download. No workflow file change was needed.
- Still open: owner visual acceptance, live Firebase/rules/Hosting deployment, live dummy-data verification, rollback test, Mom's account and backup/restore policy. PR #15 remains a draft.

## Name and Hosting URL (2027-01-02)
- Visible app name: **Lavender** (browser tab, sign-in heading, header, Storybook header, setup test and production release test). Internal IDs stay `mom-life-manager` (Firebase project ID, GitHub repo, export format key) so deploy scripts and existing exports keep working. Export file names use `lavender-export-YYYY-MM-DD.json`.
- Public address: `https://lavender.web.app`, delivered by an extra Hosting site `lavender` in the same Firebase project. Login, Firestore data and rules stay shared. The owner chose this option; no new Firebase project.
- Hosting target `legacy` maps to the old site `mom-life-manager`. Deploying it publishes a small redirect page (`hosting-redirect/index.html`) that sends the old address and its paths to `lavender.web.app`. This deploy is optional.
- Required owner step: add `lavender.web.app` in Authentication > Settings > Authorized domains before testing sign-in.
- Not done by the assistant: creating site `lavender`, deploying the app or the redirect, and changing Cloud settings. The GitHub repo rename remains optional.

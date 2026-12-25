# Mom Life Manager repository instructions

Read `MASTER_BUILD_PLAN.md`, `life-manager-starter/SURVEY_IMPLEMENTATION_PLAN.md`, `life-manager-starter/BUILD_PROGRESS_2026-12-24.md`, `life-manager-starter/BENTO_NAV_PROGRESS.md`, and relevant source before changes. The actual survey response is authoritative for optional features; no approval is inferred from blanks, Maybe, Not sure, or context. Do not expose modules merely because code exists.

The app is React, TypeScript, Vite and Firebase Spark. Preserve strict TypeScript, owner-only Firestore rules, the exact colors in `life-manager-starter/src/theme.ts`, and the bento dashboard with draggable, side-expanding floating navigation. Mom requested personal features before DPC, and no family sharing. No AI in the shipped app, paid services, patient-identifiable records, confidential hospital information, or deployment before testing and acceptance.

Work in `life-manager-starter` for npm commands. Prefer focused changes with clear validation and tests. Run `npm run build`, `npm test`, relevant Playwright and emulator tests when available. A test is not passed unless executed. Report exact commands, outcomes, blockers, and update the progress checklist. Keep untested UI out of released navigation. Do not commit `.env.local`, credentials, private data, or generated build artifacts.

For UI: favor reusable accessible components, consistent spacing, readable typography, purposeful animation, polished empty/loading/error states, responsive 320px to desktop, and both approved themes. Test hover, drag, touch and keyboard, not just screenshots. Never overwrite the app to install a design library.

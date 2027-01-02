# Lavender: release readiness and remaining work

This is a working checklist, not a claim that the 102-page blueprint is complete. The authoritative page inventory is `MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md`. Passing CI verifies build/unit/security/smoke contracts, not authenticated feature acceptance.

## Release gate status (2027-01-02)
- `src/release.ts` holds an explicit, closed-by-default section list. Released: Today, Planning, Family, Faith, Kitchen, Home, Wellness, Personal/Travel & Holidays, Settings & Automation (84 pages). DPC & Professional (18 pages) is not released and shows "Coming later".
- `src/registry.ts` releases only the Tasks module in every build. Generic module pages for groceries, recipes, prayers, household, notes, events, business and hospital stay closed.
- The app menu, page menu/search, favorites, everyday shortcuts and Today section shortcuts list only released pages. Any unreleased route falls back to Today. Development and production use the same gate. `import.meta.env.DEV` remains only for the loopback emulator hookup in `src/firebase.ts`.
- Visible app name is **Lavender** (browser tab, sign-in heading, header, stories). Internal IDs stay `mom-life-manager` (Firebase project, repo, export format key). The planned public address is `https://lavender.web.app` (extra Hosting site `lavender`); the old `mom-life-manager.web.app` site can serve a redirect page to it.
- Rule-Based Automations remains a draft workshop and simulator. It never runs rules automatically.
- Page copy no longer says "Pre-release" or "Do not enter real information". Functional limits remain stated (no automatic reminders, no retailer checkout, no health advice, no external sync). Settings now shows a manual "Download JSON export" button. Restore and automatic backup are not implemented.
- Automated checks: `npm test` (including `src/release.test.tsx`), `npm run build`, production-build Playwright release projects in `playwright.config.ts` on desktop and phone (run by the browser CI job), signed-in emulator tests for Today, Faith and Family, browser smoke tests and Firestore rules emulator tests.

## What is left before launch
These items need the owner or a live Firebase login; they have not been done by the assistant.
1. **Live Firebase config:** put the live web app settings in `life-manager-starter/.env.local` (never commit it). Confirm Email/Password is enabled and the Hosting domain is in Authentication > Settings > Authorized domains.
2. **Rules deployment and live dummy-data check:** after emulator tests pass, deploy `firestore.rules` to `mom-life-manager`, create a dummy test account, then run `LIVE_FIREBASE_TEST=YES TEST_EMAIL=... TEST_PASSWORD=... node scripts/verify-live.mjs` (add a second dummy account to check cross-account denial). Check sign-in, sign-out, reload persistence and error messages on phone and desktop.
3. **Owner visual acceptance (issue #16):** review every released page on phone and desktop in both lavender themes. Automated checks do not replace this. Check keyboard use and readable contrast on the real phone.
4. **Hosting deploy and rollback test:** after approval, record the commit and build. Create site `lavender` once (`npx firebase hosting:sites:create lavender --project mom-life-manager`), add `lavender.web.app` to Authentication > Settings > Authorized domains, then run `npx firebase deploy --only hosting:lavender --project mom-life-manager` and open `https://lavender.web.app`. Optional: `npx firebase deploy --only hosting:legacy --project mom-life-manager` sends the old `mom-life-manager.web.app` address to the new one. Test rollback in the Firebase Console (Hosting > site `lavender` > Release history > Rollback) or on a test project. Hosting rollback does not undo Firestore data or rules.
5. **Mom's account:** decide her sign-in method and create her account only after her choice is known. There is no public sign-up page.
6. **Data safety decision:** manual JSON export exists; restore, automated backups and tested recovery do not. Decide whether to accept this before real data is entered, and keep another copy of anything important.
7. **Review and merge:** PR #15 is still a draft and has not been merged or deployed.

DPC & Professional (18 pages), Google Calendar sync, shared family accounts and automatic rule execution remain out of scope for this launch.

## Development order (owner decision)

1. Finish Settings & Automation and useful page-specific workflows.
2. Review every approved personal page for expected functions and practical value; remove unnecessary complexity.
3. Refine weak or repetitive layouts so each page has a distinctive, useful central interaction.
4. Connect related pages and ensure dashboard summaries navigate to their real destinations.
5. Replace Spanish Faith experience with appropriate English-language access and verify source/copyright constraints.
6. Complete acceptance, privacy, responsive and both-theme checks.
7. **Only then begin DPC & Professional (18 pages).** No merge or deployment without owner approval.

## Current implementation versus acceptance

| Area | Implemented development foundation | Still needs verification or deeper work |
|---|---|---|
| Today (3) | Focus, Tomorrow, Briefing and linked shortcuts | Real account scenarios; stale data and deep-link behavior; both themes |
| Planning (6) | Tasks, Calendar, Projects, Goals, Habits, Routines | Recurrence/real routines; date-specific workflow checks; cross-page edits |
| Family (9) | All nine record experiences, dashboard, search/progress | Real family meeting action items; chores and rewards domain behavior; page-specific UX |
| Faith (16) | Faith branch has specialized experiences; English-first external Liturgy of the Hours links | Verify all 16 against approved requirements; English in-app text not implemented; check source rights and language end to end |
| Kitchen (14) | Meal/recipe/grocery/inventory workflows and connected dashboard | Keep groceries simple; validate real meal flow and inventory semantics; page-by-page acceptance |
| Home (11) | Dashboard, recurring care, chore and repair flows | Cleaning recurrence scenarios, maintenance history, page-specific polish |
| Wellness (7) | Movement, hydration and reflection foundations | Useful logging/review by page; privacy and nonmedical boundaries; visual acceptance |
| Personal, Travel & Holidays (15) | All page foundations, dated plans and dashboard links | Packing list checklist, trip organization, deeper reading and holiday workflows; distinct layouts |
| Settings & Automation (3) | Rule drafts/simulator, themes, navigation ordering, manual JSON export | Rules remain preview-only and never execute; navigation preferences are device-local and not account-scoped; theme/device acceptance; restore is not implemented |
| DPC & Professional (18) | Explicitly deferred | All implementation, integration and acceptance, after personal-first gate |

## Required seven-step page acceptance

For each approved page, record:
1. Central feature serves a real need and is not a cosmetic variant.
2. Page-specific requirements and connections are mapped.
3. Create/read/update/delete or other relevant workflow works with owner-scoped records.
4. Theoretical edge cases, privacy, accessibility and validation reviewed.
5. Authenticated end-to-end user journey tested on phone and desktop, in both lavender themes.
6. Defects fixed and relevant scenarios retested.
7. Owner acceptance of actual functionality and final visual polish.

**Not yet certified:** authenticated end-to-end acceptance for all pages, both-theme visual review, complete cross-page behavior, and the 18 DPC pages. Do not equate green GitHub checks with completion.

## Release gates

- Reconcile all 102 blueprint pages with actual routes and user-facing functionality.
- Confirm no broken dashboard links or cross-page stale-state failures.
- Verify account isolation in Firestore, sign-out/switch-account behavior, and local preference privacy.
- Confirm no unapproved retailer checkout, medical functionality, external automation execution, or invented religious content.
- Resolve the stacked pull-request dependencies and perform a merge readiness review.
- Obtain explicit approval before merging or deploying.

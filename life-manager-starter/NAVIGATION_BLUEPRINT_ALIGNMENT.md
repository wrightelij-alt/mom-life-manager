# Navigation blueprint alignment

**Authoritative page names:** repository-root `MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md`, which lists 102 approved pages in 10 sections. `navigationBlueprint.ts` mirrors its section and page names.

## Development and release distinction
- `navigationBlueprint.ts` records all 102 page names as **approved only**.
- `src/release.ts` holds an explicit `releasedSectionIds` list, closed by default. Released sections: `today`, `planning`, `family`, `faith`, `kitchen`, `home`, `wellness`, `personal`, `settings` (84 implemented pages). `dpc` (18 pages) is not released.
- `src/registry.ts` releases only the `tasks` module in every build. Other generic module pages stay hidden.
- Only released modules and released section directories appear in the app menu. The shared page menu (search, favorites, recent pages, everyday shortcuts, browse sections) and Today section shortcuts list only released pages. Any route outside the release list falls back to Today.
- Section directories label released pages "Available" and keep unimplemented pages as "Approved · not yet implemented" with "Coming later". They do not use development-preview wording.
- Production and development use the same release gate. `import.meta.env.DEV` is used only for the loopback emulator hookup in `src/firebase.ts`.
- Do not show an approved-but-unimplemented page as working. Do not show an implemented page as available unless it is in the release list. Do not mark any page authenticated-tested without actual authenticated E2E evidence.

## Required implementation constraints
- Master Calendar: integrate Google Calendar into planning flows, without inventing sync or forcing a separate calendar page. Google Calendar sync is not implemented; no sync is claimed.
- Online Grocery Ordering: cart preparation only, not retailer checkout.
- DPC: deferred until personal features; no patient-identifiable or confidential clinical information.
- Family: private organization only, no shared accounts.
- Navigation Customization: reorder sections and favorites. Preferences are device-local and account-scoped on that device.
- Survey ledger remains authoritative for detailed per-page requirements beyond names.

## Release verification
- `src/release.test.tsx` checks the explicit list, confirms every page of every released section resolves and opens, confirms DPC stays closed, confirms modules other than Tasks stay closed, and checks helper faith/home routes.
- `playwright.config.ts` release projects build the production bundle (`import.meta.env.DEV` is false) and check one real page in each released section on desktop and phone. They also check that DPC is absent from the menu and page search, that no development-preview wording appears, and that the Settings export download works. Firebase Auth/Firestore HTTP is mocked, so no live project or personal data is used.
- Signed-in emulator E2E covers all 16 Faith pages, Today focus/quick wins/recurrence, and Family Hub/Meetings/Activities on desktop and phone.
- Run `npm test` and the production Playwright check after changing the release list or routes.

## Next development steps
1. Keep DPC closed until the personal pages pass owner acceptance.
2. Open DPC and additional generic modules only through explicit additions to `releasedSectionIds` and `releasedModuleIds`, with matching tests.
3. Complete owner visual acceptance, live dummy-data checks and Hosting rollback verification before launch.

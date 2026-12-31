# Navigation blueprint alignment

**Authoritative page names:** repository-root `MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md` on main, which lists 102 approved pages in 10 sections. This file was absent on the stacked development branch when checked; the TypeScript registry now mirrors its section/page names.

## Development and release distinction
- `navigationBlueprint.ts` records all 102 page names as **approved only**.
- The existing app exposes only currently implemented modules in production. Experimental Kitchen/Home/Wellness pages remain behind `import.meta.env.DEV`.
- The blueprint calls for 10 section entry points, section directories, grouped subcategories, and favorites. The current flat development list is not final navigation.
- Do not show an approved-but-unimplemented page as working. Do not mark any page authenticated-tested without actual authenticated E2E evidence.

## Required implementation constraints
- Master Calendar: integrate Google Calendar into planning flows, without inventing sync or forcing a separate calendar page.
- Online Grocery Ordering: cart preparation only, not retailer checkout.
- DPC: defer until personal features; no patient-identifiable or confidential clinical information.
- Family: private organization only, no shared accounts.
- Navigation Customization: reorder pages and favorites.
- Survey ledger remains authoritative for detailed per-page requirements beyond names.

## Next development steps
1. Build section-directory navigation backed by the blueprint and existing implemented routes.
2. Implement Today (Tomorrow Dashboard, Daily Briefing) and Planning (Projects, Goals, Habit Tracker, Routines) with unique functional centerpieces, then Family, Personal/Travel/Holidays, Settings, and finally DPC.
3. Finish and verify every page's seven-step acceptance gate before release approval.

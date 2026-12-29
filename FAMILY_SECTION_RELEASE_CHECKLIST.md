# Family section release checklist

Nine approved page names: Family Hub, Child Profiles, Husband Hub, Chores, Allowance and Rewards, Family Meetings, Family Traditions, Gift Planner, Family Activities.

## Development implementation
- Each page has private personal-workspace Firestore-backed entry CRUD, completion, dates, loading/retry and empty states.
- Family Hub shows a page-local overview; it is not yet a cross-page dashboard.
- Development navigation only. No shared accounts, payment processing, automatic reminders or DPC data.

## Required before release
- [ ] Reconcile each page's detailed survey feature requirements (not just page names) against implemented controls.
- [ ] Replace generic entry forms with page-specific workflows where survey requires them, including allowances/rewards logic, profiles, family meeting follow-ups and gifts.
- [ ] Decide whether Family Chores should link to existing Household Chores instead of creating separate records; avoid duplicating responsibilities.
- [ ] Authenticated create/edit/complete/delete/reload tests for all nine pages, including access isolation across users.
- [ ] Mobile, desktop, keyboard, screen reader and both theme acceptance.
- [ ] Privacy review: avoid collecting child-identifying details, medical data, confidential family information; no sharing per survey.
- [ ] Verify export/restore behavior and Firestore security rules for all family module IDs.
- [ ] Confirm production approval separately. Do not deploy automatically.

These are functional development previews, not production-ready pages.

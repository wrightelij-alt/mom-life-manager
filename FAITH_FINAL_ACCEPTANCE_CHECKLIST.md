# Faith section release acceptance

This is a development checklist, not a release approval. All 16 routes have development implementations.

## External content blockers
- [ ] Romcal engine installed with verified US calendar plugin and lockfile, then liturgical observances displayed.
- [ ] Liturgy of the Hours daily prayer content integrated from a verified compatible source with license review; currently an hour selector and external links.
- [ ] Daily Mass Reading references checked for date coverage and accuracy; official USCCB links retained.

## Cross-cutting verification
- [ ] Each of 16 pages compared against survey Want decisions and approved behavior.
- [ ] Authenticated create/edit/delete/refresh tests on every data-writing page.
- [ ] Cross-account isolation and cross-device sync of prayer favorites, including concurrent updates and failure recovery.
- [ ] Rosary resume behavior for old/invalid saved sessions.
- [ ] Responsive layout and keyboard/screen-reader checks on all pages.
- [ ] Both lavender themes and Home/DPC separation tested.
- [ ] No sensitive spiritual information exposed to other accounts.
- [ ] `npm ci`, `npm run build`, automated tests and manual acceptance all pass on final commit.

Do not merge as fully complete or deploy until these gates are addressed.

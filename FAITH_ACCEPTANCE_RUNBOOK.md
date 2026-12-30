# Faith section: consolidated acceptance runbook

This is a development milestone, **not** production approval. Test the 16 approved pages together after the current branch is built.

## Automated gate

- `cd life-manager-starter`
- `npm ci`
- `npm run build`
- `npm test`
- `npm run test:survey`
- Run the existing Firestore rules and phone/desktop browser checks in CI.

## Manual acceptance (authenticated, use fictional sample records)

1. Catholic Home: cards and summaries navigate correctly.
2. Prayer Dashboard: favorite an area, reload, sign into the same account on another browser and confirm sync; different account must not see favorites.
3. Daily Mass Readings: yesterday/today/tomorrow, unavailable dates and official USCCB link.
4. Liturgy of the Hours: date, seven prayer-hour cards, small screen layout, iBreviary fallback. Full in-app texts are **not yet complete**.
5. Liturgical Calendar: month/year boundaries, keyboard arrows, selected date, observances, colors, USCCB link. Verify local diocesan exceptions separately.
6. Rosary Companion: all mystery sets, decade navigation, save and resume.
7. Divine Mercy Chaplet: progress and saved history.
8. Prayer Intentions: create/edit/delete and privacy.
9. Spiritual Journal: dated entry, search, edit/delete and privacy.
10. Confession Planner: private preparation and checklist.
11. Adoration Planner: schedule, notes and history.
12. Catholic Family Activities: plan, complete and filter.
13. Homily Notes: create, edit, date and follow-up.
14. Retreat Planner: agenda, scheduling and completion.
15. Spiritual Goals: next steps, progress and review date.
16. Saints Library: search, favorite and edit study notes.

For each persistent page: save, refresh, edit, delete, and verify account isolation. Test both lavender themes, 320px phone width, keyboard-only use, screen-reader labels and error/empty states.

## Unresolved release gate

Complete in-app English Liturgy of the Hours texts are not connected. Do not mark Faith fully complete until the source language, rights, date-specific content and reader are verified and exercised in a browser. Keep PR #10 unmerged until this and the consolidated acceptance round are resolved.

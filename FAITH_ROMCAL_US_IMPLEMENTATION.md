# United States romcal implementation checklist

Chosen source: https://<scrubbed-url-domain>/romcal/romcal

## Correct packages
- `romcal`
- `@romcal/calendar.united-states` (confirmed in upstream docs/calendar-plugins.md)
- Use exact matching tested versions, not floating `@dev` for release. Install with npm and commit package.json + package-lock.json together.

## Calendar API
- Import `Romcal` from `romcal` and the US localized calendar export from `@romcal/calendar.united-states` (verify export name against the installed package before committing).
- Initialize `new Romcal({ localizedCalendar: ..., scope: 'gregorian' })`.
- `await generateCalendar(year)` returns an ISO date keyed object with an array of observances per day. First observance is primary; optional memorials may follow.
- Render name, rank, liturgical colors, season, and optional observances from the returned data only. Never infer them from Gregorian date alone.
- Cache results per year in memory; load asynchronously with a cancellation guard; handle failure and empty states. Verify transfers and Holy Days of Obligation against the USCCB; local diocesan variations may differ.

## Environment blocker
The current execution environment returns npm registry 403 Forbidden for both `romcal` and `@romcal/calendar.united-states`. Earlier `romcal@dev` returned E404. Do not commit package imports or a hand-authored lockfile until the package can be installed and the build run.

## Acceptance tests
1. Cross-year month navigation and leap day.
2. Advent, Christmas, Lent, Holy Week, Easter, Ordinary Time.
3. United States observances, transferred feasts, and precedence.
4. Selected day details, multiple optional memorials, colors and ranks.
5. Offline/fetch failure handling and mobile keyboard accessibility.
6. Date selection links to official USCCB Mass readings.

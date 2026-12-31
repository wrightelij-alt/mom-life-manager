# Faith liturgical calendar integration status

Source chosen by owner: https://<scrubbed-url-domain>/romcal/romcal (replaces local 50-year Markdown file).

## Verified upstream contract

- `new Romcal({ localizedCalendar: ... })`, `generateCalendar(year)` returns a Promise mapping ISO dates to arrays of LiturgicalDay entries; the first entry is the primary observance.
- Core alone does not supply English translations or complete regional calendars; install a compatible localized plugin, including the US calendar where available.
- Upstream `dev` tag is beta and may break between minor releases. Pin exact compatible package versions and commit npm lockfile together.
- Do not invent feast names, colors, obligations, or regional transfers. Confirm US observances against the USCCB.

## Current deliverable

`src/LiturgicalMonthView.tsx` provides accessible responsive month browsing, date selection, today navigation, and no fabricated liturgical information. It is not yet wired into the route. Do not mark romcal integration complete.

## Blocker

The execution environment's npm registry did not resolve `romcal@dev` (E404), so package installation and lockfile generation could not be completed safely. Do not edit package.json without a matching lockfile. Recheck the registry and available plugin versions before implementing the actual calendar engine.

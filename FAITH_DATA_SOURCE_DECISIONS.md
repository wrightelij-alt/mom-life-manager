# Faith data sources and integration decisions

## Liturgical Calendar: selected source

**Decision:** Use [romcal/romcal](https://<scrubbed-url-domain>/romcal/romcal) to generate the Roman Rite liturgical calendar. This supersedes the proposed import of `liturgical-calendar-50yr.md`; no local file upload is required.

- Romcal is MIT licensed, works in modern browsers and supports calendar generation by year. Its v3 API is still beta and may have breaking changes. Pin exact tested versions, not floating `@dev`, before integration.
- The core package does not include the complete English/localized calendar. Install the corresponding `@romcal/calendar.*` plugin as well; select a suitable United States calendar where available, otherwise clearly label the General Roman Calendar and its regional limitations.
- The intended experience is a date-focused calendar with month navigation, liturgical observance, rank, season and color when present, and a date detail panel. Avoid asserting a holy day of obligation based solely on generic worldwide rules.
- Integrate through npm with a committed package-lock update, not an unpinned CDN script. Validate `calendarFor` output and TypeScript types against the installed version. Cache computed years in memory and calculate dates without storing sensitive user data.
- Test leap years, Advent year boundaries, transferred solemnities, regional differences, timezone date display, and empty/error states. Compare a representative date set against an authoritative US calendar before release.
- **Status:** source chosen and documented; package integration, UI implementation and validation remain outstanding. Do not display invented dates or call the calendar complete yet.

## Other Faith sources

- [cpbjr/catholic-readings-api](https://<scrubbed-url-domain>/cpbjr/catholic-readings-api): year/date-specific Scripture citation metadata and USCCB links. Coverage and accuracy vary by year; validate against USCCB.
- [westhong/catholic-daily-readings](https://<scrubbed-url-domain>/westhong/catholic-daily-readings): alternative citation metadata architecture; not integrated.
- [Breviarium-app/breviarium--core](https://<scrubbed-url-domain>/Breviarium-app/breviarium--core): candidate TypeScript library for the modern Liturgy of the Hours; license, supported language and package integration need evaluation.
- [DivinumOfficium/divinum-officium](https://<scrubbed-url-domain>/DivinumOfficium/divinum-officium): Traditional Roman Breviary, not a drop-in substitute for the modern Hours.
- [VytautasV/ibreviary](https://<scrubbed-url-domain>/VytautasV/ibreviary): older scraper; avoid using as a production data pipeline.
- USCCB texts and readings require separate consideration of copyright and usage permissions; citation metadata is distinct from reproducing full texts.

## Remaining release gates

- Integrate and pin romcal plus a suitable localized calendar plugin, update npm lockfile, build and test.
- Verify source correctness, regional precedence, accessibility and mobile layouts.
- Select and validate an appropriate Liturgy of the Hours engine before displaying full texts.

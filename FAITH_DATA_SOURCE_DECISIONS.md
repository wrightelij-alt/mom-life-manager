# Faith data sources and integration decisions

- User's local calendar: `C:\Users\Elijah Wright\Downloads\mom-life-manager\liturgical-calendar-50yr.md`. This file is not in the connected workspace or GitHub branch yet. **Do not claim it has been read or imported.** Ask user to upload or commit it for validation before presenting any 50-year liturgical dates.
- `cpbjr/catholic-readings-api`: https://<scrubbed-url-domain>/cpbjr/catholic-readings-api . Verified JSON schema for 2026, year/date-specific Scripture **citations** and USCCB link. In development, fetch metadata only, with graceful unavailable state and explicit attribution. Coverage and accuracy vary by year; validate against USCCB.
- `westhong/catholic-daily-readings`: https://<scrubbed-url-domain>/westhong/catholic-daily-readings . Alternative citation-only metadata architecture. Not integrated.
- `Breviarium-app/breviarium--core`: https://<scrubbed-url-domain>/Breviarium-app/breviarium--core . Candidate TypeScript library for Roman Rite Hours. Needs license, supported language and package integration evaluation; not installed.
- `DivinumOfficium/divinum-officium`: https://<scrubbed-url-domain>/DivinumOfficium/divinum-officium . Traditional Roman Breviary, not a drop-in substitute for modern Liturgy of the Hours.
- `VytautasV/ibreviary`: https://<scrubbed-url-domain>/VytautasV/ibreviary . Old scraper; avoid using as production data pipeline. Link to official iBreviary for now.
- USCCB liturgical texts: https://<scrubbed-url-domain>/committees/divine-worship/policies/copyright-permissions-requirements . Distinguish citation metadata from full licensed text.

## Remaining
- Import and validate local 50-year calendar file, parse structured dates, handle observance precedence and regions.
- Test date boundaries, timezones, API outages, security/privacy, accessibility and source correctness.
- Decide on an appropriate authorized Liturgy of the Hours engine and license before displaying full texts.

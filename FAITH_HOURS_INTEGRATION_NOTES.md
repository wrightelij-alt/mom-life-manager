# Faith: Liturgy of the Hours integration and verification

The Faith branch uses `breviarium@3.2.4` for Spanish-language date-specific prayers. The loader creates `new Breviarium(date)` and calls one of seven instance methods. It maps known text and string-array fields to React text nodes, never HTML injection. English prayer texts remain external through iBreviary; this does not constitute licensed in-app English coverage.

## Test layers

- `src/hoursPrayerLoader.test.ts`: mocked instance dispatch, invalid dates, leap day and seven-hour selection.
- `src/hoursPrayerMapping.test.ts`: mapped content shapes including readings, responsories, intercessions and Night Prayer.
- `src/hoursPrayerLive.test.ts`: **unmocked** installed Breviarium package smoke checks for all seven hours on Christmas 2026, plus date transitions.

Run from `life-manager-starter`: `npm ci && npm run build && npm test`. A green mock test or TypeScript build alone does not prove the dataset is readable. If the unmocked smoke suite fails, inspect the installed 3.2.4 API, date coverage and returned records before adjusting the mapper. Do not weaken assertions to hide missing content.

## Release gate

Check real browser rendering on phone and desktop for each hour, date transitions, multiple options, Spanish labels, external English fallback, empty/error/loading states and safe literal markup. Run the complete 16-page Faith acceptance runbook and Firestore rules/account-isolation tests. Do not merge or deploy without explicit approval.

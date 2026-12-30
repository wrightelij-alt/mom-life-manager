# Liturgy of the Hours integration: implementation notes

## Verified source

- Repository: https://<scrubbed-url-domain>/Breviarium-app/breviarium--core
- npm package: `breviarium`
- The README documents `new Breviarium(date)`, `getOfficium`, `getLaudes`, `getTertia`, `getSexta`, `getNona`, `getVesperae`, and `getCompletorium`, all with optional dates.
- Some hours return multiple alternatives for the same date, so the UI must offer a selection rather than silently choose one.
- The documented sample prayer texts and dataset are Spanish. The app is currently English-language. **Do not label Spanish text as English or claim an English complete office until its data has been checked.**

## Form follows function

1. Date picker and five prayer-hour choices already exist; Daytime Prayer should offer Midmorning (Terce), Midday (Sext), and Midafternoon (None) when full content is enabled.
2. Render a structured prayer reader with hymns, psalm antiphons, psalm references, Scripture, intercessions, and closing prayer as present in the source. Never fabricate missing elements.
3. Handle optional memorial/ferial variants explicitly.
4. Show source language and attribution; never inject HTML from the dataset without sanitization.
5. Preserve private prayer activity separately from reference content; do not persist complete prayer texts in Firestore.
6. Provide a clear fallback to a trustworthy complete breviary resource if the requested date/hour cannot be generated.
7. Check liturgical year boundary dates, Sundays, solemnities, and transferred observances against official local references.

## Release gate

Do not mark Liturgy of the Hours complete until the package is pinned with a matching lockfile, text language and rights are verified, the requested daily hours render in-app, and browser tests cover the reader and unavailable-data states.

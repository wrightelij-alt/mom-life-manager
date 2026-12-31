# Faith section: 16-page acceptance matrix

This is a **development verification checklist**, not a declaration of authenticated acceptance. Preview routes are currently guarded by `import.meta.env.DEV`.

## Automated evidence

- TypeScript/Vite build, unit tests, Firestore authorization, survey importer and unauthenticated phone/desktop smoke tests run in PR #15 CI.
- Unit tests cover 16 Faith route IDs, date validation, Rosary and Chaplet progression, saved-record summary filtering, and direct-source fallbacks for the calendar and Saints explorer.
- CI's browser smoke test currently exercises the **Firebase-unconfigured fail-closed state**, not a signed-in user or remote iframe contents.

## Manual authenticated acceptance, pending

For each row: sign in with a dedicated test account; navigate via Faith directory; verify intended content, save/edit/delete if applicable; refresh; switch themes; inspect phone and desktop; test account isolation; verify no errors; confirm external source opens in English. For any optional iframe, inspect the actual rendered content and fall back to the direct link when blocked.

| Faith page | Primary behavior to verify | Status |
| --- | --- | --- |
| Catholic Home Dashboard | Live saved counts and shortcuts to Faith screens | Pending authenticated test |
| Prayer Intentions | Private create/edit/delete and cross-page count | Pending authenticated test |
| Spiritual Journal | Private reflections persist and appear in Prayer Dashboard | Pending authenticated test |
| Daily Mass Readings | Date-specific USCCB English link; iframe and fallback | Pending external/authenticated test |
| Prayer Dashboard | Correct saved intention, reflection, Rosary and Chaplet counts | Pending authenticated test |
| Rosary Companion | Mystery navigation, save/resume, correct session records | Pending authenticated test |
| Divine Mercy Chaplet | Seven stages, save/resume, English source | Pending authenticated test |
| Liturgy of the Hours | English publisher opens; date/hour selection limitations shown | Pending external/authenticated test |
| Saints Library | Searchable sourced starting list, Vatican index, private notes | Pending authenticated test |
| Liturgical Calendar | 2026-2028 USCCB PDF links and optional styled preview | Pending external/authenticated test |
| Confession Planner | Private preparation notes | Pending authenticated test |
| Adoration Planner | Private planning notes | Pending authenticated test |
| Catholic Family Activities | Save plans and open liturgical resource | Pending authenticated test |
| Homily Notes | Private notes and Prayer Dashboard summary | Pending authenticated test |
| Retreat Planner | Private plans persist | Pending authenticated test |
| Spiritual Goals | Private goals persist | Pending authenticated test |

## Known limitations

- External sites can deny iframe embedding. An iframe appearing in the DOM is **not proof** that its remote content loaded. Direct publisher links remain available.
- The USCCB liturgical calendar is publisher-hosted as an official PDF, not parsed into a day-by-day native calendar. The Saints Library starts with a small curated list, not a complete offline encyclopedia.
- Signed-in end-to-end acceptance needs a configured Firebase test environment and test account. Do not enter real sensitive information during pre-release testing.
- The user's screenshot-guided visual pass (issue #16) remains pending. DPC remains deferred. No merge or deployment without approval.

# Faith experience: product progress and acceptance status

**Branch:** `copilot/faith-section-2026-12-30` | **PR:** #10 (draft, do not merge or deploy without approval)

The current development branch gives each of the 16 Faith pages a central purpose. This is a product implementation inventory, **not** an authenticated end-to-end certification.

| Page | Central experience | Current implementation |
| --- | --- | --- |
| Catholic Home | Three-stop reflection path | Prompt selection, private writing, saved archive and intentions |
| Prayer Dashboard | Prayer compass | Favorite actions, private preference sync, saved counts and weekly activity |
| Prayer Intentions | Intention garden | Active/answered/archived filters, private CRUD and quick lifecycle actions |
| Spiritual Journal | Personal notebook | Prompt focus, date ribbon, private editor and searchable archive |
| Rosary Companion | Five-mystery path | Four sets, stage selection, progress, save/update/resume |
| Divine Mercy Chaplet | Seven-stage prayer path | Progress, save/update/resume and external full prayer guide |
| Liturgy of the Hours | Seven-hour day arc | Date-specific Breviarium Spanish reader, external English fallback |
| Daily Mass Readings | Reading lectern | Date controls, reference metadata, USCCB link and unavailable states |
| Liturgical Calendar | Month atlas | romcal US calendar, date selection, keyboard navigation and selected observance |
| Saints Library | Personal study shelf | Saved study entries, verified-source field, favorites and search |
| Catholic Family Activities | Seasonal idea path | Activity planning, supplies, dates, progress and filtering |
| Confession Planner | Preparation pathway | Private practical steps; no sins or confessional details |
| Adoration Planner | Visit timeline | Visits, notes, dates and completed history |
| Homily Notes | Takeaway notebook | Date, reflection, action and follow-through |
| Retreat Planner | Session timeline | Preparation, sessions, dates and completion |
| Spiritual Goals | Milestone trail | Small steps, review dates and progress stages |

## Verification status

- Unit tests cover planning focal views, intention lifecycle compatibility, prayer compass navigation, Rosary and Chaplet stages, Breviarium mapping and hour selection.
- GitHub CI includes build, unit, survey, Firestore rules and unauthenticated phone/desktop smoke tests. A green check does not replace authenticated full-page browser acceptance.
- Still required before release: authenticated CRUD and account-switching tests for all persistent pages, visual inspection at 320px and desktop in both lavender themes, actual date-specific prayer reader checks, accessibility review, and manual product feedback.
- The reading reference source and Catholic content licenses must be reviewed before claiming full in-app texts. The English Liturgy of the Hours remains an external fallback.

Do not merge or deploy without explicit owner approval.

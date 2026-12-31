# Faith section: 16 approved pages, form follows function

**Status:** development plan, not proof of completed pages or production approval. All content must follow Mom's exact Want selections. Never fabricate Mass readings, saints' biographies, liturgical dates or prayer text. Preserve Home/DPC separation, owner-scoped Firestore, no sharing, and development-only navigation.

| Page | Primary task and distinctive UI | Acceptance gate |
|---|---|---|
| Catholic Home Dashboard | Daily bento overview of intentions, journal, and spiritual plans | Existing SpiritualHome; integrate approved cards without inventing readings |
| Daily Mass Readings | Date picker, source attribution, readings and citation links | Verified licensed Catholic readings feed; show unavailable state otherwise |
| Prayer Dashboard | Prayer routine and intention overview with progress | Aggregate actual saved prayer entries |
| Rosary Companion | Mystery selector and optional private prayer progress | Verified Catholic prayer text/license, no fabricated text |
| Divine Mercy Chaplet | Step-by-step devotional companion and private progress | Accurate prayer source and user-controlled progression |
| Liturgy of the Hours | Hour selector and links to authoritative current texts | Source/licensing verified; no synthetic office texts |
| Prayer Intentions | Private create/edit/delete and reflection | Reuse existing PrayerIntentions |
| Spiritual Journal | Dated reflection editor, archive and search | Owner-only persistence, export and deletion |
| Saints Library | Searchable saints reference cards and favorites | Credible source and accurate feast dates |
| Liturgical Calendar | Liturgical year/date navigation | Verified calendar source, timezone and local observance caveats |
| Confession Planner | Private preparation checklist and optional reminders | Avoid storing sensitive sins by default |
| Adoration Planner | Visits, intentions and preparation checklist | No fabricated parish schedules |
| Catholic Family Activities | Faith activity idea board and planned/completed state | Approved activities only, no unverified claims |
| Homily Notes | Date, speaker/topic optional, reflection and follow-ups | Private notes, no fake homily content |
| Retreat Planner | Retreat preparation, sessions and post-retreat actions | Dates and progress persist |
| Spiritual Goals | Goal cards, milestones and review cadence | Private progress and completion history |

## Required release checks
- Exact survey-level parity, no No/Maybe/blank features.
- Unique purpose-led layouts, meaningful task workflows, not 14 identical CRUD forms.
- Validated create/edit/delete and refresh persistence where appropriate.
- Authenticated owner isolation, Firestore rules, export/restore, privacy, mobile/desktop, keyboard/screen reader and both themes.
- No paid services or production deployment without explicit approval.

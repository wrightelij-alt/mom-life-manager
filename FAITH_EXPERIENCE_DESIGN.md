# Faith experience: page-by-page product direction

Design principles: a softer, structured composition, **one central interaction per page**, gentle lavender hierarchy in both approved themes, quiet supporting controls rather than bento grids. Each central interaction should do useful work, remain accessible by keyboard, and store personal data only in owner-scoped records. No fabricated Catholic content or unlicensed texts. This is a product design guide, not acceptance certification.

| Page | Central experience | Supporting interactions and connections |
| --- | --- | --- |
| Catholic Home | Three-stop reflection path (gratitude, prayer, action), with one-tap writing prompt | Private reflection archive, intentions below; links to prayer, journal and calendar |
| Prayer Dashboard | A personal prayer compass focused on favorite next actions | Account-synced shortcuts, saved activity and intentions; jump to Rosary, Chaplet and Journal |
| Prayer Intentions | An intention journey from active through answered or archived | Focused list, prayer notes, filtering, private CRUD; summary on Prayer Dashboard |
| Spiritual Journal | A notebook with a date-based reflection ribbon | Searchable archive, prompts, comfortable editor, private CRUD; recent reflections on Home |
| Daily Mass Readings | A date-focused readings lectern | References and official USCCB link, clear unavailable states; liturgical date connection |
| Rosary Companion | A five-decade prayer ring with current mystery at center | Mystery sets, prayer progression, save/resume and history; Prayer Dashboard shortcut |
| Divine Mercy Chaplet | A guided bead path with current prayer emphasized | Save/resume, completion history and quiet prayer mode |
| Liturgy of the Hours | A seven-part day arc for hour selection | Date-aware Spanish reader, multiple options, English external fallback, error states |
| Saints Library | A personal discovery shelf centered on selected saint | Search, verified source references, study notes, favorites, relevant calendar dates |
| Liturgical Calendar | An interactive month with selected day as focal detail | US romcal observances, seasons, colors, keyboard navigation, readings link |
| Confession Planner | A preparation pathway with discrete steps | Private checklist, planned date, no storage of sins or confessional details |
| Adoration Planner | A quiet visit timeline | Plan, preparation notes, visited history; no unverified parish schedule claims |
| Catholic Family Activities | A seasonal activity wheel | Activity ideas, supplies, date, status; links to calendar and saints |
| Homily Notes | A sermon notebook centered on one takeaway | Mass date, notes, one action, follow-up and archive |
| Retreat Planner | A retreat agenda timeline | Sessions, preparation, completion, reflection and next steps |
| Spiritual Goals | A gentle milestone trail | Next small step, review date, progress, completion; Prayer Dashboard summary |

## Implementation sequence and quality gate

Work page by page: design the focal interaction; wire real records and navigation; implement mobile and both themes; run focused unit tests, build and authenticated browser interactions where credentials/emulators are available. Do not mark a page fully accepted from source inspection or fail-closed unauthenticated tests alone. Keep PR #10 draft and unmerged until owner approval.

## Progress

- Catholic Home: reflection path and private writing flow implemented. Awaiting authenticated browser acceptance.
- Remaining pages: design directions defined, implementation and acceptance ongoing.

# Release gate checklist: do not deploy until all mandatory checks pass

**Automated status (2027-01-02):** CI runs fresh `npm ci`/build/unit tests, survey importer tests, Firestore rules emulator tests, phone and desktop browser smoke tests plus the production build release projects (one page in every released section, DPC hidden, export download), and signed-in emulator acceptance for Today, Faith and Family. Passing automation does not replace the owner checks below. Release gates are described in `RELEASE_READINESS.md`.

- [ ] Fresh `npm ci`, `npm run build`, `npm test` on current commit.
- [ ] Firestore rules emulator tests including new modules and wrong-owner denial.
- [ ] Browser tests at 320px and desktop, keyboard navigation and visible focus.
- [ ] Authentication sign-in/out, reload, owner-only data access and account recovery.
- [ ] Task, meal, grocery, exercise and prayer workflows: CRUD, empty/error states and persistence across devices.
- [ ] Task recurrence transaction: concurrent completion, duplicate retries, date boundaries and history semantics.
- [ ] Interrupted connection: preserved drafts, duplicate prevention, honest offline behavior.
- [ ] Export verified and restore procedure tested using dummy data.
- [ ] Privacy review: no patient-identifiable data, confidential hospital records, credentials or sharing.
- [ ] Free Spark quotas, external integration permissions, cost review and no paid service.
- [ ] Mom approves first-release subset and layout; manual acceptance on her phone.
- [ ] Rollback procedure and current commit recorded.

Approved does not mean implemented; implemented does not mean tested; tested does not mean released.

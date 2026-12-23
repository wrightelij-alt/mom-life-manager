# Build progress
- [x] Auth, module gate, Firestore CRUD and survey importer implemented (live integration not verified)
- [x] CI compile, registry, survey, security and browser jobs configured
- [x] Browser smoke tests reported passing by project owner after Playwright URL fix
- [x] Firebase Spark setup and privacy checklist documented
- [ ] Live Firebase Spark project, region, test account and web config established
- [ ] Live auth, owner-only CRUD and cross-device persistence verified
- [ ] Survey approvals and deployment

## 2026-12-22 — Firebase preparation
Requirement: MASTER_BUILD_PLAN.md Day 0 technical dependency, not Mom's survey selection.
Files: FIREBASE_SETUP.md, DECISIONS.md, BUILD_PROGRESS.md.
Delivered: Step-by-step no-cost Firebase Spark setup and safe testing checklist, including web config handling, temporary developer email/password testing, Firestore region gate, owner-only rules, quotas, and deployment restrictions. No Firebase console project was created or region chosen by the assistant.
Evidence: Project owner reports browser tests now work. Live Firebase authentication and CRUD have not been tested. Firebase official pricing and Firestore location docs reviewed; location is irreversible after creation.
Next: Create Spark project and web app under developer's account; choose Firestore region deliberately; run controlled test-account authentication and data permission checks. Keep all feature approvals empty pending survey.

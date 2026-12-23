# Build progress
- [x] Firebase Spark and live dummy CRUD previously verified; no real data or released modules
- [x] Production dependency audit: 0 vulnerabilities (developer PowerShell output after Firebase 13 upgrade)
- [x] Local `npm run build` passed with Vite 6.4.6 (developer output)
- [x] Firebase rules test library aligned to Firebase 13; CI Node runtime changed to 24 (new run pending)
- [ ] CI build, emulator, registry and browser jobs passing after dependency upgrade
- [ ] Seven moderate development dependency findings reviewed/remediated
- [ ] Reproducible lockfile committed; live second-account denial and UI acceptance
- [ ] Mom's survey and deployment

## 2026-12-22 — Dependency remediation follow-up
Developer's fresh install resolved 0 production vulnerabilities, 7 moderate dev-only findings (glob/minimatch via firebase-tools), and produced a successful TypeScript/Vite build. npm warned that `@firebase/rules-unit-testing@4.0.1` peers with Firebase 11 while app now uses Firebase 13. GitHub Actions run #33 failed four jobs rapidly after this upgrade, consistent with install-time peer conflicts; exact failing step is not yet confirmed.
Official Firebase SDK changelog identifies rules-unit-testing 6.0.0 as updated for Firebase 13. Updated dev dependency to ^6.0.0 and CI/.nvmrc to Node 24, which that release requires. This is a compatibility correction, not yet a passing CI result. The remaining dev advisories need separate evaluation; do not force a downgrade of Firebase CLI.
Next: Review new CI run, address any API/runtime regressions, then lock dependencies and rerun audits. Do not enable unapproved features or deploy.

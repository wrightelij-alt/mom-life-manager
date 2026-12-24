# Data export foundation, 2026-12-24

- [x] Versioned JSON bundle schema with format identifier and timestamp.
- [x] Record shape validation, size guard and round-trip parser.
- [x] Six unit tests written.
- [ ] Run tests, validate download UI, privacy and secure filename behavior.
- [ ] Test actual backup export from owner-scoped Firestore records.
- [ ] Design and test safe restore (duplicate IDs, conflict handling, ownership, schema migration) before offering import.
- [ ] Never claim automatic backups or recovery until verified.

This is a serialization foundation only. No backup UI, restore, deployment or paid service.

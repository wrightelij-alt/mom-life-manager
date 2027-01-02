# User-triggered export UI milestone

- [x] Download control queries authenticated owner-scoped records and serializes versioned JSON.
- [x] Explicit confirmation warns that exported data is readable and unencrypted.
- [x] Blob URL download and cleanup; error and busy states.
- [ ] Test with dummy data, verify downloaded JSON parses and matches Firestore records.
- [ ] Test large records, browser download permissions, offline failures and mobile.
- [ ] Add to navigation only after tests and privacy review.
- [ ] Restore remains unimplemented; do not promise backup recovery.

This control is now shown on the Settings page (2027-01-02). The production build check clicks **Download JSON export** against a mocked empty account and verifies the filename and JSON format. Live dummy-data export, large records, offline failures, browser download permissions and mobile download still need manual checks. Restore remains unimplemented; no automatic cloud backup, paid service or deployment.

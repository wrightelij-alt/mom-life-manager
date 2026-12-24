# User-triggered export UI milestone

- [x] Download control queries authenticated owner-scoped records and serializes versioned JSON.
- [x] Explicit confirmation warns that exported data is readable and unencrypted.
- [x] Blob URL download and cleanup; error and busy states.
- [ ] Test with dummy data, verify downloaded JSON parses and matches Firestore records.
- [ ] Test large records, browser download permissions, offline failures and mobile.
- [ ] Add to navigation only after tests and privacy review.
- [ ] Restore remains unimplemented; do not promise backup recovery.

This control is not yet exposed. No automatic cloud backup, paid service or deployment.

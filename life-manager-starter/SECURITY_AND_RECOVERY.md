# Security and recovery preparation (not deployed)

## Current boundaries
- Private owner-scoped workspace. Firestore rules allow a signed-in account to read or write only `/users/{uid}/records`. DPC, DPC administration, hospital administration, notes and events stay unreleased.
- Manual JSON export is available on the Settings page. It creates an unencrypted file on the device. Restore and automatic backups are not implemented; do not treat the app as the only copy of important information.
- Firestore owner isolation was tested with dummy accounts in the emulator; live second-account isolation still needs the owner's live check (`scripts/verify-live.mjs`). Do not treat this as a complete security audit.
- Never put Firebase Admin credentials, private keys, test passwords, or `.env.local` in Git.
- Client Firebase configuration is not an authorization mechanism. Firestore Security Rules enforce access.

## Credentials
- Rotate any test account passwords disclosed in logs or chat, then remove unused test accounts.
- Review Firebase Authentication authorized domains before any Hosting release.
- Keep administrator access limited to trusted maintainers and use multi-factor authentication where available.

## Data recovery plan to design before real data
1. Choose a backup/export mechanism that works with the actual Firebase plan and budget; verify pricing and availability before enabling it.
2. Document who can export, where backups are encrypted, retention period, and deletion process.
3. Test a restore with synthetic records in a separate test environment; verify owner isolation afterward.
4. Document recovery objectives and the impact of accidental deletion or account loss.
5. Do not claim a backup exists until an export and restore have both been demonstrated.

## Deployment rollback
- Save the last verified release commit and CI result before deploying.
- Hosting rollback (owner): Firebase Console > Hosting > choose the site (`lavender` for the app or the legacy redirect site) > Release history > choose the previous known-good release > Rollback. The bundled Firebase CLI v16 does not list a `hosting:rollback` command. Rollback is not available for preview channels.
- Verify the procedure in a test project before relying on it. Record the commit and release time in the deploy notes.
- A Hosting rollback does not undo Firestore writes, Security Rules changes, or schema changes. Rules rollback means redeploying the previous reviewed `firestore.rules` file.
- No deployment or live configuration changes are authorized by this document.

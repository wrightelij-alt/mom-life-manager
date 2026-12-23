# Security and recovery preparation (not deployed)

## Current boundaries
- Pre-release only. Do not enter real or sensitive family information.
- Firestore owner isolation was tested with dummy accounts; do not treat this as a complete security audit.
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
- Save the last verified release identifier and CI result before deploying.
- Prepare a Hosting rollback procedure and verify it in a test project.
- A Hosting rollback does not undo Firestore writes, Security Rules changes, or schema changes.
- No deployment or live configuration changes are authorized by this document.

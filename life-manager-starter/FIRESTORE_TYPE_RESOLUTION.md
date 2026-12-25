# Local Firestore TypeScript resolution issue

Reported after `npm install` changed 46 packages and local `npm run build` failed with TS7016 for `firebase/firestore`, followed by implicit-any errors in `completeTaskTransaction.ts` and `recordsRepository.ts`.

## Safe first action
1. Keep local secrets in `.env.local`; do not commit them.
2. From `life-manager-starter`, run `npm ci` to restore exact committed lockfile dependencies.
3. Run `npm run build` and `npm test`.
4. If unresolved, run `npm ls firebase @firebase/firestore typescript` and inspect the installed Firebase package exports and declaration paths.

Do not use `npm audit fix --force`, add a blanket `declare module 'firebase/firestore'`, or disable TypeScript strict mode. Those approaches could hide type problems or introduce breaking changes.

## Status
- [x] Error diagnosed as Firebase Firestore declaration resolution failure in local installation.
- [x] Safe reproducible reinstall instructions recorded.
- [ ] Verify clean `npm ci` and successful local build.
- [ ] Compare GitHub Actions build on current commit.
- [ ] If clean install fails, correct the specific dependency or package export mismatch with a tested, lockfile-preserving change.

No deployment or paid services.

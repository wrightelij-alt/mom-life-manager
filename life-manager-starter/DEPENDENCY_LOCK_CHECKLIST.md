# Dependency lock and CI checklist

Current state: `package-lock.json` is not committed. Do not switch CI to `npm ci` until a verified lockfile exists.

## Local Windows PowerShell steps (inside `life-manager-starter`)
1. Use Node 24 (matches `.nvmrc` and CI); check with `node --version`.
2. Run `npm install` to generate or update `package-lock.json`.
3. Run `npm run build`, `npm test`, `npm run test:survey`, and `npm audit --omit=dev`.
4. If all pass, stage **only** `package-lock.json`: `git add package-lock.json`.
5. Inspect staged paths: `git diff --cached --name-only` (must show only `package-lock.json`).
6. Commit and push: `git commit -m "Lock verified npm dependencies"` then `git push origin main`.
7. Verify CI passes on that commit. Only then replace workflow `npm install` steps with `npm ci` to enforce the lockfile.

Do not stage `.env.local`, passwords, or other local configuration. Do not run `npm audit fix --force` blindly. Seven moderate development-tool advisories were previously reported in glob/minimatch via firebase-tools; review them separately, without downgrading tools to silence warnings.

## Remaining release gates
- Confirm both previously exposed temporary Firebase account passwords were rotated or accounts recreated.
- Confirm all GitHub Actions jobs, including Firestore emulator authorization tests, pass.
- Keep Mom's survey choices unselected and optional modules disabled until she approves them.
- Do not deploy production Hosting or enter real family data until acceptance and security gates are complete.

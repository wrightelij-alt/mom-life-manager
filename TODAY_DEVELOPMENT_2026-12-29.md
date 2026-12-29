# Mom Life Manager | Development checklist | 2026-12-29

## Today's priorities
- [x] Inspect current repository components and identify next complete section.
- [x] Implement Exercise & Movement section on an isolated review branch.
- [x] Add development-only navigation to Exercise & Movement; leave production release gate unchanged.
- [x] Add activity entry, editing, deletion, filtering, summary, validation, retry, and clear empty/error states.
- [ ] Run `npm run build` and `npm test` in a checkout of this branch.
- [ ] Run `npm run test:e2e` and `npm run test:rules` with test credentials and local emulator.
- [ ] Manually verify authenticated create/edit/delete/persistence at phone and desktop widths.
- [ ] Review unmerged Frontend, Design, and QA agent commits before integration.
- [ ] Integrate the reviewed branch only after checks pass; do not deploy.
- [ ] Update canonical feature tracker with actual verification evidence.

## Definition of done
An approved feature must have a reachable local UI, create/edit/delete as applicable, persistent storage, validation, clear error handling, accessible controls, responsive behavior, and verified tests. A production release needs separate approval.

## Current scope
Exercise & Movement is a local development preview using the existing owner-scoped Firestore repository and existing approved activity kinds. No health advice, device tracking, family sharing, or paid services. Do not use sensitive data.

## Recovery / handoff
Branch: `copilot/exercise-section-2026-12-29`.
If verification fails, preserve the branch and report the failing command. Do not reset or force-push. Check for unmerged agent commits before integrating. This change has not been locally built or browser-tested by this GitHub-only session.

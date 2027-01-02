# Mom Life Manager: hands-on preview and feedback

This is a **development preview**, not a release or deployment. It is intended for the owner to see the latest UI, try existing workflows, and compare pages with saved reference screenshots. Do not enter real sensitive, clinical, financial, patient, or employer information.

## Open the current PR #15 development version

Use a local checkout of `wrightelij-alt/mom-life-manager` with Node.js 22+ installed. In a terminal at the repository root:

```powershell
git fetch origin
git switch copilot/personal-planning-redesign-2026-12-30
git pull --ff-only origin copilot/personal-planning-redesign-2026-12-30
cd life-manager-starter
npm ci
npm run dev
```

Open the **Local** URL printed by Vite (normally `http://localhost:5173/`). Keep the terminal running while exploring. If `git switch` says the branch is not present locally, use `git switch --track origin/copilot/personal-planning-redesign-2026-12-30` after fetching. Do not merge the PR to preview it.

### Authentication and data

The app requires Firebase web configuration in `.env.local` based on `.env.example` and a configured Firebase Auth test account. The development preview is not a public demo and does **not** automatically bypass authentication. Do not commit `.env.local` or any credentials. Use a dedicated test account and test-only data. If sign-in is not configured, stop rather than trying production credentials or modifying authorization rules. CI's emulator-based Faith acceptance is not proof that a personal Firebase account is ready.

### Explore in this order

1. **Today**: dashboard, tomorrow, daily briefing, tasks and calendar shortcuts.
2. **Planning**: projects/goals task bridge, habits, repeatable routines.
3. **Family**: Family Hub, meeting follow-ups and task links.
4. **Faith**: English resources, Rosary, Divine Mercy, journals, calendar and Saints. External iframe rendering depends on the publisher; try direct links if an embed is blocked.
5. **Kitchen**: recipe book, meal planner and simple grocery checklist.
6. **Home**: recurring care, maintenance history, due dates.
7. **Wellness**: dashboard and existing personal tracking pages.
8. **Personal and Travel**: packing checklist, reading shelf, learning paths and other plans.
9. **Settings**: two lavender themes and navigation preferences. Background automations are not enabled.

For each page, try the primary action, edit an entry, navigate away and back, then verify the saved information is still present. Check the layout at a narrow phone width and a desktop width, and in both Lavender Mist and Obsidian Lavender. Compare with saved screenshots when available.

## Feedback template

For each issue, record:
- Section and exact page name
- Screenshot or screen size and selected theme
- Expected placement or behavior (reference screenshot if available)
- Actual behavior, including whether data was lost or a feature became inaccessible
- Severity: blocker / usability / cosmetic

**Preservation rule:** screenshots guide arrangement, not removal. Keep all key features, saved content, cross-page connections and account-scoped data. No Liquid Glass in this phase. Do not merge or deploy without approval.

## Optional checks

```powershell
npm run build
npm test
```

Automated CI covers build, unit tests, Firestore rules, smoke tests and emulator-authenticated Faith acceptance, but it does not replace the owner's visual review. The screenshot-based page-by-page acceptance remains outstanding.

# Planning and Family seven-step acceptance ledger

Reference: `MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md` on main. All changes remain development-only on PR #15.

## Planning (6)
- Master Calendar: **approved, not implemented**. Google Calendar integration belongs inside planning flows; do not claim synchronization or create an unapproved duplicate calendar.
- Task Manager: existing dedicated task manager with recurrence/subtasks; still needs final seven-step acceptance.
- Projects: Milestone River, owner-scoped records, stage advancement and editing.
- Goals: Growth Horizon, owner-scoped records, stage advancement and editing.
- Habit Tracker: Habit Garden, gentle progress stages, no punitive streak scoring.
- Routines: Routine Loop, owner-scoped repeatable routine entries and stages; no automatic scheduling yet.

## Family (9)
- Family Hub: Family Constellation.
- Child Profiles: Growing Chapters.
- Husband Hub: Shared-Life Compass.
- Chores: Helping Hands Path.
- Allowance and Rewards: Reward Stars, nonfinancial reward notes only.
- Family Meetings: Conversation Circle.
- Family Traditions: Tradition Garland.
- Gift Planner: Gift Ribbon.
- Family Activities: Adventure Trail.

Each Family development page supports private record creation, editing, deletion, selection and progress advancement. These are foundational implementations, not proof of all survey-specific fields and integrations. No shared family accounts.

### Family batch update (2027-01-02, PR #15 work)

- **Family Hub (Family Constellation):** the centerpiece is now a true circle (aspect ratio 1, checked at desktop and phone widths). Live totals count owner-scoped family entries; the follow-up line counts open meeting topics and every unfinished task linked to a meeting topic.
- **Family Meetings (Conversation Circle):** the centerpiece shows a round followed-up ring. All linked tasks for a topic are listed (older duplicate links stay visible), one new follow-up task per topic is still enforced, and editing a decision updates the meeting record only. Task details edited later in Task Manager are not overwritten.
- **Family Activities (Adventure Trail):** planned dates are saved only for this page, appear on the Master Calendar and in Today "Coming up", and an enjoyed activity leaves the active calendar and Coming up lists while its record stays in Family Activities.
- **Master Calendar routing fix:** Family and Personal entries used to open routes without their section prefix (`family-activities`, `date-night-planner`) and fell back to Today. They now open `family-*` and `personal-*` pages.
- **Focus / One thing right now:** completing a task from Today now uses the same atomic `completeTaskTransaction` as Task Manager. A recurring task advances its due date, resets its subtask checkboxes and stays open; the old direct `completed:'true'` write is gone.
- **Automated evidence:** unit tests cover the new helpers. `tests/e2e/family-auth.spec.ts` runs with the Firebase emulator on desktop 1280×800 and phone 375×812, covering create/edit/save, follow-up task creation and dedupe, refresh persistence, scheduled → enjoyed transitions, Today summary and the Master Calendar link. `tests/e2e/today-auth.spec.ts` adds recurring completion from Today Focus and One thing right now.
- **Theme screenshot check (2027-01-02):** Family Hub, Family Meetings, Family Activities and Master Calendar were captured on an emulator account with synthetic records at desktop 1280×800 and phone 375×812 in both themes: Lavender Mist (light) and Obsidian Lavender (dark, set with the app's Dark mode button). Each view confirmed the theme value, the page background (`#F4F1F8` light, `#15141F` dark) and no horizontal overflow. The 16 files are kept in the owner review folder `shots/theme-review/` in the chat workspace; they are not stored in this repository:
  - Family Hub: `family-hub-desktop-light.png`, `family-hub-desktop-dark.png`, `family-hub-phone-light.png`, `family-hub-phone-dark.png`
  - Family Meetings: `family-meetings-desktop-light.png`, `family-meetings-desktop-dark.png`, `family-meetings-phone-light.png`, `family-meetings-phone-dark.png`
  - Family Activities: `family-activities-desktop-light.png`, `family-activities-desktop-dark.png`, `family-activities-phone-light.png`, `family-activities-phone-dark.png`
  - Master Calendar: `master-calendar-desktop-light.png`, `master-calendar-desktop-dark.png`, `master-calendar-phone-light.png`, `master-calendar-phone-dark.png`
  - Note: in tall full-page phone captures, the fixed round menu button sits over some text. It is the floating navigation control, not missing content.
- **Owner visual acceptance: pending.** The theme screenshots are ready for the owner. Do not mark any page visually accepted until the owner confirms.
- **Still open:** owner visual acceptance for these pages, manual real-device checks, and the broader accessibility audit. Automated checks and screenshots are not proof of visual acceptance.

## Seven-step acceptance per page
1. Choose the distinct centerpiece: documented above.
2. Specify layout, relationships and detailed survey needs: **partial**, exact survey ledger still required.
3. Implement framework: **done for the 13 new pages**.
4. Implement all page-specific workflows: **partial**.
5. TypeScript, unit and security tests: CI runs on branch, record exact result per commit.
6. Authenticated E2E across desktop/mobile and themes: **partial** — Family Hub, Family Meetings and Family Activities have authenticated emulator coverage at desktop and phone widths. Desktop and phone theme screenshots (light and dark) exist for Family Hub, Family Meetings, Family Activities and Master Calendar, but owner visual acceptance is still pending.
7. Fix and retest every discovered issue: **partial** — the Family batch defects above were fixed and retested; the wider page-by-page register remains open.

Do not mark any page fully accepted until all seven steps have evidence. No merge or deployment.

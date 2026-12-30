# Family: purpose-built page redesign

Status: design specification for PR #9, **not completed functionality**. Preserve owner-scoped Firestore, no sharing, and development-only navigation. Do not mark pages finished because generic CRUD works.

## 1 Family Hub
Bento dashboard: upcoming dated plans from every Family page and Household Chores; open responsibilities, celebrations, and quick links. Show per-module counts and actionable empty states. Never duplicate underlying records.

## 2 Child Profiles
Card-based profiles using aliases rather than required legal names; interests, preferences, routine notes, and family activity ideas. No DOB, school, medical, location or identifying information by default. Individual profile detail and editing, no shared accounts.

## 3 Husband Hub
Relationship-focused dashboard with upcoming occasions, date-night ideas, shared goals and completed moments. Separate planning cards from journal-style notes. Private to owner.

## 4 Family Chores
Use the existing HouseholdChores component and moduleId `household`, status `open`/`done`, `dueDate` and `details`. Provide assignment as optional non-identifying label only if survey supports it. Never create separate `family-chores` records.

## 5 Allowance and Rewards
Reward goal cards, explicit earning conditions, progress, earned/redeemed states, and history. Do not process payments or bank data. If real money tracking is requested, obtain exact survey authorization and privacy review first.

## 6 Family Meetings
Agenda builder, date, discussion topics, decisions and follow-up tasks with completion. Distinguish draft agenda from archived meeting notes. Preserve follow-up provenance.

## 7 Family Traditions
Visual library grouped by season or holiday; repeat schedule, planning checklist, and past occurrences. Avoid invented religious observances.

## 8 Gift Planner
Occasion-based planning board: idea, recipient alias, optional budget estimate, status (idea/planned/purchased/wrapped/given), and private notes. No retailer checkout or payment data.

## 9 Family Activities
Upcoming agenda and saved idea library, with date, category, preparation notes, and completed history. Avoid precise location tracking.

## Acceptance gate for each page
- Confirm exact Want features from the survey ledger, exclude No/Maybe/unanswered.
- Unique layout and task-specific controls, no generic title/notes-only screen.
- Create/edit/delete/complete or appropriate status transitions, refresh persistence, validation, loading, error and empty states.
- No cross-user data access; privacy/security review.
- Keyboard, mobile/desktop, both lavender themes and readable text overflow.
- Automated tests plus authenticated manual acceptance.
- Production release remains separately gated.

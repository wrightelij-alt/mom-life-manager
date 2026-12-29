# Today section acceptance and release checklist

Scope from approved survey:
- Today Dashboard: date, weather, Mass readings, today's events, top priorities, dinner, task list, daily chores.
- Tomorrow Dashboard: tomorrow's schedule, weather, meal preparation, checklist.
- Daily Briefing: morning checklist, evening recap, preparation reminders.

## Implemented on this branch
- Section-based floating navigation and explicit Home vs DPC modes; DPC remains an unreleased administrative placeholder, not a functional workspace.
- Today Dashboard: existing owner-scoped bento summary with honest external-data unavailable state.
- Tomorrow Dashboard: owner-scoped next-day tasks, meals, chores, exercise, empty/loading/error/retry.
- Daily Briefing: owner-scoped morning/evening/preparation notes saved per local date, today's tasks and chores, empty/loading/error/retry.

## Blocking release gates
- [ ] CI build, unit, browser, survey and Firestore security tests on PR head.
- [ ] Authenticated manual save/reload/edit of daily briefing; tomorrow rollover and timezone checks.
- [ ] Verify mobile/desktop navigation and keyboard/touch/drag behavior.
- [ ] Real weather forecast source with user consent/location handling, availability, and error states.
- [ ] Real Daily Mass Readings source with appropriate rights and dates.
- [ ] Google Calendar OAuth integration inside dashboards (not a separate page), scopes/permissions and real event retrieval.
- [ ] Authenticated integration tests and accessibility review.
- [ ] Verify existing released-module restrictions and export/restore; explicit release approval.

**Do not call Today section production-complete until all blocking gates are satisfied.** Never invent external events, forecasts or readings. No paid services or production deployment.

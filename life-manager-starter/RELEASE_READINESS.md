# Mom Life Manager: release readiness and remaining work

This is a working checklist, not a claim that the 102-page blueprint is complete. The authoritative page inventory is `MOM_LIFE_MANAGER_NAVIGATION_BLUEPRINT.md`. Passing CI verifies build/unit/security/smoke contracts, not authenticated feature acceptance.

## Development order (owner decision)

1. Finish Settings & Automation and useful page-specific workflows.
2. Review every approved personal page for expected functions and practical value; remove unnecessary complexity.
3. Refine weak or repetitive layouts so each page has a distinctive, useful central interaction.
4. Connect related pages and ensure dashboard summaries navigate to their real destinations.
5. Replace Spanish Faith experience with appropriate English-language access and verify source/copyright constraints.
6. Complete acceptance, privacy, responsive and both-theme checks.
7. **Only then begin DPC & Professional (18 pages).** No merge or deployment without owner approval.

## Current implementation versus acceptance

| Area | Implemented development foundation | Still needs verification or deeper work |
|---|---|---|
| Today (3) | Focus, Tomorrow, Briefing and linked shortcuts | Real account scenarios; stale data and deep-link behavior; both themes |
| Planning (6) | Tasks, Calendar, Projects, Goals, Habits, Routines | Recurrence/real routines; date-specific workflow checks; cross-page edits |
| Family (9) | All nine record experiences, dashboard, search/progress | Real family meeting action items; chores and rewards domain behavior; page-specific UX |
| Faith (16) | Faith branch has specialized experiences; English-first external Liturgy of the Hours links | Verify all 16 against approved requirements; English in-app text not implemented; check source rights and language end to end |
| Kitchen (14) | Meal/recipe/grocery/inventory workflows and connected dashboard | Keep groceries simple; validate real meal flow and inventory semantics; page-by-page acceptance |
| Home (11) | Dashboard, recurring care, chore and repair flows | Cleaning recurrence scenarios, maintenance history, page-specific polish |
| Wellness (7) | Movement, hydration and reflection foundations | Useful logging/review by page; privacy and nonmedical boundaries; visual acceptance |
| Personal, Travel & Holidays (15) | All page foundations, dated plans and dashboard links | Packing list checklist, trip organization, deeper reading and holiday workflows; distinct layouts |
| Settings & Automation (3) | Rule drafts/simulator, themes, navigation ordering | Decide whether rules remain preview-only; navigation preferences are device-local and not account-scoped; theme/device acceptance |
| DPC & Professional (18) | Explicitly deferred | All implementation, integration and acceptance, after personal-first gate |

## Required seven-step page acceptance

For each approved page, record:
1. Central feature serves a real need and is not a cosmetic variant.
2. Page-specific requirements and connections are mapped.
3. Create/read/update/delete or other relevant workflow works with owner-scoped records.
4. Theoretical edge cases, privacy, accessibility and validation reviewed.
5. Authenticated end-to-end user journey tested on phone and desktop, in both lavender themes.
6. Defects fixed and relevant scenarios retested.
7. Owner acceptance of actual functionality and final visual polish.

**Not yet certified:** authenticated end-to-end acceptance for all pages, both-theme visual review, complete cross-page behavior, and the 18 DPC pages. Do not equate green GitHub checks with completion.

## Release gates

- Reconcile all 102 blueprint pages with actual routes and user-facing functionality.
- Confirm no broken dashboard links or cross-page stale-state failures.
- Verify account isolation in Firestore, sign-out/switch-account behavior, and local preference privacy.
- Confirm no unapproved retailer checkout, medical functionality, external automation execution, or invented religious content.
- Resolve the stacked pull-request dependencies and perform a merge readiness review.
- Obtain explicit approval before merging or deploying.

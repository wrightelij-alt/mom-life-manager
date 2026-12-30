# Home section: chore pathway

The currently implemented Home page is Household Chores. Its centerpiece is a soft, vertically structured care pathway with an honest completion meter and direct completion toggles. The supporting editor follows below rather than competing with the main interaction. Filtering between To do, Finished and Everything keeps a single focus. Existing owner-scoped Firestore create, edit, delete and status changes remain the source of truth. No recurring automation or family assignment is implied. Future links to Family Chores should be explicit and account-safe.

Acceptance: unit render for progress, filters and empty state; TypeScript/Vite build; browser smoke; authenticated create/edit/complete/reopen/delete/persistence/account-isolation test and visual review on phone in both themes before release. No merge or deployment approval.

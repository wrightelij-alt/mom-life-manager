# 32-page Kitchen, Home and Wellness development specification

This development-preview branch contains the authoritative 14 Kitchen, 11 Home and 7 Wellness page IDs in `LivingSectionCatalog.ts`. Each ID has a named focal interaction, purpose, page-specific field and stage vocabulary, and a visual treatment selected from 12 shapes. The page engine uses private owner-scoped Firestore records keyed by the page ID and personal workspace. It provides create, edit, delete, selected-record spotlight, stage updates, notes and optional dates. Existing dedicated Meal Planner, Grocery List, Recipe Book and Exercise Planner remain routed to their more developed implementations.

## Design decisions

- **Kitchen:** Meal Dashboard uses an orbit; Weekly Meal Planner a date table; Recipe Book an open cookbook; Recipe Ideas a rotation wheel; Food Preferences a garden; Grocery List a shopping aisle; Online Grocery Ordering a cart-prep basket with no checkout; Pantry a shelf; Fridge a stack; Freezer drawers a shelf; Meal Prep a timeline; Meal Rotation a wheel; Food Budget a ledger; Holiday Meals a celebration board.
- **Home:** Home Dashboard uses a compass; Cleaning Schedule a calendar; Room Cleaning a path; Laundry a cycle; Supplies a cabinet shelf; Maintenance a timeline; Repairs a triage board; Projects a milestone path; Garden a planting view; Seasonal Prep a calendar; Decluttering a clearing stack. The separate existing Household Chores page remains available.
- **Wellness:** Dashboard uses a balance compass; Exercise Planner the existing movement planner; Walking a trail; Hydration a non-prescriptive log; Nutrition a food reflection plate; Energy and Mood a private journal; Stress and Workload a balance ledger. No medical advice, targets, or diagnosis.

## Honest acceptance boundary

This is a substantial **functional framework**, not a claim that every specialized workflow is finished. Page-specific deep functionality, cross-page record transfer, visual acceptance, authenticated browser CRUD, account isolation and error recovery must be tested before release. The development navigation is not a release approval. No merges, purchases, or deployments are authorized.

# Meal planning milestone, 2026-12-24

- [x] Weekly seven-day meal display, breakfast/lunch/dinner slots, date navigation, Friday indicator.
- [x] Owner-scoped personal Firestore meal CRUD, edit/delete, validation, loading/error states.
- [x] Meal ingredients can be entered, saved and edited for grocery-list preparation.
- [x] Each meal offers a review step before ingredients are added to a chosen grocery list.
- [x] Seven unit tests written for dates, Friday, week rollover and validation.
- [x] Grocery generation trims and deduplicates ingredients and skips matching items already on the selected list.
- [ ] Execute authenticated browser, emulator rules and phone/desktop interaction tests.
- [ ] Implement approved repeat weeks, drag-and-drop and meal prep.
- [ ] Wire to navigation only after tests and release gate; no retailer ordering or paid integrations.

This is a hidden pre-release component, not a tested or released feature.

## 2026-12-25 — Meal ingredients to grocery lists
- [x] Added comma/newline-separated meal ingredients and an explicit destination-list review before creating grocery items.
- [x] Existing items are skipped case-insensitively within the selected list; generated items default to quantity 1 and category `other` for later editing.
- [x] Grocery helper tests cover splitting, trimming, duplicate input, existing-list matches and legacy list names.
- [x] Production build passed and the focused recurrence/task/grocery suite passed (33 tests across six files).
- [x] Integrated Firestore owner-only rules suite passed (6 tests), including personal meal and grocery module records.
- [ ] Authenticated meal/grocery browser flows and physical-device checks remain unverified; modules are still hidden and unreleased.

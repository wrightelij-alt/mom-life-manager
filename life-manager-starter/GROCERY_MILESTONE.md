# Grocery list milestone, 2026-12-24

- [x] Personal, owner-scoped multiple named lists; item, quantity, store category and checked state.
- [x] Create/list/edit/delete/check off through existing Firestore repository; loading/empty/error states.
- [x] Five grocery validation tests written.
- [x] Meal plans can add ingredients to a user-chosen list only after an explicit review.
- [x] Ingredient parsing trims and deduplicates entries and skips case-insensitive matches already on that list.
- [ ] Verify owner-only rules and mobile accessibility before enabling route.
- [ ] Do not claim retailer cart ordering or checkout; no paid API introduced.

Hidden pre-release component, not released.

## 2026-12-25 — Meal-planning connection
- [x] Grocery planning uses the existing owner-scoped records repository; generated items are unchecked, quantity 1 and category `other`.
- [x] Focused meal-grocery unit tests passed as part of the 33-test task/grocery suite; production build passed.
- [x] Integrated Firestore owner-only rules suite passed (6 tests), including personal grocery module records.
- [ ] Authenticated grocery browser flows and physical-device checks remain unverified. No route exposure, retailer integration or automatic checkout.

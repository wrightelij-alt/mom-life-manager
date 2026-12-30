# Kitchen experience redesign

Branch: `copilot/kitchen-groceries-recipes-2026-12-29`. No merge or deployment approval implied.

## Shared visual language

Soft lavender-tinted surfaces, rounded continuous sections, generous breathing room, one dominant interaction per page, and quiet supporting forms. The approved light and dark theme tokens remain authoritative. Each centerpiece uses real owner-scoped Firestore records; no fabricated inventory, recipe data, or shopping checkout.

## Weekly Meal Planner: seven-day table

**Central interaction:** choose a date in the seven-day path, switch breakfast/lunch/dinner, and see the chosen meal in a centered plate. Each meal offers edit, delete, and reviewed ingredient transfer. A contextual Plan button preselects the date and meal slot in the editor.

**Connections:** reviewed ingredients become Grocery List records; meal titles and ingredients are stored in the existing `meals` module. A future Recipe Book-to-meal shortcut would require explicit record selection and should not silently overwrite meal plans.

**Requirements:** maintain date/slot/title validation, ingredient notes, edit/delete, grocery-list deduplication, errors, and Friday information without enforcing a religious dietary choice. Empty days must remain inviting.

## Grocery Lists: shopping aisle

**Central interaction:** choose a named list, view categories as aisle groups, check off gathered items, and see a progress indicator based on that list alone. The edit form is secondary, and selecting Edit focuses the form.

**Connections:** ingredients reviewed from Meal Planner arrive as normal groceries; users may create and edit list names and categories. No retailer ordering or automated purchases.

**Requirements:** preserve checked status during edits, owner scoping, quantity/category validation, deletion confirmation, retry on load failure, and responsive category grouping.

## Recipe Book: open cookbook

**Central interaction:** searchable recipe bookmarks select a two-page reading view, with ingredients on the left and method on the right at wide widths, stacked on mobile. Edit/Delete operate on the selected record. The editor remains below the centerpiece.

**Connections:** recipes are private reference material; future integration may copy selected ingredients into the meal planner after review, but should not imply automatic scheduling or grocery purchases.

**Requirements:** preserve title/ingredients/instructions validation, multiline formatting, search, editing, deletion confirmation, and explicit loading/error states.

## Verification matrix

1. Unit: render each centerpiece with real-shaped stored records, check empty states and selected content.
2. Build: TypeScript/Vite and existing tests in GitHub CI.
3. Browser: desktop and narrow-phone smoke, keyboard selection and no horizontal overflow.
4. Authenticated acceptance still required: create/edit/delete/persist for each page, account isolation, reviewed meal-to-grocery transfer, and failure recovery. Do not mark complete until these pass.

# Settings & Automation seven-step acceptance register

Approved blueprint: three pages.

## Rule-Based Automations
- Centerpiece: Rule Workshop with trigger-to-suggestion preview.
- Owner-scoped Firestore rule draft create/edit/delete.
- All saved rules explicitly disabled; **no execution engine**, scheduled tasks, external calls, or automatic actions.
- Needs approved execution semantics, safeguards, integration tests and authenticated acceptance before any real automation.

## Settings
- Centerpiece: Theme Atelier, showing both approved lavender palettes.
- Changes the actual app theme using existing `applyTheme` persistence.
- Does not introduce unapproved themes, account changes or sensitive settings.

## Navigation Customization
- Centerpiece: Navigation Ribbon.
- Reorders the ten section shortcuts and toggles favorites, with keyboard-accessible buttons and reset.
- Browser-local preference storage with validation and immediate app navigation update; not cross-device sync.

## Seven steps
1. Unique central interactions: implemented for all three.
2. Layout and page connections: implemented at development level; exact survey detail review remains open.
3. Framework: implemented.
4. Core functionality: theme and local navigation functional; automation **draft-only** by design.
5. Build, unit, Firestore and smoke CI: require latest successful run.
6. Authenticated end-to-end across devices and both themes: not complete.
7. Defect fixes and rerun: pending authenticated acceptance.

No merge or deployment until release gates pass.

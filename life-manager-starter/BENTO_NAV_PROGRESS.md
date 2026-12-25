# Bento dashboard and floating navigation progress

## Requirements from user
- Desktop bento dashboard with a central page summarizing useful snippets from approved modules.
- Collapsed floating 56x56 circle, fixed, high z-index, initially top/left 24px.
- Pointer Events drag, viewport clamp, persistent dropped position, transitions disabled during dragging.
- Hover morph to top 0, left 0, width 100vw, height 64px, border-radius 0.
- 150ms leave delay before collapse to saved coordinates.
- Mobile/touch tap toggles navigation, and tabs must not trigger drag.
- Keep Mom's exact Lavender Mist and Obsidian Lavender palettes.

## Implementation checkpoints
- [x] Draggable floating navigation component, hover/tap behavior, pointer capture and saved position.
- [x] Full-width top-bar morph, 150ms leave timer and reduced-motion CSS.
- [x] Expanded handle can initiate drag; keyboard activation and close behavior handled.
- [x] Bento responsive grid, desktop large task card and compact mobile stacking.
- [x] Dashboard cards for tasks, high priorities, meals, chores, exercise and private prayer count.
- [x] No untested modules exposed in navigation; unavailable external feeds explicitly labeled.
- [x] Seven geometry unit tests written and manual interaction checklist added.

## Unverified release gates
- [x] Fresh local build, unit suite, Storybook build and responsive browser matrix passed on latest code.
- [x] Desktop hover/leave, click threshold, cancellation, keyboard navigation, drag persistence/reload/resize, reduced motion, themes and overflow checked in Playwright.
- [ ] Touch drag and physical-phone checks; tap and drag are only browser-emulated, and touch emulation used 390px.
- [ ] Keyboard focus, reduced motion, screen reader and contrast checks.
- [ ] Test authenticated navigation when released modules become available.
- [ ] Obtain Mom's acceptance of layout with non-sensitive dummy data.

No deployment or paid services. Automated checks pass; physical-device, screen-reader and owner-acceptance gates remain open.

## 2026-12-24 — Browser verification follow-up
- [x] Fixed focus visibility during navigation collapse and removed the visibility delay that could skip newly opened links during keyboard navigation.
- [x] Storybook browser suite passed: 40 tests, 2 intentionally skipped, across 320px–1920px and touch emulation.
- [x] Desktop hover, click threshold, pointer cancellation, drag persistence/clamping, reduced motion, theme colors and responsive overflow checks passed in browser automation.
- [ ] Physical phone/desktop acceptance, screen-reader/manual contrast checks and fresh CI remain unverified.

## 2026-12-25 — Final local browser verification
- [x] `npm run build`, `npm test` (63 tests), `npm run build-storybook`, and the 48-case design matrix completed; 46 passed and 2 touch-only exclusions were expected.
- [x] Matrix covered 320px, 390px, 768px, 1440px and 1920px, plus 390px touch emulation.
- [x] Axe passed in both approved themes. Keyboard Tab, Shift+Tab, Enter, Space and Escape paths passed, including focus retention on pointer leave and focus return after navigation.
- [ ] Touch drag on a physical device, manual accessibility/contrast review, fresh CI and Mom's acceptance remain unverified.

## 2026-12-25 — Bento hierarchy refinement
- [x] Dashboard card titles now use a consistent compact type size; the featured Today card keeps a larger title and metric.
- [x] Dashboard lists use separated rows with decorative accent markers; responsive grid spans and theme tokens were left unchanged.
- [x] `npm run build` passed; Vite emitted the existing large-chunk advisory.
- [x] `npx playwright test --config=playwright.design.config.ts --list` discovered all 54 responsive design cases, including the new hierarchy assertion.
- [ ] `npm run test:design` did not complete: an initial run timed out starting Storybook; after extending the server wait, the first Axe case failed at 320px and the run stopped making progress before a diagnostic summary. A focused retry also timed out starting Storybook.
- [ ] `npm test` ran 10 files / 58 tests successfully but the overall suite failed with an unhandled Storybook Chromium browser-session connection error.
- [ ] No current browser, phone, mouse, keyboard or accessibility pass is claimed for this refinement; investigate the shared runner/browser startup before acceptance.

## 2026-12-25 — Floating navigation refinement
- [x] Replaced text glyphs with crisp decorative inline SVG icons and connected the toggle to its controlled links using a unique ID.
- [x] Removed sticky touch-mode state; hover expansion now follows the current fine-pointer/hover capability, including on hybrid devices.
- [x] Added an actual CDP touch-drag browser case; Playwright discovery lists 60 design cases, including the new touch case.
- [x] `npm run build` passed with the existing large-chunk advisory.
- [ ] The focused touch-drag run could not start because port 6007 was reported occupied; the integrated browser page showed the Storybook preview's WebSocket disconnected. No current touch, mouse, keyboard or screen-reader pass is claimed for these navigation changes.

## 2026-12-25 — Expanded navigation QA cases (QA branch verification)
- [x] Added checks for the measured 150ms leave delay, expanded-nav viewport bounds, expansion toward the side with more free space, exact coordinate restoration after reload, touch tap-open/tap-close, touch-drag persistence, and axe scans with navigation open in both approved themes.
- [x] On the QA branch before integration, `playwright.cmd test --config=playwright.design.local.config.ts` reported 57 passed and 9 expected skips across 320px, 390px, 768px, 1440px, 1920px and 390px touch projects.
- [x] The QA branch's official startup-path smoke passed: `npm run test:design -- --grep 'showcase passes axe checks' --project=width-320` (1 test). Cold Storybook startup required a 600-second server timeout.
- [x] Corrected two test-harness issues found during QA: hover re-entry after dragging and a short-click assertion racing a transient iframe context reset.
- [ ] The QA branch's browser results predate integration and do not verify the combined branch. Physical-device touch drag, manual accessibility/contrast checks, fresh CI and Mom's acceptance remain unverified. See [NAV_TEST_PLAN.md](./NAV_TEST_PLAN.md) for the QA log.

## 2026-12-25 — Integrated browser verification
- [x] `npm run test:design -- --trace=off`: 64 passed, 14 expected skips across five desktop widths and 390px touch emulation.
- [x] Both approved themes passed Axe checks; responsive bounds, hierarchy, navigation hover delay, keyboard, drag persistence/clamping, touch tap/drag and reduced motion passed.
- [x] Corrected the pointer-leave timing assertion to start measuring before the browser pointer move and allowed a one-pixel tolerance for touch-coordinate geometry; focused and full reruns passed without disabling cases.
- [ ] Physical-phone, screen-reader/manual contrast checks and Mom's acceptance remain outstanding. No untested modules were exposed.

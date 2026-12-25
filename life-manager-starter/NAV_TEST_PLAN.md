# Floating navigation interaction acceptance

## Automated coverage

`tests/design/design-system.spec.ts` runs against the Storybook design showcase. `playwright.design.config.ts` defines desktop projects at 320px, 390px, 768px, 1440px and 1920px, plus a 390px touch project.

- Accessibility axe scans cover the expanded navigation in both approved themes.
- Desktop navigation checks cover hover, the 150ms leave delay, keyboard activation/focus, 6px click-versus-drag behavior, pointer cancellation, dropped-position restoration, resize clamping and expansion toward the side with more room.
- Responsive checks assert the bento layout and expanded navigation remain within viewport bounds.
- Touch checks cover tap-open, tap-close, link activation and a touch drag with persisted coordinates after reload.
- Reduced-motion behavior is checked against computed transition duration.
- Existing `navGeometry.test.ts` cases cover initial offset, negative/out-of-bounds clamping, narrow viewports, invalid inputs and drag threshold.

## Latest QA execution and defect log — 2026-12-25

- `playwright.cmd test --list --config=playwright.design.config.ts` discovered 66 cases across the six configured projects; this confirms discovery, not browser execution.
- Initial `npm run test:design` attempts timed out waiting for Storybook at 60 and 300 seconds. Starting Storybook directly eventually returned HTTP 200; its reported manager and preview startup times totaled over seven minutes on this machine. The test server timeout is now 600 seconds and invokes the repository-local Storybook binary. An official focused run then passed: `npm run test:design -- --grep 'showcase passes axe checks' --project=width-320` (1 passed).
- A diagnostic `npm run build-storybook` was stopped while Vite was rendering chunks; no build result is claimed. The running Storybook dev server subsequently served the showcase for browser testing.
- The Storybook iframe rendered the Today showcase in local Chromium with no browser-console or failed-request errors. `page.goto` waiting for the full `load` event nevertheless exceeded the 30-second test timeout during the first focused run. The fixture now waits for `domcontentloaded` and then asserts the rendered Today heading.
- Focused verification after that change: the 320px axe case passed in both themes (1 test, 12.2s); the 320px drag-persistence/clamping case passed (1 test, 42.3s); the touch keyboard case passed (1 test, 16.5s); and pointer threshold plus side-expansion cases passed across five desktop widths (10 passed, 2 expected skips).
- Full matrix passed using the local Storybook server: 57 passed, 9 expected skips across 320px, 390px, 768px, 1440px, 1920px and 390px touch emulation. The run includes axe checks in both themes, navigation interactions, persistence/clamping, responsive bounds, and reduced motion.
- **QA-01 — Cold Storybook readiness:** Initial server startup exceeded 300 seconds on this machine. The startup timeout is now 600 seconds; the official configured path has been verified by the focused `npm run test:design` run.
- **QA-02 — Slow Storybook navigation:** The default `load` wait timed out in `beforeEach`; changed the fixture to `domcontentloaded` while retaining a heading visibility assertion. The full matrix passed with this change.
- Two test-only issues from the first full attempt were corrected: pointer hover is explicitly re-entered after drag, and the short-click case now checks position stability rather than reading local storage during a transient iframe context reset. The final matrix is green; no app behavior defect was confirmed.
- No application behavior defect has been confirmed. Manual device, screen reader, contrast and zoom checks remain open.

## Still requires physical/manual verification

- Physical phone touch dragging and real device viewport/orientation behavior.
- Manual screen reader, contrast and zoom review.
- User acceptance with non-sensitive dummy data.
- No deployment or module exposure is authorized by these tests.

## Integrated branch verification — 2026-12-25

- `npm run test:design -- --trace=off`: 64 passed, 14 expected skips across 320px, 390px, 768px, 1440px, 1920px and 390px touch emulation.
- The first combined run found timing-measurement races in the leave-delay assertion and a one-pixel touch-position rounding difference. Assertions were corrected to measure from before the pointer move and tolerate only a one-pixel coordinate difference; the focused rerun and full matrix passed.
- This automated browser suite is not physical-device, screen-reader, contrast, zoom or owner-acceptance verification.

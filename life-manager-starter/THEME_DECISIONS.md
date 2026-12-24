# Mom-approved visual themes

Confirmed by developer from Mom's preference: **Lavender Mist** (light mode) and **Obsidian Lavender** (dark mode). Exact 11 color values for each theme are recorded in `src/theme.ts`; do not alter them without approval.

Implementation: CSS tokens in `src/themes.css`, toggle in `src/main.tsx`, browser-local preference only (no sensitive data), default Lavender Mist. Theme preference is not synced across devices. The toggle is available to the authenticated user. Both modes require manual phone/desktop contrast and accessibility verification before release.

No feature modules were enabled, no paid service added, and no deployment performed. Build/tests not yet independently verified for this commit.

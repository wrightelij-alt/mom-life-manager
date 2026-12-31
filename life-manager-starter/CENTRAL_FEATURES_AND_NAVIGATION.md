# Central features and navigation principles

## Non-negotiable visual direction

Every approved page retains its own distinctive central interaction and visual identity. Do not flatten circular dashboards, bookshelves, gardens, pathways, journals, suitcases, calendars, tables, or prayer companions into one generic card/grid design. Shared accessibility and typography improvements may support each design, but must not replace its shape, metaphor, content or behavior. Preserve saved data, task bridges, account-scoped storage, notes, progress, and existing links. Do not introduce Liquid Glass without explicit approval.

The reference for pre-screenshot distinctive designs is commit `4e616644cd0104f4a4821f49c6a03c63c2010c9c`. The branch `backup/pre-central-feature-restoration-2026-12-31` preserves the state before this restoration. Newer commits are not to be reset wholesale because they contain valuable work.

## Navigation direction (proposal, not a new requirement)

The app has many approved pages. Make the *wayfinding* consistent, not the pages themselves:

1. **Today as a launchpad:** show only a few genuinely relevant items and shortcuts, not the entire directory.
2. **Section directories as maps:** preserve all approved pages, with search and availability states; organize within the existing section structure.
3. **Persistent page context:** while a page is open, keep Today, Back to section, and Browse sections available without requiring the floating orb.
4. **Favorites and recents:** optional small personalized list of frequently used pages, with account-scoped preferences; do not bury other pages or introduce complex settings.
5. **Task-based entry points:** 'Plan a trip', 'Prepare a family meeting', 'Start prayer', 'Care for home' can link to existing workflows, without duplicating records.
6. **Cross-page breadcrumbs:** return to the originating task or calendar item when practical; avoid dead ends.
7. **Progressive disclosure:** show the page's central interaction first, keep secondary details reachable; never delete content merely because it is secondary.
8. **Search later:** a unified page finder should search page names and descriptions; searching private record contents requires separate privacy and performance review.

## Acceptance before release

Compare every page with the owner's saved screenshots; test central feature identity, functionality, mobile and desktop, both lavender themes, data persistence, navigation and keyboard access. Passing CI is not a substitute for this review. No merge or deployment without approval. DPC remains deferred.

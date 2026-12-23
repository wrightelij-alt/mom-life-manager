# Travel reliability manual test script (dummy data only)

Run against a local or staging environment with temporary accounts. Do not use real personal records.

1. **Connected baseline:** sign in, create a dummy record if a test-only module is available, reload, verify the record persists, then delete it.
2. **Offline before submit:** open DevTools Network > Offline, attempt a test save, and verify the app does not claim the record was saved. Restore connectivity and check the server before retrying to avoid duplicates.
3. **Connection drops during submit:** throttle or interrupt networking, then verify the form is retained on a reported error. Confirm whether the server committed the request before retrying.
4. **Read failure:** disconnect before loading records; verify an understandable error rather than an empty state presented as authoritative.
5. **Delete failure:** interrupt a dummy delete and verify the UI does not claim deletion without confirmation; reload after reconnection.
6. **Refresh and sign-out:** verify no unsaved edits are silently represented as saved. Check that another signed-in user cannot see prior account data.
7. **Mobile:** repeat with narrow viewport, portrait/landscape, and touch input; inspect focus, clipping, and message readability.
8. **Time zone:** change device time zone and verify timestamps, if any are added later, remain unambiguous.

Pass criteria: no false saved/synced claims, no cross-account data exposure, no silent loss of a submitted draft after a reported failure, and clear recovery instructions. Existing modules are intentionally hidden pending Mom's survey; do not enable one merely to run these checks.

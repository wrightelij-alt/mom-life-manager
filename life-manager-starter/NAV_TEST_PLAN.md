# Floating navigation interaction acceptance

Automated geometry tests written: initial offset, negative/out-of-bounds clamping, narrow viewport, invalid inputs, drag threshold.

Manual/browser tests still required:
1. Desktop pointer: hover collapsed circle, full-width top bar morphs to 64px; leave and verify 150ms delayed collapse to saved location.
2. Drag circle to each viewport corner, verify it remains visible and transition is disabled during drag.
3. Reload and verify last dropped coordinates persist; resize and verify clamping.
4. Click every released navigation link, confirm no accidental dragging or navigation to unreleased modules.
5. Touch: tap opens, second tap closes, dragging moves without opening.
6. Keyboard: Tab to orb, Enter/Space toggles; links keyboard-accessible; focus visible.
7. Reduced motion, zoom, 320px viewport, portrait/landscape and screen reader labels.

Tests have not yet been executed on current commit. No deployment.

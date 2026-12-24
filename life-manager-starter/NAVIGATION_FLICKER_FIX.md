# Navigation hover flicker fix, 2026-12-24

User reported that moving the circle away from top-left caused rapid hover expansion/collapse because the expanded bar jumped to the top and no longer contained the pointer.

## Change
- [x] Removed full-screen top-bar relocation.
- [x] Expanded navigation remains at the orb's saved vertical position.
- [x] It grows toward whichever horizontal side has more free space, up to 520 additional pixels.
- [x] Circle remains at the anchored end of the expanded bar; mouse stays over the interactive region.
- [x] Preserved drag, saved coordinates, 150ms leave delay, touch toggle and keyboard access.
- [x] CSS no longer overrides inline position with `top:0!important` or `left:0!important`.

## Acceptance checks pending
- [ ] Pull latest main, run Vite and verify hover expansion without flicker at all four corners.
- [ ] Verify direction switches as circle crosses viewport midpoint.
- [ ] Drag, reload, resize, touch tap and keyboard navigation.
- [ ] Confirm no clipping at 320px and no hidden links can receive focus when collapsed.

No deployment. Fix is committed but not yet browser-tested.

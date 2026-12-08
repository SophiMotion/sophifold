# Shell Designer implementation plan

**Goal:** Add a browser-based parametric shell workbench to the existing Sophifold website.
**Approach:** A separate Three.js design mode preserves the imported STEP assembly and its animation. Parameters generate new CAD-inspired concept geometry; they do not resize the imported model or certify fit. Existing brand, themes and bilingual labels remain.
**Defaults:** Measured shell envelope approximately 320 × 210 mm; lower height 54.5 mm; upper height 54.5 mm after undoing the source tilt. Wall 3 mm is a design default. User correction: remove hinge-bore controls and openings. Use original CAD lids (parts 76/98), with their four countersunk mounting holes, clipped corners, edge notches and ±25 mm longitudinal offsets. Hinge spacing starts at 265 mm.
**Alternative considered:** Scaling imported meshes would distort holes and walls and break calibrated joints. A separate procedural shell is the suitable implementation for genuine dimensional changes.

- [x] Add tested normalized parameters and hollow shell geometry with solid sides, floor, curved ends and original CAD lid.
- [x] Add responsive designer UI, live numeric/range controls, lower/upper presets, lid view, reset, camera fit and JSON parameter export.
- [x] Integrate Assembly/Shell Designer mode switch, lazy rendering, themes and English/Chinese.
- [x] Verify invalid/coupled parameter constraints, bounding dimensions, open cavity, removal of hinge bores and exact default CAD lid geometry; run existing motion regression suite and production build.
- [x] Browser-check live changes, controls, mode return, narrow layout and downloads; review and publish if authenticated GitHub access is available.

Verification: 390-pixel mobile layout, English/Chinese labels, live dimensions, original CAD lid, solid sides, mode return and parameter download checked. Code review completed; minimum joint spacing is 130 mm to keep countersinks separate.

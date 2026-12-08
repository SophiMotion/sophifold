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


## Follow-up: original CAD bodies

Replace the procedural tray with the actual lower/upper source meshes (parts 75/77), retaining all CAD vertices, ribs, bosses, lid seats and cut-outs at default settings. Keep the intentional hinge-bore closure by replacing only cylinder wall triangles with caps on their original rims. Bodies and lids use shared CAD-relative transforms. Wall allowance starts at zero above the varied source wall profile; lid length and extra edge clearance replace the old uniform-wall/hinge-spacing assumptions. Existing saved designs migrate to version 3.

Resize triangles are split at transform boundaries before deformation, preserving surface orientation. Default geometry keeps original triangulation outside the deliberate bore edit. Checks cover exact source vertices and triangles, bore closure, dimensions, body/lid seat alignment, thin-face orientation, saved-design migration, and a rendered camera with finite bounds.


## Correction: complete hinge interfaces

User clarified that both shells must show the circular opening and six small holes at all four interface faces. Remove the prior bore-filling edit entirely: every default CAD vertex and triangle is retained. Regeneration now includes four hinge-face descriptors per profile; regression rays verify both open counterbores and all 24 small-hole passages per shell. Export edits is empty and the site copy describes the complete original CAD.

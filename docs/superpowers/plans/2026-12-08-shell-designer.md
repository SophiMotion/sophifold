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


## Correction: shape-preserving length

Length must extend/shorten only feature-free straight spans. Derive spans from the source CAD, protecting surfaces with a longitudinal normal component and a 0.5 mm margin. Distribute length changes through those spans while translating end geometry, rounded profiles, holes and mounting details intact. Leave at least 2 mm of every straight span when shortening; limits are profile-specific. Link lid length to body length (original 100 mm difference), retain original lid offset, and remove the independent lid-length slider. Shared mapping keeps the body and lid seated. Saved parameters migrate to version 4; exports record straight-sections-only mode. Tests assert rigid translation of feature triangles and exact body/lid envelope changes.


## Width, height and camera correction
- Width uses extracted constant-section bands, preserving CAD curves, chamfers and circular interfaces. Clamp minimum width before protected features overlap.
- User selected fixed-radius ends with a straight section between upper and lower curves for taller shells. Preserve curved hole surfaces rigidly and re-triangulate connecting CAD planes; keep defaults exact. Height minimum is the original 54.5 mm diameter.
- Keep camera orientation, target and zoom when editing dimensions. Explicit Fit view remains available.
- Verify round radii, all 24 interface holes, seating alignment, default mesh equality and combined dimension edits.


## Connected feature height correction
The previous vertex-level height weights bent originally horizontal slot floors/ceilings: lower CAD faces at Z12 and Z20 and upper faces at Z53 acquired mixed translations. Closed-edge validation did not detect this distortion. Group connected rigid CAD faces through shared geometric seam vertices, anchor each group to its contacting rounded half, and translate every face in the feature together. Vertical connecting surfaces may extend; default CAD geometry stays exact. Regress flat-face planarity in addition to radius, open-hole and manifold checks; revalidate STEP export against the corrected preview.


## Height shading seam correction
A global vertex lookup in height reconstruction merged coincident vertices from different CAD faces. Recomputing normals then averaged planar caps and curved mantles across sharp CAD seams, creating rippled/dented lighting despite identical surface coordinates. Keep the reconstruction cache local to each original CAD face, while retaining geometric seam coordinates for solid/STEP validation. Regress planar hinge-face normals at 54.5, 59.5 and 100 mm; visually inspect angled views at the edited heights.


## Fixed mounting recess
User selected keeping all original recess dimensions fixed: width48.2, length30, depth25 from seat49.5 to floor24.5. Anchor connected recess features and holes to the top rather than half-height; exempt this interface from wall allowance. Move width stretch bands outside protected Y±34.6 and distribute width evenly on both sides so the recess stays centered. Exclude CAD mantle numerical-normal noise (up to.011) when identifying straight Y spans, retaining real feature surfaces above.02. Stop before preserved bands overlap. Verify all source interface vertices retain a single rigid translation, CAD defaults/normals, lid seats and STEP roundtrip.


## Six-hole mounting depth
User requests six-hole bore depth remain unchanged when overall shell width changes. Preserve rigid axial translation of the complete hinge assembly (six-hole faces at|Y|44.25 and80; original depth35.75, with outer counterbore depth25). Blend to existing width map through the feature-free X transition and Y34.6..39.25 connecting web, apply matching mapping to lid, and split CAD triangles at boundaries. Clamp minimum upper width205mm to retain connecting material. Smooth the existing wall-allowance exemption around the fixed recess so newly inserted vertices cannot fold its boundary. Verify referenced and generated hinge vertices, fixedrecess, lidseat, shapes/normals, no inverted faces and STEP re-import.

STEP readback also exposed empty tessellation from tiny split faces. Join adjacent coplanar triangles into planar CAD faces while retaining hole loops, validate all source vertices for coplanarity, and serialize coordinates and normal directions with twelve fixed decimal places and explicit plane axes. Require nonempty, finite re-imported meshes, correct dimensions and all six-hole openings.

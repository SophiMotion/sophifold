# Sophifold · SophiMotion

Interactive Three.js showcase using the real Sophifold CAD assembly and SophiMotion branding.

**Website:** https://sophimotion.github.io/sophifold/

## Demo

Sophifold drives toward the cube, unfolds both shells, picks up the cube on its right, transfers it sideways to the left, places it, folds, and drives back. Later cycles reverse direction without teleporting the cube.

- Play/Pause/Resume and Restart, with 1×, 1.5× and 2× playback.
- Manual folding limits: base 0–90°, upper 0–180°. Fully folded is 0% and 0° on both joints.
- Original Fusion mounting alignment follows the upper folding shell; the arm uses base yaw and pitch joints for lateral transfer.
- A compact playback bar, fullscreen mode and an on-demand Explore parts inspector.
- Five component groups: Chassis & drive, Folding mechanism, Robotic arm, Electronics and Fasteners. Each supports group visibility, readable labels and original CAD-name search.
- Component inspection, isolation, camera presets, edges, grid, PNG capture, English, Chinese, Japanese and Korean language choices, and themes. The header language selector remembers your choice in this browser.
- Product explanation, supplied physical prototype folding video, and approximate CAD pose dimensions (668 × 421 × 537 mm folded; 1,229 mm upright height with the arm at rest).

This is a visual mechanism preview. Physical motor travel, timing, contact forces and mechanical clearances are not certified.

## Shell Designer

Use the Assembly / Shell Designer tabs to switch to the browser workbench. Six controls change length, width, height, allowance over the original CAD walls, lid mounting-hole diameter and extra edge clearance. Length extends or shortens only constant-section CAD spans; rounded ends and hole groups translate rigidly. Lid length follows the shell automatically. Width also adjusts only feature-free straight spans, with a profile-specific minimum to protect the existing features. Height keeps the 27.25 mm end radius and circular interfaces, adding straight strips between the curved halves; minimum height is 54.5 mm. Dimension changes preserve the current camera; use Fit view to reframe. Shortening stops before fixed features collide. Each profile saves locally; Save parameters downloads a JSON design. Lid separation is a view control.

The lower and upper bodies and lids use the original mesh geometry from source parts 75/76 and 77/98. Defaults retain every original CAD vertex and triangle, ribs, mounting bosses, stepped lid seats, cut-outs, corner chamfers and countersinks. The full circular hinge openings and all four six-hole interface faces per shell are retained without filler caps. The body is no longer a procedural tray.

Dimensional changes are CAD-derived mesh size studies, not rebuilt B-rep features. The wall allowance starts at 0 mm over the varied CAD wall geometry; it does not imply a uniform source thickness. Shared body/lid interfaces follow the same mapping. Triangles are split at stretch-region boundaries before deformation to avoid folded surfaces. Existing saved designs migrate automatically to the CAD-relative controls. Confirm interfaces and manufacturing suitability in CAD before fabrication.

Regenerate the body reference with `node scripts/extract-shell-bodies.mjs` from the committed source mesh and metadata.

## Local development

Requires Node.js 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
pnpm preview
```

For a GitHub Pages build, set `BASE_PATH=/sophifold/` when running `pnpm build`. Ordinary local builds default to `/`.

## Publishing

The GitHub Actions workflow tests, builds and deploys `dist` after pushes to `main`. GitHub Pages must use **GitHub Actions** as its source in repository Settings → Pages.

## CAD assets

The supplied STEP was tessellated locally with Native OpenCascade 8.0.1. The published model contains 99 selectable groups and 1,049,847 triangles. Dimensions use millimeters. Source coordinates map `(x,y,z)` to display `(z,x,y)`, with display Z up.

The original STEP and local conversion environments are not included. The browser-ready mesh, compressed alternative, component metadata, motor segmentation, supplied reference video and brand assets are in `public/assets`. Metadata records source SHA-256 `35cedb91e7ff22e99381a46e2c737b588098e51cb2d13bacc65fca7bdb9417d1`.

Conversion helpers in `scripts` preserve geometry. New assembly revisions also need stable component mapping and hinge/arm calibration before replacing the assets. Folding and the arm mount share the same rigid transform to preserve the Fusion mating relationship.

### Download adjusted CAD

Shell Designer → **Download STEP** exports the selected shell profile and its matching lid as separate faceted B-rep solids in millimeters. It snapshots the current parameters, runs in a worker, validates closed manifold geometry, and excludes camera settings and lid separation/visibility. Curved surfaces retain the CAD preview tessellation, not analytic cylinders or the original Fusion feature timeline. Open the downloaded `.step` file in Fusion. **Save parameters** remains the JSON design download.

STEP tests independently import default and resized exports with OpenCascade (`occt-import-js`) and verify body count, dimensions, and units; geometry preparation tests cover T-junctions, open-surface rejection and all exposed dimensional controls. STEP import in Fusion itself has not been exercised in automated tests.

The top mounting recess retains its original CAD width (48.2 mm), length (30 mm) and depth from the lid seat (25 mm), including its mounting-hole arrangement. It follows the top of the shell and stays centered across width. Width changes occur outside the recess, and conservative profile-specific minimum widths prevent protected features colliding. Wall allowance does not intrude into this fixed interface.

Width adjustments move the complete six-hole mounting sections outward without changing their axial dimensions: original six-hole bore length35.75mm and counterbore depth25mm remain unchanged by width edits. The extra width enters the connecting web between the fixed mounting sections and central interface; shortened widths are clamped before overlap.

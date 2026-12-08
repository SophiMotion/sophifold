# Adjusted shell STEP export

The requested download exports the current selected shell profile and its matching lid as separate faceted B-rep bodies, in millimeters and assembled coordinates. Preview lid separation/visibility and camera state do not affect export. This represents the edited CAD-derived mesh, without claiming analytic reconstruction or Fusion history.

1. Add `src/shell-step.js`: weld mesh vertices within a small declared tolerance, resolve T-junctions, verify closed manifold topology and orientation, and write AP214 faceted B-rep entities. Reject open/nonmanifold geometry instead of claiming a valid solid. Split disconnected closed shells into individual solids.
2. Add meaningful tests in `tests/shell-step.test.mjs`: OpenCascade re-import, two bodies and expected dimensions, adjusted profiles, manifold topology, no exploded lid offset, and invalid geometry rejection.
3. Add a lazily loaded Download STEP button in `src/shell-designer.js`, EN/ZH status and faceted-CAD disclosure. Keep Save parameters, current view and parameters unchanged; show progress/error and permit retry.
4. Run relevant tests/build and browser download check. Review, publish to existing GitHub Pages and verify deployment.

# Atlas technical review — 2026-11-30

Fully inspected atlas-viewer.tsx, atlas-loader.tsx, atlas-model.ts, atlas-exploration.ts and atlas.css. Existing manifest/licensed subset and screenshot attribution preserved. Live and local rendering succeeded in IAB. This resolves the evidentiary uncertainty for this browser only, not every GPU/browser.

Geometry: existing 74 structures from an adult male thoracic subset. No lung-surface, pleural, microscopic alveolar or female mesh added. Text records remain explicit alternatives. License provenance remains public/anatomy/ATTRIBUTION.txt; no missing anatomy fabricated.

Implemented:
- Extracted bounded/abortable binary loading into atlas-loading.ts, then GLTF parse under scene ownership. Late parsed scene disposed if unmounted. 45-second timeout applies to network acquisition, not CPU parsing.
- Initial visibility/render precedes ready message. Context-loss cancels animation and network work; retry remounts the viewer. Existing renderer/geometry/material/control/observer cleanup preserved.
- Model-stage loading/failure UI; text-record link; error-boundary retry.
- Extracted AtlasTour using existing validated mesh IDs and authored record details. Next/previous landmarks select and focus the named structure. Explicitly a landmark sequence, not a continuous airway path.
- Homepage uses the existing static PNG only. No automatic GLB download on home.

Tests: HTTP failure/cancellation/timeout unit tests; successful local render, next landmark and camera orientation; isolated first-GLB-503 failure/retry. True GPU context loss, parse corruption, memory profiles and p95 frame times remain unverified. Large scene renderer still merits incremental decomposition; a wholesale rewrite is not justified by the evidence from this pass.

Next: device/browser matrix, context-loss restore tests, perf instrumentation, source-reviewed guided explanations, verified licensing/identity of genuinely additional datasets.

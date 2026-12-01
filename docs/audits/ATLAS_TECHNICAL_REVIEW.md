# Cardiopulmonary atlas teaching and review packet, 2026-11-30 Eastern

Source candidate `9cba3a1ce8c6c4193657cc390cb248277e763675`, based on published main `c2380e9938014d43307781d875ad1a3e2b6603d1`. Branch `feature/cardiopulmonary-circulation-atlas`. No asset, dependency, schema or account configuration changes.

## Implemented scope

The unchanged BodyParts3D subset has74 meshes, including14 cardiovascular structures:4 chamber cavities, pulmonary trunk,2 pulmonary arteries,4 pulmonary veins and3 coronary segments. All 14 records now have version2 source-linked location/function/relationships and respiratory-care teaching. Cavities are not walls or valves; the coronary subset contains2 main trunks and an anterior interventricular segment, not a complete coronary tree.

New pulmonary-circulation and heart-chamber tours validate every target against the shipped manifest. Left/right arteries and4veins are parallel alternatives within study steps, not a serial path. Gaps identify missing valves/capillaries. New heart/coronary presets and directory group expose the existing geometry. Illustrative adult blood-pathway colors distinguish relative oxygenation, explicitly not measured saturation. Selection preserves an already-visible coronary layer. Explicit flow/tour focus resets clipping/depth/opacity/explode, including same-target reselection, without remounting the renderer.

An8-stage original circuit schematic explains RV→pulmonary arteries→lung capillaries→pulmonary veins→LA→LV→systemic circuit→RA, naming all4 valve transitions. Only11 actual chamber/pulmonary meshes offer selection; schematic-only stages offer none. It works without3D. The drawing is a flow diagram, not anatomical position or scale.

## Qualified-review checklist and evidence

All expanded teaching remains clinical_review_required. Four new teaching units are registered in publicationRecords; /atlas remains noindex. No named reviewer, approval or clinical effectiveness claim exists.

| Claims to review | Evidence used | Verification required from reviewer |
|---|---|---|
| Chamber/valve sequence; arteries/veins named by direction; coronary roles | NHLBI heart/blood-flow, updated2025-06-25; OpenStax 19.1/20.5 | Confirm flow, valve transitions and original explanations |
| Relative oxygenation; alveolar-capillary gas exchange | NHLBI lungs/respiratory-system; OpenStax 20.1/22.2 | Confirm typical adult scope, no implication oxygen-poor means zero oxygen |
| Regional anatomy and relationships in14 records | Source-specific references in anatomy.ts; unchanged mesh identity manifest | Check each record and mesh orientation; confirm unmodeled structures remain identified |
| CO=HR×SV/1000 in L/min | OpenStax 19.4 | Check per-ventricle units and no summed outputs |
| PVR=(mPAP−PAWP)/CO; SVR=(MAP−RAP)/CO | ESC/ERS 2022 Table 11 footnote b and section 5.1.12.1; ACC/AHA 2021 data standards appendix 6 | Confirm mean pressures, PAWP surrogate caveats, no diagnostic thresholds |
| WU×80 conversion | ERS 2015 RHC best-practice Table1; dimensional conversion | Unit use only; no obsolete diagnostic thresholds reused |
| Preload/afterload and measurement limitations | OpenStax 19.4; ESC/ERS 2022 section 5.1.12.1 | Confirm resistance/pressure not presented as complete preload/afterload measures |

Hemodynamics uses fictional independent mean values, no treatment recommendations or biological response simulation. Bounds are software exercise limits, not reference intervals. Inputs are not persisted or sent to third parties. Existing calculator validation is reused; arithmetic retains unrounded precision before display. Invalid inputs hide results; very small positive outputs use <0.01 rather than zero.

Independent hand calculations:80 beats/min×62.5 mL/beat=5 L/min; (20−10)/5=2 WU=160 dyn·s·cm⁻⁵; (90−5)/5=17 WU=1360 dyn·s·cm⁻⁵. Changing mPAP to30 alone gives4WU; changing mPAP/PAWP to30/20 gives2 WU. At75×60, CO=4.5 L/min and PVR=10/4.5WU. These are arithmetic examples, not patient classification.

Sources are linked in the authored data. No external illustration, animation, table or protected examination item reproduced; original schematic and paraphrases only. BodyParts3D attribution unchanged. Qualified review must record credentials, version-specific decision/corrections and reassessment date through the existing workflow.

Missing geometry remains a real limitation: lung surfaces/lobes, pleura, capillaries/alveoli, aorta, venae cavae, valves, myocardium and female anatomy are not added. No blood-flow animation or hemodynamic overlay on geometry is claimed. Actual cold/warm transfer timing, GPU/memory profiling and physical-device/cross-browser validation remain unmeasured this pass.

## Historical workspace report

# Atlas workspace and practice candidate — 2026-11-30

Working branch: `release/atlas-learning-experience`, based on integrated head
`c94c41a`. Preserve the earlier loader/retry/cleanup implementation described below.
This is an incremental review and implementation, not a fresh claim that every
line of the approximately 1,200-line renderer has been independently certified.

## Entry and scene integration

- `/atlas` is the primary workspace. `atlas-location.ts` validates mode, guided
  module and stable record IDs against the shipped manifest; malformed or unknown
  input cannot select arbitrary objects. Canonical anatomy records remain available.
- The loader begins 3D initialization after deliberate atlas navigation, except for
  explicit or saved lightweight preference, browser Save-Data or reduced-data
  preference. It does not preload the binary model from unrelated pages. Lightweight
  mode can explicitly load 3D and reports preference-storage failure without blocking use.
- Explore, Guided study and Practice have separate controls. Guided modules reuse
  the available trachea/main bronchi, diaphragm and upper-airway landmarks. They
  do not claim a complete continuous airway or missing lung geometry.
- Practice scoring lives in `anatomy-practice.ts`, outside rendering. Its scene
  contract separates target visibility from highlighting. Locate questions require
  a new explicit learner pick; camera focus/default selection cannot submit an answer.
  Visual questions conceal labels/inspectors before submission. The correct target
  can be revealed during feedback. Required layers and visibility are restored.
- Practice session state is held above renderer instances, preserving the page-local
  attempt across retry/lightweight changes. Text alternatives assess anatomy concepts
  without pretending to be nonvisual mesh-identification tests.
- Saved records retain the existing browser format, now with bounded/validated names,
  mesh IDs and layers. The UI says “selection and layers”, not a complete saved camera
  view. No account sync or screenshot retention is implied.

## Actual coverage and review

The unchanged licensed asset contains 74 named structures from a partial adult male
thoracic subset. New practice uses seven verified targets and 15 original questions.
No lung-surface, pleural, alveolar-scale or female mesh has been added. Existing text
records remain the appropriate alternative. Clinical questions remain unapproved;
see [ANATOMY_PRACTICE_REVIEW_PACKET.md](ANATOMY_PRACTICE_REVIEW_PACKET.md).

Automated tests cover validated direct URLs/preferences, saved-record parsing, finite
deterministic sessions, genuine geometry IDs, required-layer reveal, fresh-pick guards,
explicit scoring, selected explanations, retry/restart, missed review and text access.
Release checkpoint: 322 tests / 28 files. Browser evidence is recorded separately in
LIVE_SITE_CRASH_TEST.md. Test scope is IAB only; no physical-device, Safari/Firefox,
Android, GPU-memory, p95 frame-time, warm/cold network benchmark or full WCAG claim.
Current local IAB retest: first-GLB 503 and actual WEBGL_lose_context both recover
through Retry to 74 ready. Missing WebGL retains conceptual text practice; storage
failure is disclosed without blocking learning. Five-question/missed-review flow and
phone controls passed. Other devices, interrupted downloads and corrupt parse fixtures
were not exercised in-browser; abort/timeout behavior has unit coverage.

No optimized/replacement asset was introduced. The existing model remains approximately
8 MB (8,041,132 bytes in the previous verified public transfer). Final loopback GET returned HTTP 200 and 8,041,132 bytes in 0.013s. This measures local
transfer only, not mobile bandwidth, parse, rendering or CWV. Request/download/parse/
first-frame performance marks are present, but the test browser's read-only scope
cannot read them. Hosted cold/warm cache, parse cost, frame timing and lower-powered
performance remain measurements to collect.

---

# Historical atlas technical review — earlier November 30 milestone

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

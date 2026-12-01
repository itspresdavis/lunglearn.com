# Anatomy practice review packet

Status: source-verified draft, qualified clinical review pending. Version 1, 2026-11-30.

## Scope and sources

The 15 original questions in `src/content/anatomy-practice.ts` use seven structures present in the existing BodyParts3D adult male thoracic model: trachea (FMA7394), right main bronchus (FMA68418), left main bronchus (FMA7396), diaphragm (FMA13295), cricoid cartilage (FMA9615), epiglottis (FMA55130), and thyroid cartilage (FMA55099). No geometry was added or modified. Text-only alternatives do not claim to assess visual identification.

Primary educational sources opened and checked on 2026-11-30:

- [OpenStax, Anatomy and Physiology 2e §22.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system): laryngeal cartilages, tracheal support, branching main bronchi, conducting versus respiratory zones, mucociliary transport.
- [OpenStax, Anatomy and Physiology 2e §22.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing): diaphragm contraction, thoracic expansion, pressure changes and airflow.

Question wording and distractor explanations are original paraphrases, not copied examination items. Existing asset licensing and attribution remain in the atlas. Source verification and automated tests do not establish clinical approval.

## Reviewer checklist

Inspect each stem, correct option, all distractor rationales, hint, text alternative and feedback explanation in the content file. The following table groups the claims requiring review; question IDs are stable and each question has version 1.

| Question IDs                                                                                   | Claims and assumptions to verify                                                                                                                                                                    |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anatomy-visual-trachea`, `anatomy-function-trachea`, `anatomy-relationship-airway-order`      | Trachea joins larynx and main bronchi, conducts air, and is not the principal gas-exchange site.                                                                                                    |
| `anatomy-visual-right-main`, `anatomy-locate-left-main`, `anatomy-relationship-main-branches`  | Anatomical laterality belongs to the modeled person; main bronchi branch toward their corresponding lungs. Inspect orientation markers and selection in the actual model.                           |
| `anatomy-visual-diaphragm`, `anatomy-function-diaphragm`, `anatomy-care-ventilation-diffusion` | Diaphragm location; contraction increases thoracic volume during quiet inspiration; ventilation and gas exchange are distinct. The static mesh does not simulate pressure or measured tidal volume. |
| `anatomy-locate-cricoid`, `anatomy-relationship-laryngeal-cartilage`                           | Relative positions and identities of thyroid cartilage, cricoid and trachea.                                                                                                                        |
| `anatomy-locate-epiglottis`                                                                    | Position at the laryngeal inlet and contribution to swallowing-related airway protection. No claim that it alone seals the airway.                                                                  |
| `anatomy-function-tracheal-support`                                                            | Cartilage provides structural support, not a route for pulmonary blood flow or the main diffusion surface.                                                                                          |
| `anatomy-care-conduction-exchange`, `anatomy-care-airway-clearance`                            | Conducting airway versus alveolar-capillary function, ciliary transport toward the throat and honest absence of microscopic geometry.                                                               |

There are no procedural instructions, treatment recommendations, numeric patient predictions, examination-readiness estimates or claims of competence. Review should assess reading level, distractor ambiguity, accessibility and whether simplifications are appropriate for introductory respiratory education.

## Editorial controls

Every question remains `clinical_review_required`, with a null reviewer and no review/approval date. Publication eligibility tests reject indexing and approval without actual reviewer evidence. Approval requires a named appropriately qualified reviewer, verified credentials, dated evidence, scheduled reassessment, and review of the exact content version. This document is a review request, not approval evidence.

## Implementation and verification

`src/lib/anatomy-practice.ts` separates seeded finite session ordering, explicit choice/mesh submission, scoring, retry, first-response history, missed-item selection and renderer presentation. A five-question mixed session includes one question from each supported type. Ten-question sessions are available because the actual inventory supports them; an airway-focused session has 12 available questions. There are no duplicate IDs within a session. Different sessions can revisit material in this finite library.

Scene integration receives a target mesh and a separate highlight mesh. Before submission, visual questions request target highlighting with names concealed; locate questions request target visibility without target highlighting. The viewer must hide names, record links, inspectors and name-based pickers while answering, reveal required layers, remove stale isolation/clipping, and count only explicit learner selection events. Practice state stays outside the renderer, so graphics retry or lightweight mode need not erase it.

Text alternatives ask about location, relationships or function. They do not ask the learner to select a matching anatomical name from a dropdown. Unsupported or failed 3D rendering retains educational access. Loading alone does not force a switch; the learner can choose text while waiting.

Guest saving is optional and off by default. With explicit opt-in, schema-v2 sessions are stored through the bounded versioned browser adapter, with one active checkpoint and five recent completion summaries. Resume is explicit; valid unfinished options survive, but a 3D locate pick must be made again after reload. Corrupt, unsupported or changed-question versions cannot be restored. Clearing in another tab stops saving and does not silently recreate idle work. Nothing is uploaded or automatically imported into an account.

First responses remain separately attributable to model/text formats, with hints and feedback already seen in another format recorded. Text success does not erase a visual miss. Same-session restart preserves identity/order; new practice has a new reproducible seed. Mixed/airway sessions offer only supported5/10 lengths; breathing focus uses its actual3-item inventory. Browser-local results are editable learning aids, not authoritative scores or competence evidence.

Focused automated tests: `npx vitest run tests/anatomy-practice.test.tsx`. They verify genuine mesh IDs, record links, answer keys, source/review gates, revealability, deterministic finite sessions, explicit selection revisions, invalid actions, answer-specific feedback, retry history, text alternatives, restart and pre-submission reveal policy. Full browser verification and actual renderer behavior belong to the release evidence; pure-state and server-render tests do not prove WebGL behavior or accessibility conformance.

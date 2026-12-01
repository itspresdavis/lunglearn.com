# Curriculum architecture and next authored modules

Current integration: eight authored lessons in three courses, 12 standalone board-practice questions, three authored simulations, and a new four-sample ABG lab with 16 embedded reasoning steps. The ABG lesson is version 2; oxygenation is version 3. All new clinical material remains draft. No comprehensive curriculum or examination-preparation claim.

The existing Lesson schema now optionally supports prerequisites, takeaways and a typed experiment. Topic paths remain the curated source for lesson → anatomy/calculation → practice → case relationships. Preserve canonical URLs. Source records and qualified review govern publication/noindex independently of software readiness.

Completed local teaching slice: terminology/airway prerequisites → oxygen content and delivery v2 → bounded Hb/flow experiment → three explained lesson checks → existing calculators/question/case. Source verification: OpenStax 22.5 consulted 2026-11-30 for transport concepts; arithmetic retains declared existing site constants. No new clinical approval or physiological patient-response claim.

| Next priority | Prerequisite | Evidence needed before approval |
| --- | --- | --- |
| ABG clinical review and expansion | Implemented lesson v2 and four-sample lab | Complete source verification/reviewer packet; then separate foundations, alkalosis, mixed and advanced reasoning modules |
| Ventilation and respiratory mechanics | Airway, pressure/flow/volume | Defined deterministic assumptions, reviewed waveforms and alarm scenarios |
| Gas exchange and pulmonary disease | Alveoli, diffusion, circulation | Reviewed V/Q, shunt and disease examples, patient cross-links |
| Neonatal/pediatric, hemodynamics, PFT, medications | Relevant foundations | Subject-qualified authors/reviewers and current original sources |
| Longitudinal practice | Durable accounts and question versions | Ownership, attempt-version integrity, deterministic recommendations, transparent empty states |

Use one completed module as a template; do not inflate breadth with bulk drafts. Exam-domain changes require rechecking official NBRC 2027 blueprint; no exam pathway or alignment change was made here. Actual learner research and instructor review remain outstanding.

## Implemented feedback foundation — November 30

LessonCheckItem now supports optional objective, difficulty, version, per-choice
rationale, correct explanation, misconception, next resource and source link. Existing
checks remain compatible. Two oxygenation arithmetic checks use targeted feedback;
the lesson is version 3, still clinical_review_required with no reviewer. Case practice
now supports paced feedback, restart and reflection using existing authored decisions.
This foundation is preserved by the ABG milestone below; it does not confer clinical approval.

## ABG laboratory milestone

Canonical lesson → ratio/equation and physiology process layout → worked Winter
comparison → guided laboratory → independent reattempt → oxygenation connection.
The new pure session state machine controls feedback timing and complete reset;
authored answer keys do not call the interpretation engine. Case/version/step IDs
support later history, but this milestone does not store attempts or imply mastery.

Three typed additions to the existing block union render equations, worked steps
and process sequences using escaped React text. Search indexes their text; no HTML
execution or CMS was added. The lab is in the publication inventory and blood-gas
path, discoverable from home/search without registration. See ABG_CLINICAL_REVIEW_PACKET.md.

Still missing: eight separate progressive ABG lessons, additional alkalosis practice,
full independently reviewed assessments, persistent attempts, usability research and
qualified review. NBRC alignment was not changed; recheck the official blueprint
before implementing examination-specific mapping.

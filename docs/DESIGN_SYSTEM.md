# LungLearn visual and interaction system

Source of truth: src/styles/tokens.css, base.css, navigation.css; homepage composition in home.css and teaching controls in learning-experiments.css. Reuse existing tokens rather than introducing a second palette.

- Navy text, restrained teal actions, neutral surfaces; both light and dark tokens retained.
- Georgia display typography for editorial headings; existing sans for controls and reading. Body copy remains bounded and high contrast.
- Homepage uses a real BodyParts3D preview with explicit partial-model/draft caption, attribution and license. No synthetic patient imagery, endorsements or metrics. The static image has reserved dimensions; the full model loads only after atlas navigation and data-preference checks.
- Three audience links lead to existing free entrypoints. Topic preview uses native pressed buttons; each step remains a link. No carousel, hover-only navigation or animation.
- Native labeled ranges support keyboard input in the oxygen experiment. Values, units, formula and text explanation remain available without relying on color or a chart.
- Atlas loading/failure messages occupy the model stage, keep text records reachable and provide a retry. Named selection and guided previous/next controls complement pointer interactions.
- Existing focus, reduced-motion and mobile menu behavior retained. Homepage and flagship lesson checked at eight widths; mobile focus restoration checked. This is not a WCAG conformance claim.

Avoid decorative cards for every feature. Prefer rules, whitespace, readable sequences and meaningful links. Next visual work: better licensed high-detail respiratory assets, shared figure/source presentation, and direct patient-guide usability sessions.

## Learning interaction refinements — November 30

Calculator results are transactional with their inputs: edits clear output and a
polite status explains recalculation. Native labeled inputs and keyboard submission
remain. Knowledge checks use one stable action button, radio groups and focused retry.
Case practice separates context, authored values, decision, reasoning and continuation.
A responsive definition grid, restrained teal rule, native progress and labeled history
replace an undifferentiated button/log layout. Feedback headings receive focus before
the next action. No animation, dependency, palette or typography-system replacement.

## ABG learning workspace

`abg.css` uses existing tokens and display/sans fonts: compact editorial title,
neutral sample column, prominent values with units/intervals, readable reasoning
panel, native radios/progress and restrained feedback rule. On narrow screens the
three values stay together above the question. Full answer labels are touch targets;
focus moves to each new question, feedback or review heading. Mode/sample changes
explicitly reset temporary work. Native disclosure hints appear only in guided mode.
No animations, generated anatomical images or new design dependency. The lab header
uses its actual name, and the acid-base calculator leads with the interpretation
instead of styling the entered pH as a newly calculated answer.

## Integrated anatomy and practice workspace

The homepage leads with concrete lesson, atlas and practice actions. Topic descriptions
explain what users will study instead of abstract slogans. The existing licensed
image remains the scientific centerpiece; no automatic full-model download on home.

`atlas.css` keeps the anatomy viewport central, with compact essential camera controls,
three explicit learning modes and a secondary disclosure for advanced display tools.
Structure records link into the shared workspace. Loading retains an actual anatomical
preview and text access. Saved-state forms say exactly what is retained: selection and
layers in this browser, rather than a complete camera/display view.

`anatomy-practice.css` and `practice-hub.css` reuse the existing typography, neutral
surfaces, teal actions, rules and focus styles. Native radio groups have full-label
targets; progress, hints, choice-specific feedback and review use text and structure
as well as color. On phones, practice choices remain full-width and session controls
stack. Scene labels and inspector answers are concealed during visual/locate questions.
Conceptual text alternatives remain available without dragging or rendering 3D.

Practice feedback preserves first-response results through retries, explains the
actual choice and exposes related sources after submission. Page-local work is never
labeled cloud-saved. Readable draft/review notices remain visible without repeating
long warnings in every control. These decisions support accessibility; IAB checks and
automated tests do not establish full WCAG conformance or physical-device coverage.

## Starting and continuing a learning session

The homepage keeps audience choices together in the first section, before the
anatomy preview in mobile reading order. The shared header provides search; the
second homepage search was removed. Browser-local continuation and its optional
saving controls appear alongside the starting actions. Continuation links are
shown only for actual saved activity, and do not imply account synchronization.
On the student page, an available continuation precedes the course outline in
reading order; a completed lesson points forward before offering an earlier
unfinished lesson.

In the ABG lab, a narrow-screen value strip keeps the fictional sample near the
question without replacing the full labeled sample. Before a learner restarts,
changes mode or changes sample with an unfinished answer, an in-page confirmation
explains that answers will be cleared. Canceling returns focus to the control.
ABG answers remain temporary and clinical review is still required. These are
interaction choices rather than claims of clinical validation or WCAG conformance.

# LungLearn visual and interaction system

Source of truth: src/styles/tokens.css, base.css, navigation.css; homepage composition in home.css and teaching controls in learning-experiments.css. Reuse existing tokens rather than introducing a second palette.

- Navy text, restrained teal actions, neutral surfaces; both light and dark tokens retained.
- Georgia display typography for editorial headings; existing sans for controls and reading. Body copy remains bounded and high contrast.
- Homepage uses a real BodyParts3D preview with explicit partial-model/draft caption, attribution and license. No synthetic patient imagery, endorsements or metrics. Static image with reserved dimensions; Three.js remains opt-in on the atlas route.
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

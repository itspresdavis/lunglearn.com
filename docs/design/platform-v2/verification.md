# Platform design verification

Direction: a compact learning workspace with a persistent sidebar, restrained indigo
accents, neutral surfaces, a clear course hierarchy, and a focused lesson reader.
This is a working study interface, with actual curriculum records and access states.

Concepts: `overview.png` and `lesson.png` in this directory, generated for this
redesign. They are visual references, not approved clinical illustrations or content.

Comparison ledger:

| Area                | Implementation and decision                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Shell               | Persistent 232px sidebar, 72px desktop toolbar, search, active destination; mobile drawer and branded search header.            |
| Hierarchy           | Large overview heading, pale indigo foundation panel, three course tiles, practice rows and navy atlas panel, in concept order. |
| Typography          | Inter throughout; restrained heading scale, 15px reading text, consistent controls and captions.                                |
| Color and surfaces  | White canvas, gray navigation, indigo action, mint/peach/blue course surfaces; one border/radius system.                        |
| Icons               | One typed SVG icon component, consistent outline stroke and accessible decorative treatment.                                    |
| Lesson              | Reading column, sticky contents rail, compact draft notice, objectives, references, explicit answer submission/retry.           |
| Responsive behavior | 1440px desktop and 390px mobile checked in IAB. No horizontal overflow at 390px.                                                |

Intentional deviations: the concept's invented critical-care course and lesson names
were replaced with the real three courses and real lesson titles. The page title
and foundation copy match the overview concept. Actual counts and draft status are
retained. Decorative anatomy drawings were replaced with consistent icons so they
cannot be mistaken for accurate anatomy. Real 3D anatomy remains in the atlas.
Mobile adds a branded header and a separate search row to keep the product identity
visible and maintain usable tap targets. No fabricated progress, reviews, or learners.

Browser verification: IAB screenshot and semantic locator controls; course filtering,
lesson answer/feedback/retry, mobile navigation, dark theme, and responsive width.
Final release screenshots and their absolute paths are recorded in the quality report.

Atlas controls use disclosure groups for opacity, model coverage, and section planes,
keeping the anatomy model prominent while preserving the advanced controls.
